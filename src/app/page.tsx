import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import {
  FAQ_ITEMS,
  FIELD_SURVEY_REFERENCE,
  SOFTWARE_FEATURES,
} from "@/data/projectData";

const LEVEL_DOT: Record<1 | 2 | 3 | 4, string> = {
  1: "bg-emerald-600",
  2: "bg-amber-500",
  3: "bg-orange-600",
  4: "bg-rose-600",
};

export default function HomePage() {
  return (
    <div>
      {/* HERO SECTION — Minimal, Editorial, Scientific Authority */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8">
        <div className="reveal-subtle max-w-4xl">
          <p className="text-xs font-medium text-stone-500">
            Nghiên cứu KHKT · Trường THPT Nguyễn Huệ, TP. Huế · Chuẩn hóa theo DE MO 02
          </p>

          <p className="mt-5 text-base font-semibold tracking-tight text-teal-800 sm:text-lg">
            Artemia Bio-Indicator
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-stone-950 sm:text-5xl sm:leading-[1.12]">
            Thị giác máy tính &amp; Chỉ thị sinh học sàng lọc độc tính nước thủy sản
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-stone-600">
            Phần mềm phân tích tự động chuyển động của ấu trùng{" "}
            <em className="text-stone-800">Artemia franciscana</em> từ video buồng quan sát
            chuẩn hóa, trích xuất vận tốc bơi, tỷ lệ bất động (IR), chỉ số hoạt động tổng hợp
            (MAI) và đối chiếu đường chuẩn Clo tự do (DPD) thành 4 mức cảnh báo trực quan.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/dung-thu"
              className="group inline-flex items-center gap-2 rounded-md bg-stone-900 px-5 py-2.5 text-sm font-medium text-stone-50 transition-colors hover:bg-stone-800"
            >
              Trải nghiệm trực tuyến ngay
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/tai-ve"
              className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-900 transition-colors hover:border-stone-400 hover:bg-stone-100/70"
            >
              <Download className="h-4 w-4 text-stone-600" />
              Tải Desktop App (Bản đầy đủ)
            </Link>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-stone-200 pt-5 text-xs text-stone-500 sm:flex-row sm:items-center sm:gap-8">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-700" />
              Web xử lý video cục bộ trên trình duyệt, không tải video lên server
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-stone-400" />
              Desktop App PySide6: 12 màn hình khoa học đầy đủ
            </span>
          </div>
        </div>
      </section>

      {/* TECHNICAL SHOWCASE BAND — Authentic Optical Schematic & DE MO 02 Reference Anchors */}
      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid divide-y divide-stone-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Precision Scientific Schematic */}
            <div className="py-10 lg:col-span-7 lg:pr-10">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-stone-900">
                  Sơ đồ nguyên lý trích xuất chỉ số vận động
                </p>
                <span className="font-mono text-[11px] text-stone-400">
                  k_calib · MOG2 · Kalman 2D
                </span>
              </div>

              <div className="mt-6 overflow-x-auto">
                <svg
                  viewBox="0 0 600 185"
                  className="h-auto w-full min-w-[460px]"
                  role="img"
                  aria-label="Sơ đồ kỹ thuật từ buồng quan sát mica đến trích xuất quỹ đạo và 4 mức cảnh báo"
                >
                  {/* Step 1: Optical Chamber */}
                  <rect
                    x="4"
                    y="16"
                    width="126"
                    height="116"
                    rx="4"
                    fill="#FAFAF9"
                    stroke="#D6D3D1"
                    strokeWidth="1"
                  />
                  <line x1="67" y1="30" x2="67" y2="54" stroke="#78716C" strokeWidth="1" strokeDasharray="2 2" />
                  <rect x="52" y="24" width="30" height="10" rx="2" fill="#111827" />
                  <ellipse cx="67" cy="96" rx="36" ry="12" fill="none" stroke="#0F766E" strokeWidth="1.2" />
                  <circle cx="56" cy="95" r="2.2" fill="#111827" />
                  <circle cx="71" cy="98" r="2.2" fill="#111827" />
                  <circle cx="80" cy="93" r="2.2" fill="#0F766E" />
                  <line x1="26" y1="118" x2="108" y2="118" stroke="#A8A29E" strokeWidth="2" />
                  <text x="67" y="152" textAnchor="middle" className="fill-stone-900 text-[11px] font-semibold">
                    1. Buồng mica 90°
                  </text>
                  <text x="67" y="167" textAnchor="middle" className="fill-stone-500 font-mono text-[9.5px]">
                    20×20×25 cm · 30‰
                  </text>

                  {/* Connector 1 -> 2 */}
                  <line x1="136" y1="74" x2="158" y2="74" stroke="#A8A29E" strokeWidth="1" />
                  <polyline points="154,70 159,74 154,78" fill="none" stroke="#A8A29E" strokeWidth="1" />

                  {/* Step 2: MOT Trajectory Field */}
                  <rect
                    x="164"
                    y="16"
                    width="148"
                    height="116"
                    rx="4"
                    fill="#111827"
                  />
                  {/* Trajectory 1 (Active) */}
                  <path
                    d="M 184 96 C 204 82, 222 52, 256 46 C 272 44, 282 54, 290 62"
                    fill="none"
                    stroke="#2DD4BF"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="283"
                    y="55"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="#2DD4BF"
                    strokeWidth="1.2"
                  />
                  <text x="272" y="48" className="fill-teal-300 font-mono text-[8.5px]">
                    ID#1
                  </text>

                  {/* Trajectory 2 (Immobilized) */}
                  <circle cx="212" cy="102" r="2" fill="#FBBF24" />
                  <rect
                    x="205"
                    y="95"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="#FBBF24"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                  />
                  <text x="224" y="106" className="fill-amber-300 font-mono text-[8.5px]">
                    ID#2 &lt;0.5mm/s
                  </text>

                  <text x="238" y="152" textAnchor="middle" className="fill-stone-900 text-[11px] font-semibold">
                    2. Theo dõi MOT
                  </text>
                  <text x="238" y="167" textAnchor="middle" className="fill-stone-500 font-mono text-[9.5px]">
                    Kalman 2D + Hungary
                  </text>

                  {/* Connector 2 -> 3 */}
                  <line x1="318" y1="74" x2="340" y2="74" stroke="#A8A29E" strokeWidth="1" />
                  <polyline points="336,70 341,74 336,78" fill="none" stroke="#A8A29E" strokeWidth="1" />

                  {/* Step 3: Quantitative Indices */}
                  <rect
                    x="346"
                    y="16"
                    width="118"
                    height="116"
                    rx="4"
                    fill="#FAFAF9"
                    stroke="#D6D3D1"
                    strokeWidth="1"
                  />
                  <text x="358" y="42" className="fill-stone-500 font-mono text-[9px]">
                    v_i(t) mm/s
                  </text>
                  <line x1="358" y1="50" x2="452" y2="50" stroke="#E7E5E4" strokeWidth="1" />
                  <text x="358" y="70" className="fill-stone-900 font-mono text-[10px] font-semibold">
                    IR = N_imm / N
                  </text>
                  <text x="358" y="92" className="fill-teal-800 font-mono text-[10px] font-semibold">
                    MAI = (1-IR)·V/Vc
                  </text>
                  <text x="358" y="114" className="fill-stone-500 font-mono text-[9px]">
                    EC50 · LC50 (Probit)
                  </text>
                  <text x="405" y="152" textAnchor="middle" className="fill-stone-900 text-[11px] font-semibold">
                    3. Chỉ số sinh học
                  </text>
                  <text x="405" y="167" textAnchor="middle" className="fill-stone-500 font-mono text-[9.5px]">
                    IR (%) · MAI (%)
                  </text>

                  {/* Connector 3 -> 4 */}
                  <line x1="470" y1="74" x2="492" y2="74" stroke="#A8A29E" strokeWidth="1" />
                  <polyline points="488,70 493,74 488,78" fill="none" stroke="#A8A29E" strokeWidth="1" />

                  {/* Step 4: 4-Level Alert */}
                  <rect
                    x="498"
                    y="16"
                    width="98"
                    height="116"
                    rx="4"
                    fill="#FAFAF9"
                    stroke="#D6D3D1"
                    strokeWidth="1"
                  />
                  <circle cx="514" cy="40" r="3.5" fill="#15803D" />
                  <text x="524" y="43" className="fill-stone-700 font-mono text-[9px]">M1 ≥85%</text>
                  <circle cx="514" cy="64" r="3.5" fill="#D97706" />
                  <text x="524" y="67" className="fill-stone-700 font-mono text-[9px]">M2 60–85%</text>
                  <circle cx="514" cy="88" r="3.5" fill="#EA580C" />
                  <text x="524" y="91" className="fill-stone-700 font-mono text-[9px]">M3 20–60%</text>
                  <circle cx="514" cy="112" r="3.5" fill="#DC2626" />
                  <text x="524" y="115" className="fill-stone-700 font-mono text-[9px]">M4 &lt;20%</text>
                  <text x="547" y="152" textAnchor="middle" className="fill-stone-900 text-[11px] font-semibold">
                    4. Cảnh báo DPD
                  </text>
                  <text x="547" y="167" textAnchor="middle" className="fill-stone-500 font-mono text-[9.5px]">
                    4 mức + Bất đồng
                  </text>
                </svg>
              </div>
            </div>

            {/* Right: Published DE MO 02 Quantitative Anchors */}
            <div className="flex flex-col justify-between py-10 lg:col-span-5 lg:pl-10">
              <div>
                <p className="text-xs font-semibold text-stone-900">
                  Kết quả kiểm chứng công bố (DE MO 02)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-500">
                  Đo trên phiên bản Desktop với tập kiểm thử độc lập 60 video (18.000 khung
                  hình). Không đại diện cho độ chính xác của bản dùng thử trình duyệt.
                </p>
              </div>

              <dl className="mt-6 grid grid-cols-2 divide-x divide-y divide-stone-200 border border-stone-200">
                <div className="p-4">
                  <dt className="text-[11px] text-stone-500">F1-score phân loại</dt>
                  <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-stone-950">
                    96,4%
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[11px] text-stone-500">Sai số đếm MAE</dt>
                  <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-stone-950">
                    1,12
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[11px] text-stone-500">Ngưỡng EC50 (6 giờ)</dt>
                  <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-teal-800">
                    0,48 mg/L
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[11px] text-stone-500">Ngưỡng LC50 (6 giờ)</dt>
                  <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-stone-950">
                    0,76 mg/L
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM & APPROACH — Editorial Asymmetric Ledger */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold text-teal-800">Bài toán thực tiễn</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-950">
              Vấn đề phần mềm giải quyết
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Tại vùng đầm phá Tam Giang – Cầu Hai và ven biển TP. Huế, nguồn nước nuôi trồng
              thủy sản chịu tác động đồng thời từ dư lượng hóa chất khử trùng và độc tính hỗn
              hợp.
            </p>
          </div>

          <div className="divide-y divide-stone-200 border-t border-stone-200 lg:col-span-8">
            {[
              {
                index: "01",
                title: "Sai số chủ quan từ quan sát thủ công",
                body: "Đếm 30 cá thể Artemia/đĩa qua kính lúp dễ gây mỏi mắt, khó lưu giữ bằng chứng khoa học và bỏ qua giai đoạn suy giảm vận động sớm trước khi sinh vật tử vong.",
              },
              {
                index: "02",
                title: "Khoảng mù của phép đo hóa học đơn chỉ tiêu",
                body: "Test hóa học như DPD định lượng chính xác từng chỉ tiêu riêng lẻ (Clo tự do), nhưng khó phản ánh độc tính cộng gộp hoặc các tác nhân tích tụ ngoài danh mục như NH₃, H₂S hay ô nhiễm hữu cơ.",
              },
              {
                index: "03",
                title: "Hướng tiếp cận kết hợp Sinh học & Thị giác máy tính",
                body: "Chuẩn hóa điều kiện ghi hình trong buồng mica đen mờ, trích xuất tự động vận tốc tức thời, tỷ lệ bất động (IR), chỉ số MAI và đối chiếu song song với DPD nhằm tạo hệ thống sàng lọc cảnh báo sớm khách quan.",
              },
            ].map((row) => (
              <div key={row.index} className="grid gap-3 py-6 sm:grid-cols-12">
                <span className="font-mono text-xs text-stone-400 sm:col-span-1">
                  {row.index}
                </span>
                <div className="sm:col-span-11">
                  <h3 className="text-base font-semibold text-stone-950">{row.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{row.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WORKFLOW OVERVIEW — Horizontal Architectural Strip */}
      <section className="border-y border-stone-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-teal-800">Quy trình đầu cuối</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-950">
                Từ mẫu nước ao nuôi đến đánh giá sàng lọc
              </h2>
            </div>
            <Link
              href="/quy-trinh"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 transition-colors hover:decoration-stone-900"
            >
              Xem chi tiết quy trình 8 bước
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: "01",
                title: "Chuẩn bị & Video QC",
                desc: "Hiệu chỉnh độ mặn 30‰, ghi hình trong buồng mica góc 90°, kiểm tra chất lượng đầu vào.",
              },
              {
                num: "02",
                title: "Phát hiện & Theo dõi",
                desc: "Tách nền loại bọt khí/cặn, liên kết quỹ đạo từng cá thể xuyên suốt chuỗi khung hình.",
              },
              {
                num: "03",
                title: "Định lượng & Phân loại",
                desc: "Tính vận tốc mm/s, tách rõ Active / Immobilized / Uncertain; Dead chỉ xác nhận sau 30p hồi phục.",
              },
              {
                num: "04",
                title: "Thống kê & Cảnh báo",
                desc: "Tính IR, MAI, ANOVA/Probit (Desktop), phân loại 4 mức cảnh báo và xuất hồ sơ CSV/PDF.",
              },
            ].map((item) => (
              <div key={item.num} className="border-t-2 border-stone-900 pt-4">
                <span className="font-mono text-xs text-stone-400">{item.num}</span>
                <h3 className="mt-2 text-sm font-semibold text-stone-950">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CORE CAPABILITIES — Clean 2-Column Specification Matrix */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-teal-800">Năng lực phần mềm thực tế</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-950">
              8 chức năng cốt lõi đã kiểm chứng trên mã nguồn Desktop
            </h2>
          </div>
          <Link
            href="/chuc-nang"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 transition-colors hover:decoration-stone-900"
          >
            Đối chiếu chi tiết Web vs Desktop
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid border-t border-stone-200 md:grid-cols-2">
          {SOFTWARE_FEATURES.map((feat, idx) => (
            <div
              key={feat.id}
              className={`border-b border-stone-200 py-6 ${
                idx % 2 === 0 ? "md:pr-8 md:border-r" : "md:pl-8"
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-sm font-semibold text-stone-950">{feat.name}</h3>
                <span className="shrink-0 font-mono text-[11px] text-stone-400">
                  {feat.code}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-stone-600">
                {feat.description}
              </p>
              <p className="mt-3 font-mono text-[11px] text-stone-400">
                {feat.desktopModule}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FIELD SURVEY REFERENCE TABLE (M01 - M04) */}
      <section className="border-y border-stone-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-teal-800">
              Đối chiếu thực địa · Bảng 4.3 (DE MO 02)
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-950">
              Khảo sát mẫu nước ao nuôi tại thành phố Huế
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Tất cả mẫu nước đều được hiệu chỉnh độ mặn nền về 30‰ trước khi thả ấu trùng.
              Mẫu <strong>M04</strong> minh họa giá trị cảnh báo sớm của sinh vật chỉ thị khi
              Clo DPD âm tính nhưng MAI suy giảm.
            </p>
          </div>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-stone-200 text-stone-500">
                  <th className="py-3 pr-4 font-medium">Mã mẫu</th>
                  <th className="px-4 py-3 font-medium">Địa điểm &amp; Thời điểm</th>
                  <th className="px-4 py-3 font-medium">Clo tự do DPD</th>
                  <th className="px-4 py-3 font-medium">Bất động 30p</th>
                  <th className="px-4 py-3 font-medium">MAI (%)</th>
                  <th className="py-3 pl-4 font-medium">Nhận định sàng lọc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/80">
                {FIELD_SURVEY_REFERENCE.map((m) => (
                  <tr key={m.code} className="hover:bg-stone-50/70">
                    <td className="py-3.5 pr-4 font-mono font-semibold text-stone-950">
                      {m.code}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-stone-800">{m.location}</td>
                    <td className="px-4 py-3.5 font-mono tabular-nums text-stone-700">
                      {m.dpd}
                    </td>
                    <td className="px-4 py-3.5 font-mono tabular-nums text-stone-700">
                      {m.ir30m}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold tabular-nums text-stone-950">
                      {m.mai}
                    </td>
                    <td className="py-3.5 pl-4 text-stone-700">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${LEVEL_DOT[m.level]}`}
                        />
                        <span>{m.note}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ & RESEARCH CONTACT — Editorial 2-Column */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-teal-800">Giải đáp</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-950">
              Câu hỏi thường gặp
            </h2>

            <div className="mt-6 divide-y divide-stone-200 border-y border-stone-200">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-stone-950">
                    <span>{item.q}</span>
                    <span className="font-mono text-sm text-stone-400 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 pr-6 text-sm leading-relaxed text-stone-600">{item.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="border-t-2 border-stone-900 pt-6">
              <p className="text-xs font-semibold text-teal-800">Thông tin liên hệ</p>
              <h3 className="mt-2 text-lg font-bold text-stone-950">
                Nhóm Nghiên cứu Khoa học Kỹ thuật
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Trường Trung học phổ thông Nguyễn Huệ, Thành phố Huế · Lĩnh vực Sinh học ứng
                dụng (Applied Biology).
              </p>

              <dl className="mt-6 divide-y divide-stone-200 border-y border-stone-200 text-xs">
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-stone-500">Sản phẩm chính</dt>
                  <dd className="font-medium text-stone-900">Desktop App (PySide6 / OpenCV)</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-stone-500">Nền tảng bổ trợ</dt>
                  <dd className="font-medium text-stone-900">WebApp Giới thiệu &amp; Dùng thử</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-stone-500">Quy chuẩn tài liệu</dt>
                  <dd className="font-medium text-stone-900">Thông tư 84/2026/TT-BGDĐT</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/dung-thu"
                  className="inline-flex items-center gap-1.5 rounded-md bg-stone-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-stone-800"
                >
                  Dùng thử trực tuyến
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/tai-ve"
                  className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-900 transition-colors hover:bg-stone-100"
                >
                  Hướng dẫn &amp; Tải Desktop
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
