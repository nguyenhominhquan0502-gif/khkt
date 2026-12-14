/**
 * Mô-đun tham chiếu khoa học DE MO 02 cho WebApp:
 * - Đường chuẩn hồi quy tuyến tính MAI (%) – Clo thực đo DPD (mg/L)
 * - Phân loại 4 mức cảnh báo (Xanh, Vàng, Cam, Đỏ)
 * - Xử lý dữ liệu kiểm duyệt (ví dụ: "< 0.05")
 * - Cơ chế phát hiện Bất đồng giữa sinh học và hóa học (Disagreement Warning)
 *
 * Lưu ý: Đây là mô hình tham chiếu từ báo cáo nghiên cứu DE MO 02,
 * phục vụ minh họa nguyên lý trên Web. Việc xây dựng/hiệu chuẩn đường chuẩn mới
 * trên dữ liệu thực nghiệm thuộc phạm vi Desktop App.
 */

export interface ReferenceCalibrationModel {
  datasetName: string;
  versionTag: string;
  dpdPoints: number[];
  maiPoints: number[];
  slope: number;
  intercept: number;
  rSquared: number;
  rmse: number;
  minMaiPercent: number;
  maxMaiPercent: number;
  minDpdMgL: number;
  maxDpdMgL: number;
}

export interface ChlorinePrediction {
  predictedChlorineMgL: number;
  ciLowerMgL: number;
  ciUpperMgL: number;
  isExtrapolated: boolean;
  warningMessage: string | null;
}

export interface AlertAssessmentResult {
  bioindicatorLevel: 1 | 2 | 3 | 4;
  chemicalLevel: 1 | 2 | 3 | 4 | null;
  combinedLevel: 1 | 2 | 3 | 4;
  levelName: string;
  colorCode: "green" | "yellow" | "orange" | "red";
  isDisagreement: boolean;
  disagreementWarning: string | null;
  recommendation: string;
  dpdIsCensored: boolean;
  dpdCensoredStr: string | null;
}

function fitLinearCalibration(
  dpdPoints: number[],
  maiPoints: number[]
): ReferenceCalibrationModel {
  const n = dpdPoints.length;
  const meanX = dpdPoints.reduce((a, b) => a + b, 0) / n;
  const meanY = maiPoints.reduce((a, b) => a + b, 0) / n;

  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const dx = dpdPoints[i] - meanX;
    num += dx * (maiPoints[i] - meanY);
    den += dx * dx;
  }

  const slope = den > 0 ? num / den : 0;
  const intercept = meanY - slope * meanX;

  let ssRes = 0;
  let ssTot = 0;
  for (let i = 0; i < n; i++) {
    const yPred = slope * dpdPoints[i] + intercept;
    const res = maiPoints[i] - yPred;
    ssRes += res * res;
    const dy = maiPoints[i] - meanY;
    ssTot += dy * dy;
  }

  const rSquared = ssTot > 0 ? 1 - ssRes / ssTot : 0;
  const rmse = Math.sqrt(ssRes / n);

  return {
    datasetName: "DE_MO_02_Standard_Calibration (Tham chiếu)",
    versionTag: "v1.0-reference",
    dpdPoints,
    maiPoints,
    slope: Number(slope.toFixed(4)),
    intercept: Number(intercept.toFixed(4)),
    rSquared: Number(rSquared.toFixed(4)),
    rmse: Number(rmse.toFixed(4)),
    minMaiPercent: Math.min(...maiPoints),
    maxMaiPercent: Math.max(...maiPoints),
    minDpdMgL: Math.min(...dpdPoints),
    maxDpdMgL: Math.max(...dpdPoints),
  };
}

// Dữ liệu thực nghiệm tham chiếu từ DE MO 02 (khớp với analysis/calibration_engine.py)
export const DEMO02_CALIBRATION_MODEL: ReferenceCalibrationModel =
  fitLinearCalibration([0.0, 0.08, 0.44, 0.91, 1.85], [98.5, 87.8, 54.4, 21.1, 0.0]);

export function predictChlorineFromMai(
  maiPercent: number,
  model: ReferenceCalibrationModel = DEMO02_CALIBRATION_MODEL
): ChlorinePrediction {
  if (Math.abs(model.slope) < 1e-6) {
    return {
      predictedChlorineMgL: 0,
      ciLowerMgL: 0,
      ciUpperMgL: 0,
      isExtrapolated: true,
      warningMessage: "Độ dốc đường chuẩn xấp xỉ 0; không thể dự đoán.",
    };
  }

  const rawPred = (maiPercent - model.intercept) / model.slope;
  const predCl = Math.max(0, rawPred);
  const isExtrapolated =
    maiPercent < model.minMaiPercent || maiPercent > model.maxMaiPercent;

  const warningMessage = isExtrapolated
    ? `Giá trị MAI = ${maiPercent.toFixed(1)}% nằm ngoài phạm vi hiệu chuẩn thực nghiệm [${model.minMaiPercent.toFixed(1)}%, ${model.maxMaiPercent.toFixed(1)}%]. Kết quả dự đoán có độ bất định cao (ngoại suy).`
    : null;

  const uncertainty = 1.96 * (model.rmse / Math.abs(model.slope));
  const ciLower = Math.max(0, predCl - uncertainty);
  const ciUpper = predCl + uncertainty;

  return {
    predictedChlorineMgL: Number(predCl.toFixed(3)),
    ciLowerMgL: Number(ciLower.toFixed(3)),
    ciUpperMgL: Number(ciUpper.toFixed(3)),
    isExtrapolated,
    warningMessage,
  };
}

