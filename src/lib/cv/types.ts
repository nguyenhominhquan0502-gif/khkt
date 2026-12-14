export type TrialSourceType = "synthetic_sample" | "user_local_video";

export type TrialOrganismState = "Active" | "Immobilized" | "Uncertain";

export interface BrowserQCIssue {
  parameter: "resolution" | "duration" | "brightness" | "contrast" | "noise";
  severity: "CRITICAL" | "MODERATE" | "MINOR";
  message: string;
  recommendation: string;
}

export interface BrowserQCReport {
  width: number;
  height: number;
  analysisWidth: number;
  analysisHeight: number;
  durationSec: number;
  sampledFrames: number;
  analysisFps: number;
  meanBrightness: number;
  meanContrast: number;
  noiseLevel: number;
  qcScore: number;
  qcStatus: "PASS" | "WARN" | "FAIL";
  issues: BrowserQCIssue[];
  recommendationSummary: string;
}

export interface BrowserDetection {
  cx: number;
  cy: number;
  bbox: [number, number, number, number]; // x, y, w, h in analysis coordinates
  areaPx: number;
  aspectRatio: number;
  circularity: number;
}

export interface BrowserTrackPoint {
  frameIdx: number;
  timestampSec: number;
  cx: number;
  cy: number;
  bbox: [number, number, number, number];
  areaPx: number;
  velocityPxS: number | null;
  velocityMmS: number | null;
}

export interface BrowserTrackSummary {
  trackId: number;
  firstFrame: number;
  lastFrame: number;
  pointCount: number;
  meanVelocityPxS: number;
  maxVelocityPxS: number;
  meanVelocityMmS: number;
  netDisplacementPx: number;
  netDisplacementMm: number;
  trialState: TrialOrganismState;
  points: BrowserTrackPoint[];
}

export interface FrameAnnotation {
  frameIdx: number;
  timestampSec: number;
  detectionsCount: number;
  boxes: Array<{
    trackId: number;
    bbox: [number, number, number, number];
    cx: number;
    cy: number;
    state: TrialOrganismState;
    trail: Array<[number, number]>;
  }>;
}

export interface VelocityTimeBucket {
  secondBin: number;
  label: string;
  detectedOrganisms: number;
  meanVelocityPxS: number;
  meanVelocityMmS: number;
}

export interface BrowserTrialResult {
  sourceType: TrialSourceType;
  sampleCode: string | null;
  sourceLabel: string;
  analyzedAtIso: string;
  processingTimeSec: number;
  kCalibMmPerPx: number;
  vMinMmS: number;
  qc: BrowserQCReport;
  nTotal: number;
  nActive: number;
  nImmobilized: number;
  nUncertain: number;
  irPercent: number;
  meanVelocityPxS: number;
  meanVelocityMmS: number;
  tracks: BrowserTrackSummary[];
  timeSeries: VelocityTimeBucket[];
  frameAnnotations: FrameAnnotation[];
  warnings: string[];
}

/**
 * Payload gọn nhẹ gửi lên CSDL Supabase (tuyệt đối KHÔNG chứa video hay ảnh frame).
 */
export interface PersistableTrialPayload {
  sessionToken: string;
  sourceType: TrialSourceType;
  sampleCode: string | null;
  videoWidth: number;
  videoHeight: number;
  durationSec: number;
  sampledFrames: number;
  analysisFps: number;
  qcScore: number;
  qcStatus: "PASS" | "WARN" | "FAIL";
  meanBrightness: number;
  meanContrast: number;
  noiseLevel: number;
  nTotal: number;
  nActive: number;
  nImmobilized: number;
  nUncertain: number;
  irPercent: number;
  meanVelocityPxS: number;
  meanVelocityMmS: number;
  kCalibUsed: number;
  summaryPayload: {
    processingTimeSec: number;
    vMinMmS: number;
    warnings: string[];
    timeSeries: VelocityTimeBucket[];
    tracksCompact: Array<{
      trackId: number;
      pointCount: number;
      meanVelocityMmS: number;
      netDisplacementMm: number;
      trialState: TrialOrganismState;
    }>;
  };
}
