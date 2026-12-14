import type { Metadata } from "next";
import { AlertSimulator } from "@/components/AlertSimulator";
import { TrialSandbox } from "@/components/TrialSandbox";

export const metadata: Metadata = {
  title: "Trải nghiệm trực tuyến",
  description:
    "Khu vực dùng thử trực tuyến Artemia Bio-Indicator trên trình duyệt: kiểm tra Video QC cơ bản, phát hiện & theo dõi trên video mẫu hoặc video ngắn cục bộ (không tải video lên máy chủ).",
};

export default function TrialPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl border-b border-stone-200 pb-8">
        <p className="text-xs font-semibold text-teal-800">
          Browser CV Workbench · Không cần cài đặt
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-stone-950 sm:text-4xl">
          Khu vực Trải nghiệm Trực tuyến
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          Kiểm tra chất lượng video cơ bản, phát hiện đối tượng và theo dõi quỹ đạo trực tiếp
          trên trình duyệt bằng 4 video mô phỏng tổng hợp hoặc video ngắn từ máy bạn. Video
          không rời khỏi trình duyệt — hệ thống chỉ trích xuất và lưu dữ liệu số khi bạn yêu cầu.
        </p>
      </header>

      <div className="mt-8">
        <TrialSandbox />
      </div>

      <section className="mt-14 border-t border-stone-200 pt-12">
        <AlertSimulator />
      </section>
    </div>
  );
}
