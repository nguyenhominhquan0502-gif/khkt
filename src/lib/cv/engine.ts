import { TRIAL_LIMITS } from "../limits";
import type {
  BrowserDetection,
  BrowserQCIssue,
  BrowserQCReport,
  BrowserTrackPoint,
  BrowserTrackSummary,
  BrowserTrialResult,
  FrameAnnotation,
  PersistableTrialPayload,
  TrialOrganismState,
  TrialSourceType,
  VelocityTimeBucket,
} from "./types";

export interface BrowserAnalysisOptions {
  sourceType: TrialSourceType;
  sampleCode: string | null;
  sourceLabel: string;
  kCalibMmPerPx?: number;
  vMinMmS?: number;
  onProgress?: (percent: number, stageText: string) => void;
}

interface ActiveTrackInternal {
  trackId: number;
  firstFrame: number;
  lastFrame: number;
  vx: number;
  vy: number;
  lostFrames: number;
  points: Array<{
    frameIdx: number;
    timestampSec: number;
    cx: number;
    cy: number;
    bbox: [number, number, number, number];
    areaPx: number;
  }>;
}

function seekVideoTo(video: HTMLVideoElement, timeSec: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const clamped = Math.max(0, Math.min(timeSec, Math.max(0, video.duration - 0.01)));
    let settled = false;

    const cleanup = () => {
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
    };

    const onSeeked = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };

    const onError = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error("Không thể giải mã khung hình video tại mốc thời gian yêu cầu."));
    };

    video.addEventListener("seeked", onSeeked, { once: true });
    video.addEventListener("error", onError, { once: true });

    // Nếu đã đứng đúng mốc thời gian hiện tại, trình duyệt có thể không bắn sự kiện seeked
    if (Math.abs(video.currentTime - clamped) < 0.002 && video.readyState >= 2) {
      settled = true;
      cleanup();
      resolve();
      return;
    }

    video.currentTime = clamped;
    // Timeout bảo vệ tránh treo trình duyệt khi codec lạ
    setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        resolve();
      }
    }, 1500);
  });
}

function rgbaToGray(data: Uint8ClampedArray, width: number, height: number): Uint8Array {
  const len = width * height;
  const gray = new Uint8Array(len);
  for (let i = 0, p = 0; i < len; i++, p += 4) {
    // Rec.601 luminance
    gray[i] = (77 * data[p] + 150 * data[p + 1] + 29 * data[p + 2]) >> 8;
  }
  return gray;
}

function boxBlur3x3(src: Uint8Array, w: number, h: number): Uint8Array {
  const dst = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = y > 0 ? y - 1 : 0;
    const y1 = y;
    const y2 = y < h - 1 ? y + 1 : h - 1;
    const row0 = y0 * w;
    const row1 = y1 * w;
    const row2 = y2 * w;
    for (let x = 0; x < w; x++) {
      const x0 = x > 0 ? x - 1 : 0;
      const x2 = x < w - 1 ? x + 1 : w - 1;
      const sum =
        src[row0 + x0] +
        src[row0 + x] +
        src[row0 + x2] +
        src[row1 + x0] +
        src[row1 + x] +
        src[row1 + x2] +
        src[row2 + x0] +
        src[row2 + x] +
        src[row2 + x2];
      dst[row1 + x] = (sum / 9) | 0;
    }
  }
  return dst;
}

function computeFrameQcMetrics(gray: Uint8Array, w: number, h: number) {
  const n = w * h;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += gray[i];
  const mean = sum / n;

  let varSum = 0;
  for (let i = 0; i < n; i++) {
    const d = gray[i] - mean;
    varSum += d * d;
  }
  const std = Math.sqrt(varSum / n);

  // Ước lượng nhiễu cao tần Laplacian + MAD trên lưới bước 2 để nhanh và ổn định
  const absLaps: number[] = [];
  for (let y = 1; y < h - 1; y += 2) {
    const row = y * w;
    for (let x = 1; x < w - 1; x += 2) {
      const lap =
        gray[row - w + x] +
        gray[row + w + x] +
        gray[row + x - 1] +
        gray[row + x + 1] -
        4 * gray[row + x];
      absLaps.push(Math.abs(lap));
    }
  }
  absLaps.sort((a, b) => a - b);
  const medianLap = absLaps.length > 0 ? absLaps[absLaps.length >> 1] : 0;
  const noiseLevel = medianLap / 0.6745 / 255.0;

  return { mean, std, noiseLevel };
}

