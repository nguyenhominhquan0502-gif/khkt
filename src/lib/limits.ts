export const TRIAL_LIMITS = {
  maxVideosPerSession: 1,
  maxFileSizeBytes: 15 * 1024 * 1024, // 15 MB
  maxFileSizeMB: 15,
  maxDurationSec: 15,
  minDurationSec: 0.5,
  maxAnalysisWidth: 640,
  maxAnalysisHeight: 480,
  targetSampleFps: 10,
  maxSampledFrames: 120,
  allowedMimePrefixes: ["video/mp4", "video/webm"],
  allowedExtensions: [".mp4", ".webm"],
} as const;

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateTrialVideoFile(file: File): FileValidationResult {
  if (!file) {
    return { valid: false, error: "Chưa chọn tệp video." };
  }

  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = TRIAL_LIMITS.allowedExtensions.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasAllowedMime =
    !file.type ||
    TRIAL_LIMITS.allowedMimePrefixes.some((prefix) =>
      file.type.toLowerCase().startsWith(prefix)
    );

  if (!hasAllowedExt && !hasAllowedMime) {
    return {
      valid: false,
      error:
        "Định dạng video chưa hỗ trợ trên trình duyệt. Vui lòng dùng tệp MP4 (H.264) hoặc WebM (VP8/VP9). Bản Desktop hỗ trợ thêm AVI, MOV, MKV.",
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: "Tệp video rỗng (0 byte)." };
  }

  if (file.size > TRIAL_LIMITS.maxFileSizeBytes) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `Dung lượng tệp (${sizeMb} MB) vượt quá giới hạn dùng thử trực tuyến (${TRIAL_LIMITS.maxFileSizeMB} MB). Hãy cắt video ngắn hơn hoặc dùng bản Desktop để xử lý không giới hạn.`,
    };
  }

  return { valid: true };
}

export function validateTrialVideoDuration(durationSec: number): FileValidationResult {
  if (!Number.isFinite(durationSec) || durationSec <= 0) {
    return {
      valid: false,
      error: "Không đọc được thời lượng video hợp lệ từ trình duyệt.",
    };
  }

  if (durationSec < TRIAL_LIMITS.minDurationSec) {
    return {
      valid: false,
      error: `Video quá ngắn (${durationSec.toFixed(2)}s < ${TRIAL_LIMITS.minDurationSec}s).`,
    };
  }

  if (durationSec > TRIAL_LIMITS.maxDurationSec) {
    return {
      valid: false,
      error: `Thời lượng video (${durationSec.toFixed(1)}s) vượt quá giới hạn dùng thử trực tuyến (${TRIAL_LIMITS.maxDurationSec} giây). Phiên bản Desktop không giới hạn thời lượng và hỗ trợ phân tích hàng loạt.`,
    };
  }

  return { valid: true };
}

export interface DesktopReleaseConfig {
  downloadUrl: string | null;
  versionLabel: string;
  sourceRepoUrl: string | null;
}

const DEFAULT_DESKTOP_DOWNLOAD_URL =
  "https://github.com/nguyenhominhquan0502-gif/khkt/releases/download/v0.9.0-beta/ArtemiaBioIndicator_Setup.exe";
const DEFAULT_DESKTOP_VERSION = "0.9.0-beta";
const DEFAULT_SOURCE_REPO_URL = "https://github.com/nguyenhominhquan0502-gif/khkt";

export function getDesktopReleaseConfig(): DesktopReleaseConfig {
  const rawUrl =
    process.env.NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL?.trim() ||
    DEFAULT_DESKTOP_DOWNLOAD_URL;
  const isValidUrl =
    rawUrl.startsWith("https://") || rawUrl.startsWith("http://");

  const rawRepo =
    process.env.NEXT_PUBLIC_SOURCE_REPO_URL?.trim() || DEFAULT_SOURCE_REPO_URL;
  const isValidRepo =
    rawRepo.startsWith("https://") || rawRepo.startsWith("http://");

  return {
    downloadUrl: isValidUrl ? rawUrl : null,
    versionLabel:
      process.env.NEXT_PUBLIC_DESKTOP_VERSION?.trim() || DEFAULT_DESKTOP_VERSION,
    sourceRepoUrl: isValidRepo ? rawRepo : null,
  };
}
