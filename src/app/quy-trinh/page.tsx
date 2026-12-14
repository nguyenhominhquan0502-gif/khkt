import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WORKFLOW_STEPS } from "@/data/projectData";

export const metadata: Metadata = {
  title: "Công nghệ & Quy trình hoạt động",
  description:
    "Quy trình 8 bước từ chuẩn bị video đến đánh giá và xuất kết quả, phân tách rõ quy trình khoa học sinh học với cách triển khai kỹ thuật phần mềm.",
};

export default function WorkflowPage() {
  const supportColor = {
    "Đầy đủ (tham khảo)": "text-emerald-800",
    "Cơ bản trên trình duyệt": "text-teal-800",
    "Chỉ có trên Desktop": "text-stone-500",
  } as const;

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <header className="max-w-3xl border-b border-stone-200 pb-10">
        <p className="text-xs font-semibold text-teal-800">
          Công nghệ &amp; Pipeline 8 bước
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-stone-950 sm:text-4xl">
          Quy trình Hoạt động từ Đầu vào đến Đầu ra
        </h1>
        <p className="mt-4 text-base leading-relaxed text-stone-600">
          Mỗi bước trong Artemia Bio-Indicator phân tách rành mạch hai lớp:{" "}
          <strong>Quy trình khoa học</strong> (chuẩn sinh học – thí nghiệm theo DE MO 02) và{" "}
          <strong>Triển khai kỹ thuật</strong> (cách phần mềm thị giác máy tính xử lý thực tế).
        </p>
      </header>

      <div className="divide-y divide-stone-200">
        {WORKFLOW_STEPS.map((item) => (
          <section key={item.step} className="grid gap-6 py-9 lg:grid-cols-12">
            {/* Cột trái: Bước & phạm vi Web */}
            <div className="lg:col-span-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-sm font-semibold text-stone-950">
                  0{item.step}
                </span>
                <h2 className="text-base font-bold text-stone-950">{item.title}</h2>
              </div>
              <p className="mt-1 pl-7 text-xs text-stone-500">{item.subtitle}</p>
              <p className={`mt-3 pl-7 font-mono text-[11px] font-medium ${supportColor[item.webSupport]}`}>
                Web: {item.webSupport}
              </p>
            </div>

            {/* Cột phải: Song song Khoa học vs Kỹ thuật */}
            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8 lg:divide-x lg:divide-stone-200">
              <div className="lg:pr-6">
                <p className="text-xs font-semibold text-stone-900">
                  Quy trình khoa học (Scientific Protocol)
                </p>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">
                  {item.scientificProtocol}
                </p>
              </div>
              <div className="border-t border-stone-200 pt-4 sm:border-t-0 sm:pt-0 lg:pl-6">
                <p className="text-xs font-semibold text-teal-800">
                  Triển khai kỹ thuật (Technical Implementation)
                </p>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">
                  {item.technicalImplementation}
                </p>
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3 border-t border-stone-300 pt-8">
        <Link
          href="/dung-thu"
          className="inline-flex items-center gap-2 rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-800"
        >
          Chạy thử các bước trên trình duyệt
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/tai-ve"
          className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-900 transition-colors hover:bg-stone-100"
        >
          Tải bản Desktop cho quy trình 8 bước đầy đủ
        </Link>
      </div>
    </div>
  );
}