function computeMedianBackground(frames: Uint8Array[], w: number, h: number): Uint8Array {
  const len = w * h;
  const bg = new Uint8Array(len);
  const sampleCount = Math.min(frames.length, 11);
  if (sampleCount === 0) return bg;

  const picked: Uint8Array[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const idx = Math.floor((i * (frames.length - 1)) / Math.max(1, sampleCount - 1));
    picked.push(frames[idx]);
  }

  const buf = new Uint8Array(sampleCount);
  const mid = sampleCount >> 1;
  for (let p = 0; p < len; p++) {
    for (let k = 0; k < sampleCount; k++) {
      buf[k] = picked[k][p];
    }
    buf.sort();
    bg[p] = buf[mid];
  }
  return bg;
}

function buildIntegralImage(gray: Uint8Array, w: number, h: number): Int32Array {
  const iw = w + 1;
  const integral = new Int32Array(iw * (h + 1));
  for (let y = 1; y <= h; y++) {
    let rowSum = 0;
    const srcRow = (y - 1) * w;
    const dstRow = y * iw;
    const prevRow = (y - 1) * iw;
    for (let x = 1; x <= w; x++) {
      rowSum += gray[srcRow + x - 1];
      integral[dstRow + x] = integral[prevRow + x] + rowSum;
    }
  }
  return integral;
}

function morphBinary3x3(src: Uint8Array, w: number, h: number, mode: "erode" | "dilate"): Uint8Array {
  const dst = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    const row = y * w;
    for (let x = 1; x < w - 1; x++) {
      const idx = row + x;
      if (mode === "erode") {
        if (
          src[idx] &&
          src[idx - 1] &&
          src[idx + 1] &&
          src[idx - w] &&
          src[idx + w]
        ) {
          dst[idx] = 1;
        }
      } else {
        if (
          src[idx] ||
          src[idx - 1] ||
          src[idx + 1] ||
          src[idx - w] ||
          src[idx + w]
        ) {
          dst[idx] = 1;
        }
      }
    }
  }
  return dst;
}

