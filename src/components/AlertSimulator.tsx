"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import {
  DEMO02_CALIBRATION_MODEL,
  evaluateAlertReference,
  predictChlorineFromMai,
} from "@/lib/science/reference";
import { CalibrationScatterChart } from "./Charts";

const PRESETS = [
  { label: "M01 · Sau Clo 2h", mai: 0, dpd: "18.50" },
  { label: "M02 · Sau 10 ngày", mai: 95.8, dpd: "< 0.05" },
  { label: "M03 · Nước cấp ao A", mai: 97.1, dpd: "< 0.05" },
  { label: "M04 · Đáy ao B (Bất đồng)", mai: 64.2, dpd: "< 0.05" },
];

const LEVEL_STYLES = {
  green: "border-l-emerald-700 bg-emerald-50/50 text-emerald-950",
  yellow: "border-l-amber-600 bg-amber-50/60 text-amber-950",
  orange: "border-l-orange-600 bg-orange-50/60 text-orange-950",
  red: "border-l-rose-700 bg-rose-50/60 text-rose-950",
} as const;

export function AlertSimulator() {
  const [mai, setMai] = useState<number>(64.2);
  const [dpdInput, setDpdInput] = useState<string>("< 0.05");

  const prediction = useMemo(() => predictChlorineFromMai(mai), [mai]);
  const assessment = useMemo(
    () => evaluateAlertReference(mai, dpdInput),
    [mai, dpdInput]
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-teal-800">
            Mô hình tham chiếu DE MO 02
          </p>
          <h2 className="mt-1.5 text-xl font-bold tracking-tight text-stone-950">
            Đường chuẩn MAI – Clo DPD &amp; Hệ thống 4 Mức Cảnh báo
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            Thử nghiệm công thức dự đoán khoảng nồng độ Clo từ chỉ số MAI (%) và cơ chế phát
            hiện <strong>Cảnh báo Bất đồng (Disagreement Warning)</strong> tương tự Màn hình 9
            trên Desktop App.
          </p>
        </div>
        <div className="border border-stone-200 bg-white px-3.5 py-2 font-mono text-xs tabular-nums text-stone-700">
          <div>
            MAI = {DEMO02_CALIBRATION_MODEL.slope}·Clo + {DEMO02_CALIBRATION_MODEL.intercept}
          </div>
          <div className="text-stone-500">
            R² = {DEMO02_CALIBRATION_MODEL.rSquared} · RMSE = {DEMO02_CALIBRATION_MODEL.rmse}%
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-xs text-stone-500">Mẫu thực địa DE MO 02:</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setMai(p.mai);
              setDpdInput(p.dpd);
            }}
            className="rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-950"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 rounded-lg border border-stone-200 bg-white p-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sim-mai" className="font-semibold text-stone-900">
                Chỉ số hoạt động tổng hợp MAI (%)
              </label>
              <span className="font-mono text-sm font-semibold tabular-nums text-teal-800">
                {mai.toFixed(1)}%
              </span>
            </div>
            <input
              id="sim-mai"
              type="range"
              min={0}
              max={110}
              step={0.1}
              value={mai}
              onChange={(e) => setMai(Number(e.target.value))}
              className="mt-2.5 w-full accent-teal-800"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-stone-400">
              <span>0% (M4)</span>
              <span>20%</span>
              <span>60%</span>
              <span>85% (M1)</span>
              <span>110%</span>
            </div>
          </div>

          <div>
            <label htmlFor="sim-dpd" className="block text-xs font-semibold text-stone-900">
              Nồng độ Clo tự do đo bằng DPD (mg/L) — tùy chọn
            </label>
            <input
              id="sim-dpd"
              type="text"
              value={dpdInput}
              onChange={(e) => setDpdInput(e.target.value)}
              placeholder="Ví dụ: < 0.05 hoặc 0.44 hoặc để trống"
              className="mt-1.5 w-full rounded-md border border-stone-300 bg-[#FAFAF9] px-3 py-2 font-mono text-xs text-stone-900 focus:border-teal-800 focus:bg-white focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] text-stone-500">
              Hỗ trợ dữ liệu kiểm duyệt dạng <code className="font-mono">&lt; 0.05</code> (không
              quy đổi về 0) và quy tắc biên 2,00 mg/L thuộc Mức 3.
            </p>
          </div>

          <div
            className={`border-l-2 py-3.5 pl-4 pr-3 ${LEVEL_STYLES[assessment.colorCode]}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                {assessment.combinedLevel === 1 ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <ShieldAlert className="h-4 w-4" />
                )}
                <span>
                  Mức {assessment.combinedLevel} — {assessment.levelName}
                </span>
              </div>
              <span className="font-mono text-[11px]">
                Sinh học: M{assessment.bioindicatorLevel} · Hóa học:{" "}
                {assessment.chemicalLevel ? `M${assessment.chemicalLevel}` : "—"}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed opacity-90">
              {assessment.recommendation}
            </p>
          </div>

          {assessment.isDisagreement && assessment.disagreementWarning && (
            <div className="flex items-start gap-2.5 border-l-2 border-amber-600 bg-amber-50/70 py-3 pl-4 pr-3 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">Phát hiện Bất đồng Sinh học – Hóa học</p>
                <p className="mt-1 leading-relaxed">{assessment.disagreementWarning}</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-5 lg:col-span-6 lg:border-l lg:border-stone-200 lg:pl-8">
          <div>
            <p className="text-xs font-semibold text-stone-900">
              Đường hồi quy tham chiếu MAI – Clo DPD
            </p>
            <div className="mt-3">
              <CalibrationScatterChart
                model={DEMO02_CALIBRATION_MODEL}
                currentMai={mai}
                predictedCl={prediction.predictedChlorineMgL}
              />
            </div>
          </div>

          <dl className="grid grid-cols-2 divide-x divide-stone-200 border border-stone-200 bg-[#FAFAF9]">
            <div className="p-3.5">
              <dt className="text-[11px] text-stone-500">Clo dự đoán từ MAI</dt>
              <dd className="mt-1 font-mono text-base font-semibold tabular-nums text-stone-950">
                {prediction.predictedChlorineMgL.toFixed(3)} mg/L
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="text-[11px] text-stone-500">Khoảng bất định 95% CI</dt>
              <dd className="mt-1 font-mono text-xs font-medium tabular-nums text-stone-800">
                [{prediction.ciLowerMgL.toFixed(3)} – {prediction.ciUpperMgL.toFixed(3)}] mg/L
              </dd>
            </div>
          </dl>

          {prediction.isExtrapolated && prediction.warningMessage && (
            <div className="flex items-start gap-2 border-l-2 border-orange-500 bg-orange-50/50 py-2.5 pl-3.5 pr-3 text-xs text-orange-950">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
              <span>{prediction.warningMessage}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