export function classifyBioindicatorLevel(maiPercent: number): 1 | 2 | 3 | 4 {
  if (maiPercent >= 85) return 1;
  if (maiPercent >= 60) return 2;
  if (maiPercent >= 20) return 3;
  return 4;
}

export function classifyChemicalLevel(
  dpdInput: string | number | null | undefined
): { level: 1 | 2 | 3 | 4 | null; isCensored: boolean; censoredStr: string | null } {
  if (dpdInput === null || dpdInput === undefined) {
    return { level: null, isCensored: false, censoredStr: null };
  }

  if (typeof dpdInput === "string") {
    const clean = dpdInput.trim();
    if (!clean) return { level: null, isCensored: false, censoredStr: null };
    if (clean.startsWith("<")) {
      return { level: 1, isCensored: true, censoredStr: clean };
    }
    const parsed = Number(clean.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed < 0) {
      return { level: null, isCensored: false, censoredStr: null };
    }
    dpdInput = parsed;
  }

  const val = Number(dpdInput);
  if (!Number.isFinite(val) || val < 0) {
    return { level: null, isCensored: false, censoredStr: null };
  }
  if (val < 0.1) return { level: 1, isCensored: false, censoredStr: null };
  if (val <= 0.5) return { level: 2, isCensored: false, censoredStr: null };
  if (val <= 2.0) return { level: 3, isCensored: false, censoredStr: null };
  return { level: 4, isCensored: false, censoredStr: null };
}

const LEVEL_META: Record<
  1 | 2 | 3 | 4,
  { name: string; color: "green" | "yellow" | "orange" | "red"; rec: string }
> = {
  1: {
    name: "An toàn",
    color: "green",
    rec: "Chất lượng nước tối ưu theo ngưỡng sàng lọc; hoạt tính bơi của Artemia bình thường.",
  },
  2: {
    name: "Cảnh báo sớm",
    color: "yellow",
    rec: "Phát hiện dấu hiệu suy giảm vận động; khuyến nghị kiểm tra thêm nguồn cấp và theo dõi sát.",
  },
  3: {
    name: "Nguy cơ cao",
    color: "orange",
    rec: "Độc tính cao; nguy cơ ảnh hưởng nghiêm trọng đến ấu trùng thủy sản. Cần sục khí hoặc xử lý trung hòa.",
  },
  4: {
    name: "Nguy hiểm",
    color: "red",
    rec: "Độc tính cấp tính nguy hiểm; tuyệt đối không cấp nước vào ao nuôi trước khi xử lý triệt để.",
  },
};

export function evaluateAlertReference(
  maiPercent: number,
  dpdInput?: string | number | null
): AlertAssessmentResult {
  const bioLevel = classifyBioindicatorLevel(maiPercent);
  const { level: chemLevel, isCensored, censoredStr } =
    classifyChemicalLevel(dpdInput);

  let isDisagreement = false;
  let disagreementWarning: string | null = null;
  let combinedLevel: 1 | 2 | 3 | 4 = bioLevel;

  if (chemLevel !== null && bioLevel !== chemLevel) {
    isDisagreement = true;
    combinedLevel = Math.max(bioLevel, chemLevel) as 1 | 2 | 3 | 4;

    if (chemLevel === 1 && bioLevel >= 2) {
      disagreementWarning = `BẤT ĐỒNG QUAN TRỌNG: Phép đo Clo DPD âm tính/thấp (Mức ${chemLevel}), nhưng Artemia suy giảm hoạt tính đáng kể (MAI = ${maiPercent.toFixed(1)}%, Mức ${bioLevel}). Gợi ý sự hiện diện của độc chất khác ngoài Clo (như NH3, H2S hoặc ô nhiễm hữu cơ) mà phép đo đơn chỉ tiêu bỏ sót.`;
    } else if (bioLevel === 1 && chemLevel >= 2) {
      disagreementWarning = `BẤT ĐỒNG: Nồng độ Clo DPD ghi nhận ở Mức ${chemLevel}, nhưng Artemia chưa suy giảm vận động (MAI = ${maiPercent.toFixed(1)}%, Mức ${bioLevel}). Cần kiểm tra lại thời gian phơi nhiễm hoặc hiệu chuẩn bộ test.`;
    } else {
      disagreementWarning = `Có sự sai khác giữa đánh giá sinh học (Mức ${bioLevel}) và hóa học (Mức ${chemLevel}). Áp dụng nguyên tắc phòng ngừa ở Mức ${combinedLevel}.`;
    }
  }

  const meta = LEVEL_META[combinedLevel];

  return {
    bioindicatorLevel: bioLevel,
    chemicalLevel: chemLevel,
    combinedLevel,
    levelName: meta.name,
    colorCode: meta.color,
    isDisagreement,
    disagreementWarning,
    recommendation: disagreementWarning
      ? `${meta.rec} LƯU Ý: ${disagreementWarning}`
      : meta.rec,
    dpdIsCensored: isCensored,
    dpdCensoredStr: censoredStr,
  };
}
