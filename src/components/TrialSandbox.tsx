"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Film,
  Info,
  Pause,
  Play,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { SYNTHETIC_SAMPLE_VIDEOS, type SampleVideoItem } from "@/data/projectData";
import {
  buildTrialCsv,
  runBrowserVideoAnalysis,
  toPersistablePayload,
} from "@/lib/cv/engine";
import type { BrowserTrialResult, FrameAnnotation, TrialSourceType } from "@/lib/cv/types";
import {
  TRIAL_LIMITS,
  validateTrialVideoDuration,
  validateTrialVideoFile,
} from "@/lib/limits";
import { StateDistributionBars, VelocityLineChart } from "./Charts";

interface SavedSessionRow {
  id: string;
  source_type: TrialSourceType;
  sample_code: string | null;
  video_width: number;
  video_height: number;
  duration_sec: number;
  qc_score: number;
  qc_status: "PASS" | "WARN" | "FAIL";
  n_total: number;
  n_active: number;
  n_immobilized: number;
  n_uncertain: number;
  ir_percent: number;
  mean_velocity_mm_s: number;
  created_at: string;
  storageOrigin: "supabase" | "browser_local";
}

const TOKEN_STORAGE_KEY = "artemia_trial_session_token_v1";
const LOCAL_HISTORY_KEY = "artemia_trial_local_history_v1";

function getOrCreateSessionToken(): string {
  if (typeof window === "undefined") return "";
  const existing = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  if (existing && existing.length >= 16) return existing;
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  return token;
}

function drawFrameOverlay(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  annotation: FrameAnnotation | null,
  analysisW: number,
  analysisH: number
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = analysisW;
  canvas.height = analysisH;
  ctx.clearRect(0, 0, analysisW, analysisH);
  if (video.readyState >= 2) {
    ctx.drawImage(video, 0, 0, analysisW, analysisH);
  }
  if (!annotation) return;

  const stateColor = {
    Active: "#0F766E",
    Immobilized: "#D97706",
    Uncertain: "#BE123C",
  } as const;

  for (const box of annotation.boxes) {
    const color = stateColor[box.state];

    if (box.trail.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.moveTo(box.trail[0][0], box.trail[0][1]);
      for (let i = 1; i < box.trail.length; i++) {
        ctx.lineTo(box.trail[i][0], box.trail[i][1]);
      }
      ctx.stroke();
    }

    const [x, y, w, h] = box.bbox;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(box.cx, box.cy, 2.3, 0, Math.PI * 2);
    ctx.fill();

    const label = `ID ${box.trackId}`;
    ctx.font = "600 11px ui-monospace, monospace";
    const textW = ctx.measureText(label).width;
    const labelY = Math.max(14, y - 4);
    ctx.fillStyle = "rgba(17, 24, 39, 0.88)";
    ctx.fillRect(x - 2, labelY - 12, textW + 8, 14);
    ctx.fillStyle = "#FAFAF9";
    ctx.fillText(label, x + 2, labelY - 1);
  }
}