function detectOrganismsInFrame(
  blurred: Uint8Array,
  bg: Uint8Array,
  w: number,
  h: number,
  scaleFactor: number
): BrowserDetection[] {
  const len = w * h;
  const mask = new Uint8Array(len);

  // Ảnh tích phân phục vụ ngưỡng thích nghi cục bộ (giữ cả cá thể đứng yên)
  const integral = buildIntegralImage(blurred, w, h);
  const iw = w + 1;
  const radius = 10;

  // Khử vùng chói / bọt khí phản xạ sáng (giống glare_suppression_threshold Desktop)
  const glare = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    if (blurred[i] >= 242) {
      glare[i] = 1;
    }
  }
  // Giãn vùng glare 2 bước để loại cả viền tối sát bọt khí sáng
  let glareDilated = morphBinary3x3(glare, w, h, "dilate");
  glareDilated = morphBinary3x3(glareDilated, w, h, "dilate");
  glareDilated = morphBinary3x3(glareDilated, w, h, "dilate");

  for (let y = 2; y < h - 2; y++) {
    const y1 = Math.max(0, y - radius);
    const y2 = Math.min(h, y + radius + 1);
    const rowOffset = y * w;
    for (let x = 2; x < w - 2; x++) {
      const idx = rowOffset + x;
      if (glareDilated[idx]) continue;

      const x1 = Math.max(0, x - radius);
      const x2 = Math.min(w, x + radius + 1);
      const boxArea = (x2 - x1) * (y2 - y1);
      const boxSum =
        integral[y2 * iw + x2] -
        integral[y1 * iw + x2] -
        integral[y2 * iw + x1] +
        integral[y1 * iw + x1];
      const localMean = boxSum / boxArea;

      const pix = blurred[idx];
      const diffBg = Math.abs(pix - bg[idx]);

      // Kết hợp trừ nền (cá thể di chuyển) và ngưỡng cục bộ tối hơn nền (cá thể bất động)
      const isDarkForeground = localMean - pix > 24 && pix < 185;
      const isMovingForeground = diffBg > 26 && pix < 210;

      if (isDarkForeground || isMovingForeground) {
        mask[idx] = 1;
      }
    }
  }

  // Lọc hình thái học Open (loại nhiễu chấm nhỏ) -> Close (nối liền thân Artemia)
  const opened = morphBinary3x3(morphBinary3x3(mask, w, h, "erode"), w, h, "dilate");
  const cleaned = morphBinary3x3(morphBinary3x3(opened, w, h, "dilate"), w, h, "erode");

  // Connected Components Labeling (BFS 4-connected)
  const visited = new Uint8Array(len);
  const queue = new Int32Array(len);
  const detections: BrowserDetection[] = [];

  const areaScale = scaleFactor * scaleFactor;
  const minArea = Math.max(12, 24 * areaScale);
  const maxArea = Math.max(400, 2400 * areaScale);

  for (let y = 1; y < h - 1; y++) {
    const rowOffset = y * w;
    for (let x = 1; x < w - 1; x++) {
      const startIdx = rowOffset + x;
      if (!cleaned[startIdx] || visited[startIdx]) continue;

      let head = 0;
      let tail = 0;
      queue[tail++] = startIdx;
      visited[startIdx] = 1;

      let area = 0;
      let sumX = 0;
      let sumY = 0;
      let minX = x;
      let maxX = x;
      let minY = y;
      let maxY = y;
      let boundaryCount = 0;

      while (head < tail) {
        const curr = queue[head++];
        const cy = (curr / w) | 0;
        const cx = curr - cy * w;
        area++;
        sumX += cx;
        sumY += cy;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        let isEdge = false;
        const n1 = curr - 1;
        const n2 = curr + 1;
        const n3 = curr - w;
        const n4 = curr + w;

        if (cx > 0 && cleaned[n1]) {
          if (!visited[n1]) {
            visited[n1] = 1;
            queue[tail++] = n1;
          }
        } else {
          isEdge = true;
        }
        if (cx < w - 1 && cleaned[n2]) {
          if (!visited[n2]) {
            visited[n2] = 1;
            queue[tail++] = n2;
          }
        } else {
          isEdge = true;
        }
        if (cy > 0 && cleaned[n3]) {
          if (!visited[n3]) {
            visited[n3] = 1;
            queue[tail++] = n3;
          }
        } else {
          isEdge = true;
        }
        if (cy < h - 1 && cleaned[n4]) {
          if (!visited[n4]) {
            visited[n4] = 1;
            queue[tail++] = n4;
          }
        } else {
          isEdge = true;
        }

        if (isEdge) boundaryCount++;
      }

      if (area < minArea || area > maxArea) continue;

      const bw = maxX - minX + 1;
      const bh = maxY - minY + 1;
      if (bw <= 1 || bh <= 1) continue;

      const aspectRatio = bw / bh;
      if (aspectRatio < 0.18 || aspectRatio > 5.8) continue;

      // Xấp xỉ chu vi và độ tròn để loại bỏ bọt khí hình tròn hoàn hảo
      const perimeter = Math.max(1, boundaryCount * 1.12);
      const circularity = Math.min(1.0, (4 * Math.PI * area) / (perimeter * perimeter));
      // Bọt khí tròn lớn thường có circularity rất cao và tỷ lệ khung gần 1
      if (circularity > 0.91 && area > 180 * areaScale && Math.abs(aspectRatio - 1) < 0.15) {
        continue;
      }

      detections.push({
        cx: sumX / area,
        cy: sumY / area,
        bbox: [minX, minY, bw, bh],
        areaPx: area,
        aspectRatio: Number(aspectRatio.toFixed(2)),
        circularity: Number(circularity.toFixed(2)),
      });
    }
  }

  return detections;
}

