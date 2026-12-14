import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SOFTWARE_FEATURES } from "@/data/projectData";

export const metadata: Metadata = {
  title: "Chức năng phần mềm",
  description:
    "Chi tiết 8 chức năng thực tế của Artemia Bio-Indicator: nguyên lý hoạt động, dữ liệu đầu vào/đầu ra, giới hạn trên Web và năng lực đầy đủ trên Desktop App.",
};

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <header className="max-w-3xl border-b border-stone-200 pb-10">
        <p className="text-xs font-semibold text-teal-800">
          Đặc tả đối chiếu từ mã nguồn Desktop App
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-stone-950 sm:text-4xl">
          8 Nhóm Chức năng Cốt lõi
        </h1>
        <p className="mt-4 text-base leading-relaxed text-stone-600">
          Mỗi chức năng dưới đây được xác minh trực tiếp từ các module Python trong Desktop App
          hiện tại, nêu rõ nguyên lý, dữ liệu vào/ra và ranh giới giữa bản{" "}
          <strong>Web dùng thử</strong> với <strong>Desktop đầy đủ</strong>.
        </p>
      </header>

      <div className="divide-y divide-stone-200">
        {SOFTWARE_FEATURES.map((feat) => (
          <article key={feat.id} className="py-10">
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Cột trái: Định danh chức năng */}
              <div className="lg:col-span-4">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-teal-800">
                    {feat.code}
                  </span>
                  <span className="h-px flex-1 bg-stone-200" />
                </div>
                <h2 className="mt-2.5 text-lg font-bold text-stone-950">{feat.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {feat.description}
                </p>
                <p className="mt-3 font-mono text-[11px] text-stone-400">
                  {feat.desktopModule}
                </p>
              </div>

              {/* Cột phải: Đặc tả kỹ thuật + ranh giới Web/Desktop */}
              <div className="space-y-5 lg:col-span-8">
                <div className="grid gap-5 border-t border-stone-200 pt-4 sm:grid-cols-3 lg:border-t-0 lg:pt-0">
                  <div>
                    <p className="text-xs font-semibold text-stone-900">Nguyên lý hoạt động</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                      {feat.principle}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-stone-900">Dữ liệu đầu vào</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                      {feat.inputs}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-stone-900">Kết quả đầu ra</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                      {feat.outputs}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 border-t border-stone-200/80 pt-4 sm:grid-cols-2">
                  <div className="border-l-2 border-amber-500/80 bg-stone-100/70 py-2.5 pl-3.5 pr-3">
                    <p className="text-[11px] font-semibold text-stone-900">
                      Giới hạn trên Web dùng thử
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {feat.webLimitation}
                    </p>
                  </div>
                  <div className="border-l-2 border-teal-700 bg-white py-2.5 pl-3.5 pr-3">
                    <p className="text-[11px] font-semibold text-stone-900">
                      Khả năng đầy đủ trên Desktop App
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {feat.desktopCapability}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-stone-300 pt-8">
        <div>
          <p className="text-sm font-semibold text-stone-950">
            Muốn kiểm chứng trực tiếp các bước cơ bản?
          </p>
          <p className="mt-1 text-xs text-stone-600">
            Trải nghiệm Video QC và theo dõi cơ bản ngay trên trình duyệt, hoặc cài đặt Desktop
            App để khai thác trọn bộ 12 màn hình khoa học.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/dung-thu"
            className="inline-flex items-center gap-2 rounded-md bg-stone-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-stone-800"
          >
            Trải nghiệm trực tuyến
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/tai-ve"
            className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-900 transition-colors hover:bg-stone-100"
          >
            Tải Desktop App
          </Link>
        </div>
      </div>
    </div>
  );
}