export function TrialSandbox() {
  const [sourceMode, setSourceMode] = useState<TrialSourceType>("synthetic_sample");
  const [selectedSample, setSelectedSample] = useState<SampleVideoItem>(
    SYNTHETIC_SAMPLE_VIDEOS[1]
  );
  const [localFile, setLocalFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>(SYNTHETIC_SAMPLE_VIDEOS[1].fileUrl);
  const [videoReadyMeta, setVideoReadyMeta] = useState<{
    width: number;
    height: number;
    duration: number;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [kCalib, setKCalib] = useState<number>(0.02);
  const [vMin, setVMin] = useState<number>(0.5);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [result, setResult] = useState<BrowserTrialResult | null>(null);

  const [currentFrameIdx, setCurrentFrameIdx] = useState(0);
  const [isReplaying, setIsReplaying] = useState(false);

  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [savedHistory, setSavedHistory] = useState<SavedSessionRow[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: "success" | "info" | "error";
    text: string;
  } | null>(null);

  const sessionTokenRef = useRef<string>("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const fetchHistoryData = useCallback(
    async (
      token: string
    ): Promise<{ configured: boolean; rows: SavedSessionRow[] }> => {
      let localRows: SavedSessionRow[] = [];
      try {
        const raw = window.localStorage.getItem(LOCAL_HISTORY_KEY);
        if (raw) localRows = JSON.parse(raw) as SavedSessionRow[];
      } catch {
        localRows = [];
      }

      try {
        const res = await fetch("/api/trial-sessions", {
          headers: { "x-trial-session-token": token },
        });
        const json = await res.json();
        if (json.configured && Array.isArray(json.sessions)) {
          const dbRows: SavedSessionRow[] = json.sessions.map(
            (row: Omit<SavedSessionRow, "storageOrigin">) => ({
              ...row,
              storageOrigin: "supabase" as const,
            })
          );
          return { configured: true, rows: dbRows };
        }
        return { configured: Boolean(json.configured), rows: localRows };
      } catch {
        return { configured: false, rows: localRows };
      }
    },
    []
  );

  const loadSavedHistory = useCallback(
    async (token: string) => {
      const { configured, rows } = await fetchHistoryData(token);
      setSupabaseConnected(configured);
      setSavedHistory(rows);
    },
    [fetchHistoryData]
  );

  useEffect(() => {
    let cancelled = false;
    const token = getOrCreateSessionToken();
    sessionTokenRef.current = token;
    if (!token) return;

    fetchHistoryData(token).then(({ configured, rows }) => {
      if (cancelled) return;
      setSupabaseConnected(configured);
      setSavedHistory(rows);
    });

    return () => {
      cancelled = true;
    };
  }, [fetchHistoryData]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const handleSelectSample = (sample: SampleVideoItem) => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setSourceMode("synthetic_sample");
    setSelectedSample(sample);
    setLocalFile(null);
    setVideoUrl(sample.fileUrl);
    setVideoReadyMeta(null);
    setResult(null);
    setErrorMsg(null);
    setSaveFeedback(null);
    setIsReplaying(false);
    setCurrentFrameIdx(0);
  };

  const handleLocalFileChange = (files: FileList | null) => {
    setErrorMsg(null);
    setSaveFeedback(null);
    setResult(null);
    setIsReplaying(false);
    setCurrentFrameIdx(0);

    if (!files || files.length === 0) return;
    if (files.length > TRIAL_LIMITS.maxVideosPerSession) {
      setErrorMsg(
        `Chế độ dùng thử chỉ cho phép xử lý ${TRIAL_LIMITS.maxVideosPerSession} video mỗi lần. Để phân tích hàng loạt nhiều video, vui lòng sử dụng Desktop App.`
      );
      return;
    }

    const file = files[0];
    const check = validateTrialVideoFile(file);
    if (!check.valid) {
      setErrorMsg(check.error || "Tệp video không hợp lệ.");
      return;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setSourceMode("user_local_video");
    setLocalFile(file);
    setVideoUrl(url);
    setVideoReadyMeta(null);
  };

  const handleVideoLoadedMetadata = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const width = vid.videoWidth;
    const height = vid.videoHeight;
    const duration = vid.duration;

    setVideoReadyMeta({ width, height, duration });

    const durCheck = validateTrialVideoDuration(duration);
    if (!durCheck.valid) {
      setErrorMsg(durCheck.error || "Thời lượng video vượt quá giới hạn dùng thử.");
    } else {
      setErrorMsg(null);
    }

    const canvas = canvasRef.current;
    if (canvas && width > 0 && height > 0) {
      const scale = Math.min(
        1,
        TRIAL_LIMITS.maxAnalysisWidth / width,
        TRIAL_LIMITS.maxAnalysisHeight / height
      );
      const cw = Math.round(width * scale);
      const ch = Math.round(height * scale);
      vid.currentTime = 0;
      setTimeout(() => {
        if (videoRef.current && canvasRef.current) {
          drawFrameOverlay(canvasRef.current, videoRef.current, null, cw, ch);
        }
      }, 120);
    }
  };

  const handleRunAnalysis = async () => {
    const vid = videoRef.current;
    if (!vid || !videoReadyMeta) {
      setErrorMsg("Video chưa sẵn sàng để giải mã. Vui lòng đợi video nạp xong.");
      return;
    }

    if (sourceMode === "user_local_video") {
      if (!localFile) {
        setErrorMsg("Vui lòng chọn tệp video ngắn từ thiết bị của bạn.");
        return;
      }
      const fileCheck = validateTrialVideoFile(localFile);
      if (!fileCheck.valid) {
        setErrorMsg(fileCheck.error || "Tệp không hợp lệ.");
        return;
      }
    }
    const durCheck = validateTrialVideoDuration(videoReadyMeta.duration);
    if (!durCheck.valid) {
      setErrorMsg(durCheck.error || "Thời lượng video vượt quá giới hạn.");
      return;
    }

    setIsAnalyzing(true);
    setIsReplaying(false);
    setErrorMsg(null);
    setSaveFeedback(null);
    setProgressPct(2);
    setProgressText("Đang khởi tạo bộ giải mã khung hình trên trình duyệt...");

    try {
      const analysisResult = await runBrowserVideoAnalysis(vid, {
        sourceType: sourceMode,
        sampleCode: sourceMode === "synthetic_sample" ? selectedSample.code : null,
        sourceLabel:
          sourceMode === "synthetic_sample"
            ? selectedSample.title
            : localFile?.name || "Video người dùng",
        kCalibMmPerPx: kCalib,
        vMinMmS: vMin,
        onProgress: (pct, text) => {
          setProgressPct(pct);
          setProgressText(text);
        },
      });
      setResult(analysisResult);
      setCurrentFrameIdx(0);

      if (canvasRef.current && analysisResult.frameAnnotations.length > 0) {
        drawFrameOverlay(
          canvasRef.current,
          vid,
          analysisResult.frameAnnotations[0],
          analysisResult.qc.analysisWidth,
          analysisResult.qc.analysisHeight
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi phân tích video trên trình duyệt."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (!result || !videoRef.current || !canvasRef.current) return;
    const ann = result.frameAnnotations[currentFrameIdx];
    if (!ann) return;

    const vid = videoRef.current;
    const canvas = canvasRef.current;
    let cancelled = false;

    const render = () => {
      if (!cancelled) {
        drawFrameOverlay(
          canvas,
          vid,
          ann,
          result.qc.analysisWidth,
          result.qc.analysisHeight
        );
      }
    };

    const onSeeked = () => render();
    vid.addEventListener("seeked", onSeeked, { once: true });
    if (Math.abs(vid.currentTime - ann.timestampSec) < 0.005) {
      render();
    } else {
      vid.currentTime = ann.timestampSec;
    }

    return () => {
      cancelled = true;
      vid.removeEventListener("seeked", onSeeked);
    };
  }, [currentFrameIdx, result]);

  useEffect(() => {
    if (!isReplaying || !result || result.frameAnnotations.length === 0) return;
    const intervalMs = Math.max(80, Math.round(1000 / Math.max(4, result.qc.analysisFps)));
    const timer = window.setInterval(() => {
      setCurrentFrameIdx((prev) =>
        prev + 1 >= result.frameAnnotations.length ? 0 : prev + 1
      );
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isReplaying, result]);

  const handleDownloadCsv = () => {
    if (!result) return;
    const csv = "\uFEFF" + buildTrialCsv(result);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `artemia_web_trial_${result.sampleCode || "local"}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveExtractedData = async () => {
    const token = sessionTokenRef.current || getOrCreateSessionToken();
    sessionTokenRef.current = token;
    if (!result || !token) return;
    setIsSaving(true);
    setSaveFeedback(null);

    const payload = toPersistablePayload(result, token);

    try {
      const res = await fetch("/api/trial-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (res.ok && json.saved && json.storageMode === "supabase") {
        setSaveFeedback({
          type: "success",
          text:
            json.message ||
            "Đã lưu dữ liệu phân tích trích xuất vào Supabase PostgreSQL (tuyệt đối không lưu tệp video).",
        });
        await loadSavedHistory(token);
      } else if (res.ok && json.storageMode === "local_only") {
        const localRow: SavedSessionRow = {
          id: `local-${Date.now()}`,
          source_type: payload.sourceType,
          sample_code: payload.sampleCode,
          video_width: payload.videoWidth,
          video_height: payload.videoHeight,
          duration_sec: payload.durationSec,
          qc_score: payload.qcScore,
          qc_status: payload.qcStatus,
          n_total: payload.nTotal,
          n_active: payload.nActive,
          n_immobilized: payload.nImmobilized,
          n_uncertain: payload.nUncertain,
          ir_percent: payload.irPercent,
          mean_velocity_mm_s: payload.meanVelocityMmS,
          created_at: new Date().toISOString(),
          storageOrigin: "browser_local",
        };
        const updated = [localRow, ...savedHistory].slice(0, 15);
        window.localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(updated));
        setSavedHistory(updated);
        setSaveFeedback({
          type: "info",
          text:
            "Môi trường hiện tại chưa cấu hình biến Supabase nên dữ liệu trích xuất đã được lưu tạm cục bộ trong trình duyệt (không lưu tệp video).",
        });
      } else {
        setSaveFeedback({
          type: "error",
          text: json.error || "Không thể lưu dữ liệu phiên dùng thử.",
        });
      }
    } catch {
      setSaveFeedback({
        type: "error",
        text: "Lỗi kết nối khi lưu dữ liệu phiên dùng thử.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteHistoryItem = async (item: SavedSessionRow) => {
    if (item.storageOrigin === "browser_local") {
      const updated = savedHistory.filter((r) => r.id !== item.id);
      window.localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(updated));
      setSavedHistory(updated);
      return;
    }
    try {
      const token = sessionTokenRef.current || getOrCreateSessionToken();
      const res = await fetch(`/api/trial-sessions?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
        headers: { "x-trial-session-token": token },
      });
      if (res.ok) {
        await loadSavedHistory(token);
      }
    } catch {
      // ignore
    }
  };

  const qcTextColor = {
    PASS: "text-emerald-700",
    WARN: "text-amber-700",
    FAIL: "text-rose-700",
  } as const;

  return (
    <div className="space-y-10">
      {/* Privacy & Limit Strip */}
      <div className="border-l-2 border-teal-700 bg-white py-3.5 pl-4 pr-4 text-xs leading-relaxed text-stone-700">
        <span className="font-semibold text-stone-950">
          Xử lý cục bộ trên trình duyệt — Không lưu video lên máy chủ.
        </span>{" "}
        Hệ thống chỉ trích xuất và lưu dữ liệu số (QC, số cá thể, IR, vận tốc) vào PostgreSQL
        khi bạn bấm Lưu. Giới hạn dùng thử:{" "}
        <span className="font-mono text-stone-900">
          {TRIAL_LIMITS.maxVideosPerSession} video/lần · ≤ {TRIAL_LIMITS.maxDurationSec}s · ≤{" "}
          {TRIAL_LIMITS.maxFileSizeMB} MB
        </span>
        .
      </div>

      {/* Main 2-Pane Workbench */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Control Pane */}
        <div className="rounded-lg border border-stone-200 bg-white p-5 lg:col-span-5">
          <div className="grid grid-cols-2 border-b border-stone-200 pb-3">
            <button
              type="button"
              onClick={() => handleSelectSample(selectedSample)}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                sourceMode === "synthetic_sample"
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:bg-stone-100 hover:text-stone-950"
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              Video mẫu (4)
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceMode("user_local_video");
                setResult(null);
                setErrorMsg(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                sourceMode === "user_local_video"
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:bg-stone-100 hover:text-stone-950"
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              Video ngắn từ máy
            </button>
          </div>

          {sourceMode === "synthetic_sample" ? (
            <div className="mt-4 divide-y divide-stone-200/80 border-b border-stone-200">
              {SYNTHETIC_SAMPLE_VIDEOS.map((sample) => {
                const active = selectedSample.code === sample.code;
                return (
                  <button
                    key={sample.code}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className={`w-full py-3 text-left transition-colors ${
                      active
                        ? "border-l-2 border-teal-700 bg-stone-50/90 pl-3 pr-2"
                        : "pl-1 pr-2 hover:bg-stone-50/60"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-stone-950">
                        {sample.title}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-stone-400">
                        Synthetic
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
                      {sample.description}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-teal-800">
                      {sample.resolution} · {sample.fps} FPS · {sample.durationLabel} ·{" "}
                      {sample.expectedOrganisms}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <label
                htmlFor="local-video-upload"
                className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-stone-300 bg-[#FAFAF9] px-4 py-8 text-center transition-colors hover:border-stone-500 hover:bg-stone-100/60"
              >
                <Upload className="h-6 w-6 text-stone-500" />
                <span className="mt-2 text-xs font-semibold text-stone-950">
                  Chọn 1 tệp video ngắn từ thiết bị
                </span>
                <span className="mt-1 text-[11px] text-stone-500">
                  MP4 (H.264) hoặc WebM · Tối đa {TRIAL_LIMITS.maxFileSizeMB} MB · ≤{" "}
                  {TRIAL_LIMITS.maxDurationSec} giây
                </span>
                <input
                  id="local-video-upload"
                  type="file"
                  accept="video/mp4,video/webm,.mp4,.webm"
                  onChange={(e) => handleLocalFileChange(e.target.files)}
                  className="sr-only"
                />
              </label>

              {localFile && (
                <div className="border-l-2 border-stone-900 bg-stone-50 px-3 py-2 text-xs">
                  <p className="font-medium text-stone-950">{localFile.name}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-stone-500">
                    {(localFile.size / (1024 * 1024)).toFixed(2)} MB · Xử lý cục bộ
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Reference parameters */}
          <div className="mt-4 grid grid-cols-2 gap-3 pt-1">
            <div>
              <label htmlFor="param-kcalib" className="block text-[11px] text-stone-600">
                k_calib tham chiếu (mm/px)
              </label>
              <input
                id="param-kcalib"
                type="number"
                min={0.001}
                max={1}
                step={0.005}
                value={kCalib}
                onChange={(e) => setKCalib(Math.max(0.001, Number(e.target.value) || 0.02))}
                className="mt-1 w-full rounded-md border border-stone-300 bg-[#FAFAF9] px-2.5 py-1.5 font-mono text-xs text-stone-900 focus:border-teal-800 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="param-vmin" className="block text-[11px] text-stone-600">
                Ngưỡng Active (mm/s)
              </label>
              <input
                id="param-vmin"
                type="number"
                min={0.05}
                max={5}
                step={0.05}
                value={vMin}
                onChange={(e) => setVMin(Math.max(0.05, Number(e.target.value) || 0.5))}
                className="mt-1 w-full rounded-md border border-stone-300 bg-[#FAFAF9] px-2.5 py-1.5 font-mono text-xs text-stone-900 focus:border-teal-800 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="mt-4 flex items-start gap-2 border-l-2 border-rose-600 bg-rose-50/70 py-2.5 pl-3 pr-2 text-xs text-rose-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={isAnalyzing || !videoReadyMeta || Boolean(errorMsg)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-stone-900 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-400"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Đang phân tích trên trình duyệt ({progressPct}%)
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Bắt đầu kiểm tra QC &amp; Theo dõi thử
              </>
            )}
          </button>

          {isAnalyzing && (
            <div className="mt-3">
              <div className="h-1.5 w-full overflow-hidden rounded-xs bg-stone-200">
                <div
                  className="h-full bg-teal-700 transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-stone-600">{progressText}</p>
            </div>
          )}
        </div>

        {/* Right Optical Viewport Pane */}
        <div className="flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-xs font-semibold text-stone-950">
                  Màn hình Trực quan hóa Khung hình &amp; Quỹ đạo (Canvas 2D)
                </h2>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  {sourceMode === "synthetic_sample"
                    ? `${selectedSample.badge} · ${selectedSample.code}`
                    : localFile
                    ? `Nguồn cục bộ: ${localFile.name}`
                    : "Chưa chọn tệp video cục bộ"}
                </p>
              </div>
              {videoReadyMeta && (
                <span className="font-mono text-[11px] tabular-nums text-stone-600">
                  {videoReadyMeta.width}×{videoReadyMeta.height} ·{" "}
                  {videoReadyMeta.duration.toFixed(2)}s
                </span>
              )}
            </div>

            <video
              ref={videoRef}
              src={videoUrl || undefined}
              muted
              playsInline
              preload="auto"
              onLoadedMetadata={handleVideoLoadedMetadata}
              onError={() => {
                if (videoUrl) {
                  setErrorMsg(
                    "Trình duyệt không giải mã được codec của tệp video này. Hãy dùng MP4 (H.264) hoặc WebM (VP8/VP9)."
                  );
                }
              }}
              className="hidden"
            />

            <div className="relative mt-4 flex min-h-[290px] items-center justify-center overflow-hidden rounded-md bg-stone-950">
              <canvas
                ref={canvasRef}
                className="max-h-[400px] w-full object-contain"
              />
              {!videoReadyMeta && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-950/85 p-4 text-center text-xs text-stone-300">
                  <Film className="h-7 w-7 text-stone-400" />
                  <p className="mt-2">
                    {sourceMode === "user_local_video" && !localFile
                      ? "Chọn một video ngắn (≤ 15s, ≤ 15 MB) ở cột bên trái để xem trước."
                      : "Đang nạp metadata khung hình video..."}
                  </p>
                </div>
              )}
            </div>
          </div>

          {result && result.frameAnnotations.length > 0 && (
            <div className="mt-4 border-t border-stone-200 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setIsReplaying((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800"
                >
                  {isReplaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" /> Tạm dừng
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" /> Phát lại quỹ đạo
                    </>
                  )}
                </button>
                <span className="font-mono text-xs tabular-nums text-stone-600">
                  Khung {currentFrameIdx + 1}/{result.frameAnnotations.length} ·{" "}
                  {result.frameAnnotations[currentFrameIdx]?.timestampSec.toFixed(2)}s ·{" "}
                  {result.frameAnnotations[currentFrameIdx]?.boxes.length ?? 0} cá thể
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={result.frameAnnotations.length - 1}
                value={currentFrameIdx}
                onChange={(e) => {
                  setIsReplaying(false);
                  setCurrentFrameIdx(Number(e.target.value));
                }}
                aria-label="Thanh tua khung hình phân tích"
                className="mt-2.5 w-full accent-teal-800"
              />

              <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-stone-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-xs bg-teal-700" />
                  Active
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-xs bg-amber-600" />
                  Immobilized
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-xs bg-rose-700" />
                  Uncertain
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Analysis Output */}
      {result && (
        <div className="space-y-8 border-t border-stone-200 pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-stone-950">
                Kết quả thực tế của phiên dùng thử ({result.processingTimeSec}s)
              </h3>
              <p className="mt-0.5 text-xs text-stone-500">
                {result.sourceType === "synthetic_sample"
                  ? `Dữ liệu mô phỏng tổng hợp (${result.sampleCode})`
                  : result.sourceLabel}{" "}
                · {result.qc.sampledFrames} khung hình ({result.qc.analysisFps} FPS)
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-stone-600" />
                Tải CSV tóm tắt
              </button>
              <button
                type="button"
                onClick={handleSaveExtractedData}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 rounded-md bg-teal-800 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-900 disabled:bg-stone-400"
              >
                <Database className="h-3.5 w-3.5" />
                {isSaving
                  ? "Đang lưu dữ liệu..."
                  : "Lưu dữ liệu kết quả vào CSDL (không lưu video)"}
              </button>
            </div>
          </div>

          {saveFeedback && (
            <div
              className={`flex items-start gap-2.5 border-l-2 py-3 pl-4 pr-3 text-xs ${
                saveFeedback.type === "success"
                  ? "border-emerald-700 bg-emerald-50/60 text-emerald-950"
                  : saveFeedback.type === "info"
                  ? "border-teal-700 bg-stone-100 text-stone-800"
                  : "border-rose-700 bg-rose-50/70 text-rose-950"
              }`}
            >
              {saveFeedback.type === "success" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{saveFeedback.text}</span>
            </div>
          )}

          {/* Tabular KPI Strip */}
          <dl className="grid grid-cols-2 divide-x divide-y divide-stone-200 border border-stone-200 bg-white sm:grid-cols-5 sm:divide-y-0">
            <div className="p-4">
              <dt className="text-[11px] text-stone-500">Điểm Video QC</dt>
              <dd className="mt-1 flex items-baseline gap-2 font-mono text-xl font-semibold tabular-nums text-stone-950">
                <span>{result.qc.qcScore}/100</span>
                <span className={`text-xs font-semibold ${qcTextColor[result.qc.qcStatus]}`}>
                  {result.qc.qcStatus}
                </span>
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-[11px] text-stone-500">Cá thể theo dõi (N)</dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-stone-950">
                {result.nTotal}
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-[11px] text-stone-500">Tỷ lệ bất động (IR)</dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-teal-800">
                {result.irPercent.toFixed(1)}%
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-[11px] text-stone-500">Vận tốc TB (px/s)</dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-stone-950">
                {result.meanVelocityPxS.toFixed(1)}
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-[11px] text-stone-500">Quy đổi (mm/s)</dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-stone-950">
                {result.meanVelocityMmS.toFixed(3)}
              </dd>
            </div>
          </dl>

          {/* QC Detail + Charts */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-lg border border-stone-200 bg-white p-5 lg:col-span-5">
              <h4 className="text-xs font-semibold text-stone-950">
                Báo cáo Kiểm tra Chất lượng Video (Browser QC)
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                {result.qc.recommendationSummary}
              </p>
              <dl className="mt-4 divide-y divide-stone-200 border-y border-stone-200 text-xs">
                <div className="flex justify-between py-2.5">
                  <dt className="text-stone-500">Độ phân giải gốc</dt>
                  <dd className="font-mono tabular-nums text-stone-900">
                    {result.qc.width} × {result.qc.height}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-stone-500">Thời lượng / Khung mẫu</dt>
                  <dd className="font-mono tabular-nums text-stone-900">
                    {result.qc.durationSec}s / {result.qc.sampledFrames}f
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-stone-500">Độ sáng TB (0–255)</dt>
                  <dd className="font-mono tabular-nums text-stone-900">
                    {result.qc.meanBrightness}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-stone-500">Tương phản / Nhiễu</dt>
                  <dd className="font-mono tabular-nums text-stone-900">
                    {result.qc.meanContrast} / {result.qc.noiseLevel}
                  </dd>
                </div>
              </dl>

              {result.qc.issues.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {result.qc.issues.map((iss, idx) => (
                    <li
                      key={idx}
                      className="border-l-2 border-amber-500 bg-amber-50/50 py-2 pl-3 pr-2 text-xs text-stone-800"
                    >
                      <p className="font-medium">{iss.message}</p>
                      <p className="mt-0.5 text-stone-600">{iss.recommendation}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-lg border border-stone-200 bg-white p-5">
                <h4 className="text-xs font-semibold text-stone-950">
                  Biểu đồ Vận tốc Trung bình Theo Thời gian
                </h4>
                <div className="mt-3">
                  <VelocityLineChart data={result.timeSeries} />
                </div>
              </div>

              <div className="rounded-lg border border-stone-200 bg-white p-5">
                <h4 className="text-xs font-semibold text-stone-950">
                  Phân bố Trạng thái Sơ bộ (không tự kết luận Dead)
                </h4>
                <div className="mt-3">
                  <StateDistributionBars
                    active={result.nActive}
                    immobilized={result.nImmobilized}
                    uncertain={result.nUncertain}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Per-Track Table */}
          <div>
            <h4 className="text-xs font-semibold text-stone-950">
              Bảng Chi tiết Quỹ đạo Theo Dõi ({result.tracks.length} cá thể hợp lệ)
            </h4>
            {result.tracks.length === 0 ? (
              <p className="mt-2 text-xs text-stone-500">
                Không phát hiện quỹ đạo cá thể nào đạt độ dài tối thiểu trong video này.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse bg-white text-left text-xs">
                  <thead>
                    <tr className="border-y border-stone-200 text-stone-500">
                      <th className="py-2.5 pl-3 pr-4 font-medium">Track ID</th>
                      <th className="px-3 py-2.5 font-medium">Số khung</th>
                      <th className="px-3 py-2.5 font-medium">Vận tốc TB (px/s)</th>
                      <th className="px-3 py-2.5 font-medium">Vận tốc TB (mm/s)</th>
                      <th className="px-3 py-2.5 font-medium">Dịch chuyển ròng (mm)</th>
                      <th className="py-2.5 pl-3 pr-3 font-medium">Trạng thái sơ bộ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200/80">
                    {result.tracks.map((t) => (
                      <tr key={t.trackId} className="hover:bg-stone-50/70">
                        <td className="py-2.5 pl-3 pr-4 font-mono font-semibold text-stone-950">
                          #{t.trackId}
                        </td>
                        <td className="px-3 py-2.5 font-mono tabular-nums text-stone-700">
                          {t.pointCount}
                        </td>
                        <td className="px-3 py-2.5 font-mono tabular-nums text-stone-700">
                          {t.meanVelocityPxS.toFixed(2)}
                        </td>
                        <td className="px-3 py-2.5 font-mono font-semibold tabular-nums text-teal-800">
                          {t.meanVelocityMmS.toFixed(3)}
                        </td>
                        <td className="px-3 py-2.5 font-mono tabular-nums text-stone-700">
                          {t.netDisplacementMm.toFixed(3)}
                        </td>
                        <td className="py-2.5 pl-3 pr-3 font-medium">
                          <span
                            className={
                              t.trialState === "Active"
                                ? "text-emerald-700"
                                : t.trialState === "Immobilized"
                                ? "text-amber-700"
                                : "text-rose-700"
                            }
                          >
                            {t.trialState}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="border-l-2 border-amber-500 bg-amber-50/40 py-3 pl-4 pr-3 text-xs text-stone-700">
            <p className="font-semibold text-stone-950">
              Lưu ý khoa học &amp; Giới hạn phiên bản Web dùng thử:
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 leading-relaxed">
              {result.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Saved Extracted Data History */}
      <div className="border-t border-stone-200 pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-stone-950">
            Lịch sử Dữ liệu Trích xuất Đã Lưu
          </h3>
          <p className="text-xs text-stone-500">
            {supabaseConnected === true ? (
              <span className="text-emerald-700 font-medium">
                Đã kết nối Supabase PostgreSQL (RLS theo phiên · tự xóa sau 30 ngày)
              </span>
            ) : (
              <span>Chế độ cục bộ trình duyệt (chỉ lưu chỉ số, không lưu video)</span>
            )}
          </p>
        </div>

        {savedHistory.length === 0 ? (
          <p className="mt-3 text-xs text-stone-500">
            Chưa có bản ghi nào được lưu trong phiên này. Hãy chạy phân tích và chọn{" "}
            <strong>Lưu dữ liệu kết quả vào CSDL</strong>.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse bg-white text-left text-xs">
              <thead>
                <tr className="border-y border-stone-200 text-stone-500">
                  <th className="py-2.5 pl-3 pr-3 font-medium">Nguồn dữ liệu</th>
                  <th className="px-3 py-2.5 font-medium">Video</th>
                  <th className="px-3 py-2.5 font-medium">QC</th>
                  <th className="px-3 py-2.5 font-medium">N / Active</th>
                  <th className="px-3 py-2.5 font-medium">IR (%)</th>
                  <th className="px-3 py-2.5 font-medium">V TB (mm/s)</th>
                  <th className="px-3 py-2.5 font-medium">Nơi lưu</th>
                  <th className="py-2.5 pl-3 pr-3 text-right font-medium">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/80">
                {savedHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-stone-50/70">
                    <td className="py-2.5 pl-3 pr-3 font-medium text-stone-900">
                      {row.source_type === "synthetic_sample"
                        ? `Mẫu: ${row.sample_code}`
                        : "Video cục bộ"}
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-stone-600">
                      {row.video_width}×{row.video_height} ({row.duration_sec}s)
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">
                      {row.qc_score} ({row.qc_status})
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">
                      {row.n_total} / {row.n_active}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-semibold tabular-nums text-teal-800">
                      {Number(row.ir_percent).toFixed(1)}%
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">
                      {Number(row.mean_velocity_mm_s).toFixed(3)}
                    </td>
                    <td className="px-3 py-2.5 text-stone-600">
                      {row.storageOrigin === "supabase" ? "Supabase DB" : "Cục bộ"}
                    </td>
                    <td className="py-2.5 pl-3 pr-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteHistoryItem(row)}
                        className="rounded p-1 text-stone-400 hover:bg-rose-50 hover:text-rose-700"
                        aria-label="Xóa bản ghi"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Subtle Desktop Conversion Strip */}
      <div className="flex flex-col items-start justify-between gap-4 border-t-2 border-stone-900 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-teal-800">
            Cần phân tích nghiên cứu chính thức?
          </p>
          <p className="mt-1 text-sm font-bold text-stone-950">
            Artemia Bio-Indicator Desktop App — 12 màn hình khoa học đầy đủ
          </p>
          <p className="mt-1 text-xs text-stone-600">
            Video dài không giới hạn · OpenCV MOG2 + Kalman 2D + Hungary · ANOVA/Tukey/Probit
            EC50–LC50 · Báo cáo PDF 12 hạng mục kèm SHA-256.
          </p>
        </div>
        <Link
          href="/tai-ve"
          className="inline-flex shrink-0 items-center gap-2 rounded-md bg-stone-900 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-stone-800"
        >
          <Download className="h-3.5 w-3.5" />
          Tải Desktop App
        </Link>
      </div>
    </div>
  );
}