export async function runBrowserVideoAnalysis(
  video: HTMLVideoElement,
  options: BrowserAnalysisOptions
): Promise<BrowserTrialResult> {
  const t0 = performance.now();
  const kCalib = options.kCalibMmPerPx ?? 0.02;
  const vMinMmS = options.vMinMmS ?? 0.5;
  const dThresholdMm = 0.5;

  const origW = video.videoWidth;
  const origH = video.videoHeight;
  const durationSec = video.duration;

  if (!origW || !origH || !Number.isFinite(durationSec) || durationSec <= 0) {
    throw new Error("Không đọc được thông số khung hình hợp lệ từ video.");
  }

  // Giới hạn kích thước Canvas phân tích tối đa 640x480 để đảm bảo mượt trên trình duyệt
  const scale = Math.min(
    1,
    TRIAL_LIMITS.maxAnalysisWidth / origW,
    TRIAL_LIMITS.maxAnalysisHeight / origH
  );
  const analysisW = Math.max(160, Math.round(origW * scale));
  const analysisH = Math.max(120, Math.round(origH * scale));

  const targetFrames = Math.min(
    TRIAL_LIMITS.maxSampledFrames,
    Math.max(8, Math.round(durationSec * TRIAL_LIMITS.targetSampleFps))
  );
  const dtStep = durationSec / Math.max(1, targetFrames);
  const analysisFps = Number((1 / Math.max(0.01, dtStep)).toFixed(2));

  const offscreen = document.createElement("canvas");
  offscreen.width = analysisW;
  offscreen.height = analysisH;
  const ctx = offscreen.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Trình duyệt không hỗ trợ Canvas 2D Context.");
  }

  // Bước 1: Giải mã và trích xuất khung hình mẫu
  const blurredFrames: Uint8Array[] = [];
  const timestamps: number[] = [];
  const brightnessVals: number[] = [];
  const contrastVals: number[] = [];
  const noiseVals: number[] = [];

  for (let i = 0; i < targetFrames; i++) {
    const ts = Math.min(durationSec - 0.01, i * dtStep);
    await seekVideoTo(video, ts);
    ctx.drawImage(video, 0, 0, analysisW, analysisH);
    const imgData = ctx.getImageData(0, 0, analysisW, analysisH);
    const gray = rgbaToGray(imgData.data, analysisW, analysisH);
    const blurred = boxBlur3x3(gray, analysisW, analysisH);

    blurredFrames.push(blurred);
    timestamps.push(Number(ts.toFixed(3)));

    // Đo QC trên tối đa 16 khung hình phân bố đều
    if (i % Math.max(1, Math.floor(targetFrames / 16)) === 0) {
      const m = computeFrameQcMetrics(gray, analysisW, analysisH);
      brightnessVals.push(m.mean);
      contrastVals.push(m.std);
      noiseVals.push(m.noiseLevel);
    }

    if (options.onProgress) {
      options.onProgress(
        Math.round(((i + 1) / targetFrames) * 55),
        `Đang trích xuất & kiểm tra QC khung hình ${i + 1}/${targetFrames}...`
      );
    }
  }

  // Bước 2: Tổng hợp báo cáo Video QC cơ bản trên trình duyệt
  const meanBrightness =
    brightnessVals.reduce((a, b) => a + b, 0) / Math.max(1, brightnessVals.length);
  const meanContrast =
    contrastVals.reduce((a, b) => a + b, 0) / Math.max(1, contrastVals.length);
  const noiseLevel =
    noiseVals.reduce((a, b) => a + b, 0) / Math.max(1, noiseVals.length);

  const qcIssues: BrowserQCIssue[] = [];
  if (origW < 640 || origH < 480) {
    qcIssues.push({
      parameter: "resolution",
      severity: "MODERATE",
      message: `Độ phân giải thấp (${origW}×${origH} < 640×480).`,
      recommendation: "Nên quay tối thiểu 720p hoặc 1080p trong buồng mica chuẩn sáng.",
    });
  }
  if (meanBrightness < 35) {
    qcIssues.push({
      parameter: "brightness",
      severity: "MODERATE",
      message: `Video thiếu sáng (độ sáng TB = ${meanBrightness.toFixed(1)} < 35).`,
      recommendation: "Tăng độ sáng đèn LED panel khuếch tán đáy buồng đo.",
    });
  } else if (meanBrightness > 225) {
    qcIssues.push({
      parameter: "brightness",
      severity: "MODERATE",
      message: `Video quá sáng / chói (độ sáng TB = ${meanBrightness.toFixed(1)} > 225).`,
      recommendation: "Giảm cường độ đèn hoặc lắp thêm màng khuếch tán.",
    });
  }
  if (meanContrast < 8) {
    qcIssues.push({
      parameter: "contrast",
      severity: "MINOR",
      message: `Độ tương phản tổng thể thấp (std = ${meanContrast.toFixed(1)}).`,
      recommendation: "Kiểm tra nền mica đen mờ và góc chiếu sáng thẳng góc.",
    });
  }
  if (noiseLevel > 0.25) {
    qcIssues.push({
      parameter: "noise",
      severity: "MODERATE",
      message: `Mức độ nhiễu hạt cao (${noiseLevel.toFixed(3)} > 0.25).`,
      recommendation: "Giảm ISO camera hoặc lau sạch bề mặt đĩa thủy tinh.",
    });
  }

  let qcScore = 100;
  for (const iss of qcIssues) {
    if (iss.severity === "CRITICAL") qcScore -= 50;
    else if (iss.severity === "MODERATE") qcScore -= 15;
    else qcScore -= 5;
  }
  qcScore = Math.max(0, Math.min(100, qcScore));

  const qcStatus: "PASS" | "WARN" | "FAIL" =
    qcScore < 40 ? "FAIL" : qcIssues.length > 0 ? "WARN" : "PASS";

  const qc: BrowserQCReport = {
    width: origW,
    height: origH,
    analysisWidth: analysisW,
    analysisHeight: analysisH,
    durationSec: Number(durationSec.toFixed(2)),
    sampledFrames: blurredFrames.length,
    analysisFps,
    meanBrightness: Number(meanBrightness.toFixed(1)),
    meanContrast: Number(meanContrast.toFixed(1)),
    noiseLevel: Number(noiseLevel.toFixed(4)),
    qcScore,
    qcStatus,
    issues: qcIssues,
    recommendationSummary:
      qcStatus === "PASS"
        ? "Video đáp ứng tốt các chỉ tiêu kiểm tra cơ bản trên trình duyệt."
        : qcStatus === "WARN"
        ? "Video có một số cảnh báo chất lượng nhưng vẫn có thể chạy dùng thử. Để kiểm tra vi rung lắc Optical Flow đầy đủ, hãy dùng bản Desktop."
        : "Video không đạt chuẩn chất lượng tối thiểu; khuyến nghị ghi hình lại trong buồng mica.",
  };

  if (options.onProgress) {
    options.onProgress(62, "Đang ước lượng nền tham chiếu & phát hiện cá thể...");
  }

  // Bước 3: Tính nền tham chiếu trung vị & phát hiện + theo dõi cơ bản
  const medianBg = computeMedianBackground(blurredFrames, analysisW, analysisH);

  let nextTrackId = 1;
  const activeTracks = new Map<number, ActiveTrackInternal>();
  const closedTracks: ActiveTrackInternal[] = [];
  const maxDistPx = 58 * scale;
  const maxLostFrames = 5;
  const minTrackLength = Math.max(3, Math.min(5, Math.floor(blurredFrames.length * 0.2)));

  const perFrameDetections: BrowserDetection[][] = [];

  for (let f = 0; f < blurredFrames.length; f++) {
    const dets = detectOrganismsInFrame(
      blurredFrames[f],
      medianBg,
      analysisW,
      analysisH,
      scale
    );
    perFrameDetections.push(dets);

    const activeList = Array.from(activeTracks.values());
    const matchedTracks = new Set<number>();
    const matchedDets = new Set<number>();

    // Xây dựng danh sách cặp ứng viên (predicted_pos <-> detection) theo khoảng cách Euclidean
    const pairs: Array<{ ti: number; di: number; dist: number }> = [];
    for (let ti = 0; ti < activeList.length; ti++) {
      const trk = activeList[ti];
      const last = trk.points[trk.points.length - 1];
      const dtFrames = 1 + trk.lostFrames;
      const predX = last.cx + trk.vx * dtFrames;
      const predY = last.cy + trk.vy * dtFrames;
      const allowed = maxDistPx * (1 + 0.18 * Math.min(trk.lostFrames, 4));

      for (let di = 0; di < dets.length; di++) {
        const d = Math.hypot(dets[di].cx - predX, dets[di].cy - predY);
        if (d <= allowed) {
          pairs.push({ ti, di, dist: d });
        }
      }
    }

    pairs.sort((a, b) => a.dist - b.dist);
    for (const pair of pairs) {
      const trk = activeList[pair.ti];
      if (matchedTracks.has(trk.trackId) || matchedDets.has(pair.di)) continue;
      const det = dets[pair.di];
      const prev = trk.points[trk.points.length - 1];
      const df = Math.max(1, f - prev.frameIdx);
      const instVx = (det.cx - prev.cx) / df;
      const instVy = (det.cy - prev.cy) / df;
      trk.vx = 0.45 * instVx + 0.55 * trk.vx;
      trk.vy = 0.45 * instVy + 0.55 * trk.vy;
      trk.lostFrames = 0;
      trk.lastFrame = f;
      trk.points.push({
        frameIdx: f,
        timestampSec: timestamps[f],
        cx: det.cx,
        cy: det.cy,
        bbox: det.bbox,
        areaPx: det.areaPx,
      });
      matchedTracks.add(trk.trackId);
      matchedDets.add(pair.di);
    }

    for (const trk of activeList) {
      if (!matchedTracks.has(trk.trackId)) {
        trk.lostFrames++;
        if (trk.lostFrames > maxLostFrames) {
          closedTracks.push(trk);
          activeTracks.delete(trk.trackId);
        }
      }
    }

    for (let di = 0; di < dets.length; di++) {
      if (matchedDets.has(di)) continue;
      const det = dets[di];
      const tid = nextTrackId++;
      activeTracks.set(tid, {
        trackId: tid,
        firstFrame: f,
        lastFrame: f,
        vx: 0,
        vy: 0,
        lostFrames: 0,
        points: [
          {
            frameIdx: f,
            timestampSec: timestamps[f],
            cx: det.cx,
            cy: det.cy,
            bbox: det.bbox,
            areaPx: det.areaPx,
          },
        ],
      });
    }

    if (options.onProgress) {
      options.onProgress(
        62 + Math.round(((f + 1) / blurredFrames.length) * 33),
        `Đang theo dõi quỹ đạo khung hình ${f + 1}/${blurredFrames.length}...`
      );
    }
  }

  const allRawTracks = [...closedTracks, ...Array.from(activeTracks.values())]
    .filter((t) => t.points.length >= minTrackLength)
    .sort((a, b) => a.trackId - b.trackId);

  // Bước 4: Tính chỉ số vận động sơ bộ (không tự kết luận Dead!)
  const invScale = 1 / scale;
  const trackSummaries: BrowserTrackSummary[] = [];
  const trackStateById = new Map<number, TrialOrganismState>();

  for (const trk of allRawTracks) {
    const pts: BrowserTrackPoint[] = [];
    const validVelPx: number[] = [];
    const validVelMm: number[] = [];

    for (let i = 0; i < trk.points.length; i++) {
      const curr = trk.points[i];
      let vPx: number | null = null;
      let vMm: number | null = null;
      if (i > 0) {
        const prev = trk.points[i - 1];
        const dt = curr.timestampSec - prev.timestampSec;
        if (dt > 0.001) {
          const distOrigPx = Math.hypot(curr.cx - prev.cx, curr.cy - prev.cy) * invScale;
          vPx = Number((distOrigPx / dt).toFixed(2));
          vMm = Number(((distOrigPx * kCalib) / dt).toFixed(3));
          validVelPx.push(vPx);
          validVelMm.push(vMm);
        }
      }
      pts.push({
        frameIdx: curr.frameIdx,
        timestampSec: curr.timestampSec,
        cx: Number(curr.cx.toFixed(1)),
        cy: Number(curr.cy.toFixed(1)),
        bbox: curr.bbox,
        areaPx: Math.round(curr.areaPx),
        velocityPxS: vPx,
        velocityMmS: vMm,
      });
    }

    const meanVPx =
      validVelPx.length > 0
        ? validVelPx.reduce((a, b) => a + b, 0) / validVelPx.length
        : 0;
    const maxVPx = validVelPx.length > 0 ? Math.max(...validVelPx) : 0;
    const meanVMm =
      validVelMm.length > 0
        ? validVelMm.reduce((a, b) => a + b, 0) / validVelMm.length
        : 0;

    const first = trk.points[0];
    const last = trk.points[trk.points.length - 1];
    const netDispPx = Math.hypot(last.cx - first.cx, last.cy - first.cy) * invScale;
    const netDispMm = netDispPx * kCalib;

    const activeSteps = validVelMm.filter((v) => v >= vMinMmS).length;
    const activeRatio = activeSteps / Math.max(1, validVelMm.length);

    let trialState: TrialOrganismState;
    if (meanVMm >= vMinMmS || netDispMm >= dThresholdMm || activeRatio >= 0.35) {
      trialState = "Active";
    } else if (meanVMm < vMinMmS * 0.25 && netDispMm < dThresholdMm * 0.25) {
      trialState = "Uncertain";
    } else {
      trialState = "Immobilized";
    }

    trackStateById.set(trk.trackId, trialState);
    trackSummaries.push({
      trackId: trk.trackId,
      firstFrame: trk.firstFrame,
      lastFrame: trk.lastFrame,
      pointCount: trk.points.length,
      meanVelocityPxS: Number(meanVPx.toFixed(2)),
      maxVelocityPxS: Number(maxVPx.toFixed(2)),
      meanVelocityMmS: Number(meanVMm.toFixed(3)),
      netDisplacementPx: Number(netDispPx.toFixed(1)),
      netDisplacementMm: Number(netDispMm.toFixed(3)),
      trialState,
      points: pts,
    });
  }

  // Xây dựng overlay theo từng khung hình để phát lại trực quan trên Canvas
  const frameAnnotations: FrameAnnotation[] = [];
  for (let f = 0; f < blurredFrames.length; f++) {
    const boxes: FrameAnnotation["boxes"] = [];
    for (const trk of trackSummaries) {
      const ptIdx = trk.points.findIndex((p) => p.frameIdx === f);
      if (ptIdx === -1) continue;
      const pt = trk.points[ptIdx];
      const trailStart = Math.max(0, ptIdx - 14);
      const trail: Array<[number, number]> = trk.points
        .slice(trailStart, ptIdx + 1)
        .map((p) => [p.cx, p.cy]);
      boxes.push({
        trackId: trk.trackId,
        bbox: pt.bbox,
        cx: pt.cx,
        cy: pt.cy,
        state: trackStateById.get(trk.trackId) ?? "Uncertain",
        trail,
      });
    }
    frameAnnotations.push({
      frameIdx: f,
      timestampSec: timestamps[f],
      detectionsCount: perFrameDetections[f].length,
      boxes,
    });
  }

  // Xây dựng chuỗi thời gian theo khung/mốc giây
  const bucketMap = new Map<
    number,
    { trackIds: Set<number>; velPx: number[]; velMm: number[] }
  >();
  for (const trk of trackSummaries) {
    for (const pt of trk.points) {
      const secBin = Math.floor(pt.timestampSec * 2) / 2; // bước 0.5 giây cho video ngắn
      if (!bucketMap.has(secBin)) {
        bucketMap.set(secBin, { trackIds: new Set(), velPx: [], velMm: [] });
      }
      const b = bucketMap.get(secBin)!;
      b.trackIds.add(trk.trackId);
      if (pt.velocityPxS !== null && pt.velocityMmS !== null) {
        b.velPx.push(pt.velocityPxS);
        b.velMm.push(pt.velocityMmS);
      }
    }
  }

  const timeSeries: VelocityTimeBucket[] = Array.from(bucketMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([secondBin, b]) => ({
      secondBin,
      label: `${secondBin.toFixed(1)}s`,
      detectedOrganisms: b.trackIds.size,
      meanVelocityPxS:
        b.velPx.length > 0
          ? Number((b.velPx.reduce((x, y) => x + y, 0) / b.velPx.length).toFixed(2))
          : 0,
      meanVelocityMmS:
        b.velMm.length > 0
          ? Number((b.velMm.reduce((x, y) => x + y, 0) / b.velMm.length).toFixed(3))
          : 0,
    }));

  const nTotal = trackSummaries.length;
  const nActive = trackSummaries.filter((t) => t.trialState === "Active").length;
  const nImmobilized = trackSummaries.filter((t) => t.trialState === "Immobilized").length;
  const nUncertain = trackSummaries.filter((t) => t.trialState === "Uncertain").length;
  const irPercent =
    nTotal > 0 ? Number((((nImmobilized + nUncertain) / nTotal) * 100).toFixed(2)) : 0;

  const meanVelocityPxS =
    nTotal > 0
      ? Number(
          (
            trackSummaries.reduce((acc, t) => acc + t.meanVelocityPxS, 0) / nTotal
          ).toFixed(2)
        )
      : 0;
  const meanVelocityMmS =
    nTotal > 0
      ? Number(
          (
            trackSummaries.reduce((acc, t) => acc + t.meanVelocityMmS, 0) / nTotal
          ).toFixed(3)
        )
      : 0;

  const warnings: string[] = [
    "Kết quả trên Web sử dụng thuật toán rút gọn chạy trực tiếp trên trình duyệt (~10 FPS), không thay thế bộ theo dõi OpenCV MOG2 + Kalman 2D + Hungary trên Desktop App.",
    `Vận tốc mm/s đang quy đổi theo hệ số tham chiếu k_calib = ${kCalib} mm/px; để đo giá trị vật lý chính xác cần hiệu chuẩn camera bằng thước chuẩn trên bản Desktop.`,
  ];
  if (nTotal === 0) {
    warnings.push(
      "Không phát hiện cá thể hợp lệ nào vượt qua ngưỡng lọc kích thước/hình học trong video này."
    );
  }
  if (nUncertain > 0) {
    warnings.push(
      `Có ${nUncertain} cá thể ở trạng thái nghi vấn (Uncertain). Hệ thống không tự kết luận Tử vong (Dead) khi chưa kiểm tra hồi phục 30 phút trong nước sạch 30‰.`
    );
  }

  // Đưa video về khung đầu tiên
  await seekVideoTo(video, 0);

  if (options.onProgress) {
    options.onProgress(100, "Hoàn tất phân tích dùng thử!");
  }

  return {
    sourceType: options.sourceType,
    sampleCode: options.sampleCode,
    sourceLabel: options.sourceLabel,
    analyzedAtIso: new Date().toISOString(),
    processingTimeSec: Number(((performance.now() - t0) / 1000).toFixed(2)),
    kCalibMmPerPx: kCalib,
    vMinMmS,
    qc,
    nTotal,
    nActive,
    nImmobilized,
    nUncertain,
    irPercent,
    meanVelocityPxS,
    meanVelocityMmS,
    tracks: trackSummaries,
    timeSeries,
    frameAnnotations,
    warnings,
  };
}

