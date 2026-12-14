"use client";

import type { VelocityTimeBucket } from "@/lib/cv/types";
import type { ReferenceCalibrationModel } from "@/lib/science/reference";

export function VelocityLineChart({ data }: { data: VelocityTimeBucket[] }) {
  if (!data.length) {
    return (
      <div className="flex h-44 items-center justify-center rounded-md border border-dashed border-stone-200 bg-stone-50 text-xs text-stone-500">
        Chưa có dữ liệu chuỗi thời gian vận tốc để hiển thị.
      </div>
    );
  }

  const width = 560;
  const height = 200;
  const padL = 46;
  const padR = 16;
  const padT = 16;
  const padB = 32;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxV = Math.max(0.6, ...data.map((d) => d.meanVelocityMmS)) * 1.15;

  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? padL + plotW / 2
        : padL + (i / (data.length - 1)) * plotW;
    const y = padT + plotH - (d.meanVelocityMmS / maxV) * plotH;
    return { x, y, ...d };
  });

  const pathD = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const yTicks = [0, maxV * 0.5, maxV];

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full min-w-[300px]"
        role="img"
        aria-label="Biểu đồ vận tốc trung bình theo thời gian"
      >
        {yTicks.map((tv, idx) => {
          const y = padT + plotH - (tv / maxV) * plotH;
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#E7E5E4"
                strokeDasharray="2 3"
              />
              <text
                x={padL - 8}
                y={y + 3.5}
                textAnchor="end"
                className="fill-stone-500 font-mono text-[10px]"
              >
                {tv.toFixed(2)}
              </text>
            </g>
          );
        })}

        <path d={areaD} fill="rgba(15, 118, 110, 0.08)" />
        <path
          d={pathD}
          fill="none"
          stroke="#0F766E"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((p, idx) => (
          <g key={idx}>
            <circle cx={p.x} cy={p.y} r="3" fill="#111827" stroke="#ffffff" strokeWidth="1.5" />
            {(idx === 0 ||
              idx === points.length - 1 ||
              idx % Math.max(1, Math.ceil(points.length / 5)) === 0) && (
              <text
                x={p.x}
                y={height - 10}
                textAnchor="middle"
                className="fill-stone-500 font-mono text-[10px]"
              >
                {p.label}
              </text>
            )}
          </g>
        ))}

        <text
          x={12}
          y={padT + plotH / 2}
          transform={`rotate(-90 12 ${padT + plotH / 2})`}
          textAnchor="middle"
          className="fill-stone-400 text-[10px]"
        >
          mm/s
        </text>
      </svg>
    </div>
  );
}

export function StateDistributionBars({
  active,
  immobilized,
  uncertain,
}: {
  active: number;
  immobilized: number;
  uncertain: number;
}) {
  const total = Math.max(1, active + immobilized + uncertain);
  const rows = [
    {
      label: "Active (Vận động)",
      count: active,
      pct: (active / total) * 100,
      barClass: "bg-emerald-700",
      dotClass: "bg-emerald-700",
    },
    {
      label: "Immobilized (Suy giảm / Bất động)",
      count: immobilized,
      pct: (immobilized / total) * 100,
      barClass: "bg-amber-600",
      dotClass: "bg-amber-600",
    },
    {
      label: "Uncertain (Nghi vấn — chưa xác nhận Dead)",
      count: uncertain,
      pct: (uncertain / total) * 100,
      barClass: "bg-rose-700",
      dotClass: "bg-rose-700",
    },
  ];

  return (
    <div className="space-y-3.5">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 font-medium text-stone-700">
              <span className={`h-2 w-2 rounded-xs ${r.dotClass}`} />
              {r.label}
            </span>
            <span className="font-mono tabular-nums text-stone-900">
              {r.count}{" "}
              <span className="text-stone-500">
                ({active + immobilized + uncertain > 0 ? r.pct.toFixed(1) : "0.0"}%)
              </span>
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-xs bg-stone-100">
            <div
              className={`h-full transition-all ${r.barClass}`}
              style={{
                width: `${active + immobilized + uncertain > 0 ? r.pct : 0}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CalibrationScatterChart({
  model,
  currentMai,
  predictedCl,
}: {
  model: ReferenceCalibrationModel;
  currentMai: number;
  predictedCl: number;
}) {
  const width = 500;
  const height = 215;
  const padL = 46;
  const padR = 18;
  const padT = 16;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxX = Math.max(2.2, predictedCl * 1.15);
  const maxY = 105;

  const toX = (v: number) => padL + (Math.min(maxX, Math.max(0, v)) / maxX) * plotW;
  const toY = (v: number) => padT + plotH - (Math.min(maxY, Math.max(0, v)) / maxY) * plotH;

  const lineY0 = Math.max(0, Math.min(100, model.intercept));
  const lineXEnd = Math.min(maxX, (0 - model.intercept) / model.slope);
  const lineYEnd = Math.max(0, model.slope * lineXEnd + model.intercept);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full"
      role="img"
      aria-label="Đường chuẩn hồi quy tham chiếu MAI và Clo DPD"
    >
      {[0, 20, 60, 85, 100].map((yVal) => {
        const y = toY(yVal);
        return (
          <g key={yVal}>
            <line
              x1={padL}
              y1={y}
              x2={width - padR}
              y2={y}
              stroke={yVal === 85 || yVal === 60 || yVal === 20 ? "#D6D3D1" : "#E7E5E4"}
              strokeDasharray="2 3"
            />
            <text x={padL - 8} y={y + 3} textAnchor="end" className="fill-stone-500 font-mono text-[10px]">
              {yVal}%
            </text>
          </g>
        );
      })}

      {[0, 0.5, 1.0, 1.5, 2.0].map((xVal) => (
        <text
          key={xVal}
          x={toX(xVal)}
          y={height - 10}
          textAnchor="middle"
          className="fill-stone-500 font-mono text-[10px]"
        >
          {xVal.toFixed(1)}
        </text>
      ))}

      <line
        x1={toX(0)}
        y1={toY(lineY0)}
        x2={toX(lineXEnd)}
        y2={toY(lineYEnd)}
        stroke="#0F766E"
        strokeWidth="2"
      />

      {model.dpdPoints.map((dpd, i) => (
        <circle
          key={i}
          cx={toX(dpd)}
          cy={toY(model.maiPoints[i])}
          r="4"
          fill="#111827"
          stroke="#ffffff"
          strokeWidth="1.5"
        />
      ))}

      <line
        x1={padL}
        y1={toY(currentMai)}
        x2={toX(predictedCl)}
        y2={toY(currentMai)}
        stroke="#C2410C"
        strokeDasharray="3 3"
        strokeWidth="1.2"
      />
      <line
        x1={toX(predictedCl)}
        y1={toY(currentMai)}
        x2={toX(predictedCl)}
        y2={padT + plotH}
        stroke="#C2410C"
        strokeDasharray="3 3"
        strokeWidth="1.2"
      />
      <circle
        cx={toX(predictedCl)}
        cy={toY(currentMai)}
        r="5.5"
        fill="#C2410C"
        stroke="#ffffff"
        strokeWidth="2"
      />

      <text x={width / 2} y={height - 1} textAnchor="middle" className="fill-stone-500 text-[10px]">
        Clo tự do DPD (mg/L)
      </text>
    </svg>
  );
}
