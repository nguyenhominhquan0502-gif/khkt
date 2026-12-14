import type { Metadata } from "next";
import Link from "next/link";
import { Check, Download, ExternalLink, Minus } from "lucide-react";
import {
  DESKTOP_12_SCREENS,
  WEB_VS_DESKTOP_COMPARISON,
} from "@/data/projectData";
import { getDesktopReleaseConfig } from "@/lib/limits";

export const metadata: Metadata = {
  title: "Tải Desktop App",
  description:
    "Tải và cài đặt phiên bản đầy đủ Artemia Bio-Indicator Desktop App (Windows 10/11 64-bit, bộ cài đặt độc lập không cần Python) với 12 phân hệ khoa học.",
};

export default function DownloadPage() {
  const release = getDesktopReleaseConfig();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      {/* Header + Release Block */}
      <div className="grid gap-10 border-b border-stone-200 pb-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-teal-800">
            Sản phẩm chính · Desktop Application
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-stone-950 sm:text-4xl">
            Artemia Bio-Indicator Desktop App
          </h1>
          <p className="mt-4 text-base leading-relaxed text-stone-600">
            Desktop App (PySide6 + OpenCV + SciPy + SQLite WAL) là phiên bản đầy đủ dành cho
            phòng thí nghiệm và trại nuôi, vận hành ngoại tuyến ổn định trên video độ phân giải
            cao không giới hạn thời lượng và quản lý trọn bộ hồ sơ thí nghiệm theo DE MO 02.
          </p>

          <ul className="mt-6 grid gap-2.5 text-xs text-stone-700 sm:grid-cols-2">
            {[
              "12 màn hình khoa học độc lập tiếng Việt",
              "OpenCV MOG2 + Kalman Filter 2D + Hungary",
              "One-way ANOVA, Tukey HSD, Probit EC50/LC50",
              "Xuất 3 tệp CSV + PDF 12 hạng mục kèm SHA-256",
            ].map((benefit) => (
              <li key={benefit} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-lg border border-stone-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <span className="text-xs font-semibold text-stone-900">
                Gói phát hành Windows 64-bit
              </span>
              <span className="font-mono text-xs text-teal-800">{release.versionLabel}</span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-stone-600">
              Hoạt động hoàn toàn ngoại tuyến (offline), bảo vệ dữ liệu video và cơ sở dữ liệu
              SQLite cục bộ trên máy tính của bạn.
            </p>

            {release.downloadUrl ? (
              <a
                href={release.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-stone-900 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-stone-800"
              >
                <Download className="h-4 w-4" />
                Tải Desktop App ({release.versionLabel})
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <div className="mt-5 border-l-2 border-stone-900 bg-[#FAFAF9] py-3 pl-3.5 pr-3 text-xs leading-relaxed text-stone-700">
                <p className="font-semibold text-stone-950">
                  Chưa cấu hình liên kết tải gói phát hành chính thức
                </p>
                <p className="mt-1 text-stone-600">
                  Hệ thống không sử dụng link tải giả. Khi có URL phát hành, hãy cấu hình biến{" "}
                  <code className="font-mono text-stone-900">
                    NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL
                  </code>{" "}
                  để kích hoạt nút tải trực tiếp, hoặc cài đặt từ mã nguồn theo hướng dẫn bên
                  dưới.
                </p>
              </div>
            )}

            <p className="mt-4 font-mono text-[11px] text-stone-500">
              Windows 10/11 (64-bit) · Bộ cài độc lập (~114 MB, không cần Python) · 49/49 Tests PASS
            </p>
            <p className="mt-1.5 break-all font-mono text-[10px] text-stone-400">
              SHA-256: f501ce95564a0a4fbee0cae14addecf5077e7ad00b6cb30946692adea4b6eb75
            </p>
          </div>
        </div>
      </div>

      {/* Comparison Matrix */}
      <section className="border-b border-stone-200 py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-teal-800">Ranh giới sản phẩm</p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-stone-950">
            So sánh Web Dùng thử và Desktop Phiên bản Đầy đủ
          </h2>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse bg-white text-left text-xs">
            <thead>
              <tr className="border-y border-stone-200 text-stone-500">
                <th className="py-3 pl-3 pr-4 font-medium">Chức năng</th>
                <th className="px-4 py-3 font-medium">WebApp (Trình duyệt)</th>
                <th className="py-3 pl-4 pr-3 font-medium">Desktop App (Bản đầy đủ)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/80">
              {WEB_VS_DESKTOP_COMPARISON.map((row) => (
                <tr key={row.capability} className="hover:bg-stone-50/70">
                  <td className="py-3 pl-3 pr-4 font-semibold text-stone-950">
                    {row.capability}
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    <span className="inline-flex items-start gap-2">
                      {row.webStatus === "none" ? (
                        <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400" />
                      ) : (
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            row.webStatus === "full" ? "text-emerald-700" : "text-amber-600"
                          }`}
                        />
                      )}
                      <span>{row.web}</span>
                    </span>
                  </td>
                  <td className="py-3 pl-4 pr-3 font-medium text-stone-900">{row.desktop}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* System Requirements + Installation */}
      <section className="grid gap-10 border-b border-stone-200 py-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold text-teal-800">Môi trường vận hành</p>
          <h2 className="mt-1.5 text-lg font-bold text-stone-950">Yêu cầu hệ thống</h2>
          <p className="mt-1 text-xs text-stone-500">
            Áp dụng cho gói cài đặt độc lập ArtemiaBioIndicator_Setup.exe
          </p>

          <dl className="mt-6 divide-y divide-stone-200 border-y border-stone-200 text-xs">
            <div className="py-3">
              <dt className="font-semibold text-stone-950">Hệ điều hành</dt>
              <dd className="mt-1 text-stone-600">Windows 10 / Windows 11 (64-bit)</dd>
            </div>
            <div className="py-3">
              <dt className="font-semibold text-stone-950">Vi xử lý &amp; RAM</dt>
              <dd className="mt-1 text-stone-600">
                Intel Core i3 thế hệ 8+ hoặc AMD tương đương · RAM tối thiểu 4 GB (khuyến nghị 8
                GB+)
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-semibold text-stone-950">Ổ cứng &amp; Môi trường chạy</dt>
              <dd className="mt-1 text-stone-600">
                Trống tối thiểu 1 GB (sau cài đặt ~470 MB) · Đã đóng gói trọn bộ runtime, không
                cần cài đặt Python
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-semibold text-stone-950">Lưu trữ dữ liệu người dùng</dt>
              <dd className="mt-1 text-stone-600">
                CSDL SQLite, cấu hình và báo cáo được lưu riêng tại{" "}
                <code className="font-mono text-stone-800">
                  %LOCALAPPDATA%\ArtemiaBioIndicator\
                </code>{" "}
                và được bảo toàn khi nâng cấp hoặc gỡ cài đặt
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-teal-800">Bộ cài đặt Windows Installer</p>
          <h2 className="mt-1.5 text-lg font-bold text-stone-950">
            Hướng dẫn cài đặt &amp; khởi chạy trên máy tính
          </h2>

          <ol className="mt-5 space-y-5 text-xs text-stone-700">
            <li className="border-b border-stone-200 pb-4">
              <p className="font-semibold text-stone-950">
                1. Tải bộ cài đặt chính thức (Windows 64-bit)
              </p>
              <p className="mt-1.5 leading-relaxed text-stone-600">
                Nhấn nút <strong>Tải Desktop App ({release.versionLabel})</strong> ở phía trên để
                tải tệp{" "}
                <code className="font-mono text-stone-900">ArtemiaBioIndicator_Setup.exe</code>{" "}
                (~114 MB). Bạn có thể đối chiếu mã SHA-256 hiển thị trên thẻ tải về để xác minh
                toàn vẹn tệp.
              </p>
            </li>
            <li className="border-b border-stone-200 pb-4">
              <p className="font-semibold text-stone-950">
                2. Chạy trình hướng dẫn cài đặt
              </p>
              <p className="mt-1.5 leading-relaxed text-stone-600">
                Nhấp đúp tệp{" "}
                <code className="font-mono text-stone-900">ArtemiaBioIndicator_Setup.exe</code>,
                chọn thư mục cài đặt và tích tùy chọn tạo biểu tượng trên Desktop nếu muốn. Nếu
                Windows SmartScreen hiển thị cảnh báo ứng dụng mới, chọn{" "}
                <strong>More info → Run anyway</strong> để tiếp tục cài đặt.
              </p>
            </li>
            <li>
              <p className="font-semibold text-stone-950">
                3. Mở phần mềm &amp; bắt đầu phân tích ngoại tuyến
              </p>
              <p className="mt-1.5 leading-relaxed text-stone-600">
                Khởi chạy <strong>Artemia Bio-Indicator</strong> từ màn hình Desktop hoặc Start
                Menu. Phần mềm chạy hoàn toàn độc lập không cần kết nối Internet hay cài thêm thư
                viện bên ngoài; khi cần gỡ cài đặt, sử dụng trình gỡ chuẩn trong{" "}
                <strong>Settings → Apps</strong> mà không làm mất dữ liệu thí nghiệm đã lưu.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* 12 Screens Directory */}
      <section className="py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-teal-800">Kiến trúc giao diện Desktop</p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-stone-950">
            12 Màn hình Khoa học Độc lập trên Desktop App
          </h2>
        </div>

        <div className="mt-8 grid border-t border-stone-200 sm:grid-cols-2 lg:grid-cols-3">
          {DESKTOP_12_SCREENS.map((scr) => (
            <div
              key={scr.idx}
              className="border-b border-stone-200 py-5 sm:pr-6"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs text-stone-400">
                  {String(scr.idx).padStart(2, "0")}
                </span>
                <h3 className="text-sm font-semibold text-stone-950">{scr.name}</h3>
              </div>
              <p className="mt-1.5 pl-6 text-xs leading-relaxed text-stone-600">{scr.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link
            href="/dung-thu"
            className="inline-flex items-center gap-2 text-sm font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 transition-colors hover:decoration-stone-900"
          >
            Chưa cài Desktop? Chuyển sang khu vực trải nghiệm trực tuyến
          </Link>
        </div>
      </section>
    </div>
  );
}