export function buildTrialCsv(result: BrowserTrialResult): string {
  const header = [
    "track_id",
    "source_type",
    "sample_code",
    "points_count",
    "first_frame",
    "last_frame",
    "mean_velocity_px_s",
    "mean_velocity_mm_s",
    "net_displacement_mm",
    "trial_state",
  ].join(",");

  const rows = result.tracks.map((t) =>
    [
      t.trackId,
      result.sourceType,
      result.sampleCode ?? "",
      t.pointCount,
      t.firstFrame,
      t.lastFrame,
      t.meanVelocityPxS,
      t.meanVelocityMmS,
      t.netDisplacementMm,
      t.trialState,
    ].join(",")
  );

  return [header, ...rows].join("\n");
}

export function toPersistablePayload(
  result: BrowserTrialResult,
  sessionToken: string
): PersistableTrialPayload {
  return {
    sessionToken,
    sourceType: result.sourceType,
    sampleCode: result.sampleCode,
    videoWidth: result.qc.width,
    videoHeight: result.qc.height,
    durationSec: result.qc.durationSec,
    sampledFrames: result.qc.sampledFrames,
    analysisFps: result.qc.analysisFps,
    qcScore: result.qc.qcScore,
    qcStatus: result.qc.qcStatus,
    meanBrightness: result.qc.meanBrightness,
    meanContrast: result.qc.meanContrast,
    noiseLevel: result.qc.noiseLevel,
    nTotal: result.nTotal,
    nActive: result.nActive,
    nImmobilized: result.nImmobilized,
    nUncertain: result.nUncertain,
    irPercent: result.irPercent,
    meanVelocityPxS: result.meanVelocityPxS,
    meanVelocityMmS: result.meanVelocityMmS,
    kCalibUsed: result.kCalibMmPerPx,
    summaryPayload: {
      processingTimeSec: result.processingTimeSec,
      vMinMmS: result.vMinMmS,
      warnings: result.warnings,
      timeSeries: result.timeSeries,
      tracksCompact: result.tracks.slice(0, 60).map((t) => ({
        trackId: t.trackId,
        pointCount: t.pointCount,
        meanVelocityMmS: t.meanVelocityMmS,
        netDisplacementMm: t.netDisplacementMm,
        trialState: t.trialState,
      })),
    },
  };
}
