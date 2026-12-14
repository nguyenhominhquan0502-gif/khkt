import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Tổng quan phần mềm",
  description:
    "Mục đích nghiên cứu, vai trò của ấu trùng Artemia franciscana trong đánh giá độc tính nước, đối tượng sử dụng và lợi ích so với quan sát thủ công.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <header className="max-w-3xl border-b border-stone-200 pb-10">
        <p className="text-xs font-semibold text-teal-800">Tổng quan khoa học · DE MO 02</p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-stone-950 sm:text-4xl">
          Giới thiệu Artemia Bio-Indicator
        </h1>
        <p className="mt-4 text-base leading-relaxed text-stone-600">
          <strong>Artemia Bio-Indicator</strong> là phần mềm thị giác máy tính và phân tích chỉ
          thị sinh học được phát triển bởi Nhóm Nghiên cứu Khoa học Kỹ thuật — Trường THPT
          Nguyễn Huệ, Thành phố Huế, nhằm tự động hóa việc định lượng đáp ứng vận động của ấu
          trùng <em>Artemia franciscana</em> phục vụ sàng lọc độc tính nước nuôi trồng thủy sản.
        </p>
      </header>

      {/* 01 & 02: Phần mềm là gì & Mục đích nghiên cứu */}
      <section className="grid gap-10 border-b border-stone-200 py-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <span className="font-mono text-xs text-stone-400">01</span>
          <h2 className="mt-1 text-lg font-bold text-stone-950">
            Phần mềm là gì &amp; Mục đích nghiên cứu
          </h2>
        </div>
        <div className="space-y-6 text-sm leading-relaxed text-stone-600 md:col-span-8">
          <p>
            Hệ thống gồm hai hợp phần gắn kết: <strong>buồng quan sát mica đen mờ</strong>{" "}
            (20 × 20 × 25 cm, đèn LED panel khuếch tán đáy 1.500–2.000 lux, giá đỡ camera thẳng
            góc 90°) và <strong>phần mềm Desktop Python/PySide6</strong> tích hợp OpenCV, NumPy,
            SciPy, Pandas, SQLite WAL và ReportLab. Website này là nền tảng giới thiệu và trải
            nghiệm trực tuyến độc lập, bổ trợ cho bản Desktop đầy đủ.
          </p>
          <ul className="space-y-2.5 border-l-2 border-stone-200 pl-4 text-stone-700">
            <li>
              Số hóa quỹ đạo chuyển động của ấu trùng Artemia để khắc phục tính chủ quan và sai
              số mỏi mắt của quan sát thủ công.
            </li>
            <li>
              Phát hiện sớm dấu hiệu suy giảm vận động (EC50) trước khi xảy ra tử vong không hồi
              phục (LC50), rút ngắn thời gian sàng lọc.
            </li>
            <li>
              Kết hợp dữ liệu sinh học (MAI) với phép đo hóa học Clo tự do (DPD) để phát hiện cả
              dư lượng Clo lẫn độc chất tổng hợp ngoài Clo tại các ao nuôi TP. Huế.
            </li>
          </ul>
        </div>
      </section>

      {/* 02: Vai trò của Artemia */}
      <section className="grid gap-10 border-b border-stone-200 py-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <span className="font-mono text-xs text-stone-400">02</span>
          <h2 className="mt-1 text-lg font-bold text-stone-950">
            Vai trò của <em>Artemia franciscana</em>
          </h2>
        </div>
        <div className="divide-y divide-stone-200 md:col-span-8">
          <div className="pb-5">
            <h3 className="text-sm font-semibold text-stone-950">Sinh vật chỉ thị đồng đều</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Ấu trùng giai đoạn Nauplius (Instar II–III, 24–36 giờ sau nở) được ấp từ trứng bào
              xác dòng Vĩnh Châu (tỷ lệ nở &gt; 85%) theo quy trình chuẩn hóa FAO (1996) và tham
              khảo tiêu chuẩn ISO/TS 20787:2017.
            </p>
          </div>
          <div className="py-5">
            <h3 className="text-sm font-semibold text-stone-950">
              Kiểm soát nghiêm ngặt yếu tố nhiễu
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Mọi mẫu nước (bao gồm nước ao nuôi thực tế) đều được hiệu chỉnh độ mặn về{" "}
              <span className="font-mono text-stone-900">30,0 ± 0,5‰</span> bằng muối tinh khiết
              không Iod hoặc nước cất khử clo, duy trì nhiệt độ{" "}
              <span className="font-mono text-stone-900">27,0 ± 1,0°C</span> và{" "}
              <span className="font-mono text-stone-900">pH 8,0 ± 0,2</span> nhằm loại trừ sốc
              áp suất thẩm thấu.
            </p>
          </div>
          <div className="pt-5">
            <h3 className="text-sm font-semibold text-stone-950">
              Nhạy với độc tính hỗn hợp ngoài Clo
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Ở pH 8,0, tác nhân oxy hóa HOCl xuyên qua lớp biểu bì mỏng của ấu trùng gây suy
              giảm vận động rõ rệt. Trên mẫu nước đáy ao M04 (DPD &lt; 0,05 mg/L), Artemia vẫn
              giảm MAI còn 64,2%, khẳng định giá trị cảnh báo tổng hợp của sinh vật chỉ thị.
            </p>
          </div>
        </div>
      </section>

      {/* 03: Đối tượng sử dụng */}
      <section className="grid gap-10 border-b border-stone-200 py-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <span className="font-mono text-xs text-stone-400">03</span>
          <h2 className="mt-1 text-lg font-bold text-stone-950">Đối tượng sử dụng</h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-3 md:col-span-8">
          {[
            {
              title: "Hộ nuôi & Cơ sở thủy sản",
              desc: "Sàng lọc nhanh nguồn nước cấp sau cải tạo ao bằng Chlorine hoặc kiểm tra nước ao trước khi thả giống.",
            },
            {
              title: "Phòng thí nghiệm & Kỹ thuật viên",
              desc: "Thiết lập thí nghiệm liều – đáp ứng (n = 3 đĩa lặp), chạy ANOVA, Tukey HSD, Probit EC50/LC50 và lưu hồ sơ CSV/PDF.",
            },
            {
              title: "Học sinh, Sinh viên & Nhóm KHKT",
              desc: "Công cụ trực quan hóa thị giác máy tính kết hợp sinh học ứng dụng, minh bạch toàn bộ công thức và kiểm chứng.",
            },
          ].map((u) => (
            <div key={u.title} className="border-t border-stone-300 pt-3">
              <h3 className="text-sm font-semibold text-stone-950">{u.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{u.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 04: So sánh lợi ích so với quan sát thủ công */}
      <section className="border-b border-stone-200 py-12">
        <div className="max-w-2xl">
          <span className="font-mono text-xs text-stone-400">04</span>
          <h2 className="mt-1 text-lg font-bold text-stone-950">
            Lợi ích so với phương pháp quan sát thủ công
          </h2>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-stone-200 text-stone-500">
                <th className="py-3 pr-4 font-medium">Tiêu chí</th>
                <th className="px-4 py-3 font-medium">Quan sát thủ công qua kính lúp</th>
                <th className="py-3 pl-4 font-medium">Artemia Bio-Indicator (Desktop App)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/80 text-stone-700">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-stone-950">
                  Tính khách quan &amp; tái lập
                </td>
                <td className="px-4 py-3.5">
                  Phụ thuộc kinh nghiệm, dễ mỏi mắt khi đếm 30 cá thể/đĩa
                </td>
                <td className="py-3.5 pl-4">
                  Định lượng tự động theo quy tắc nhất quán, lưu mã SHA-256 video
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-stone-950">
                  Định lượng vận tốc sớm
                </td>
                <td className="px-4 py-3.5">
                  Không đo được vận tốc tức thời (mm/s) hay quỹ đạo bơi
                </td>
                <td className="py-3.5 pl-4">
                  Đo vận tốc tức thời, dịch chuyển ròng, tỷ lệ bất động IR &amp; chỉ số MAI
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-stone-950">
                  Tách biệt Bất động &amp; Tử vong
                </td>
                <td className="px-4 py-3.5">
                  Dễ nhầm lẫn giữa bất động tạm thời và tử vong
                </td>
                <td className="py-3.5 pl-4">
                  Phân tách Active / Immobilized / Uncertain; Dead chỉ xác nhận sau 30p hồi phục
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-stone-950">
                  Lưu trữ &amp; Thống kê
                </td>
                <td className="px-4 py-3.5">
                  Ghi chép rời rạc, phải nhập tay sang phần mềm thống kê riêng
                </td>
                <td className="py-3.5 pl-4">
                  Tích hợp sẵn SQLite, ANOVA, Tukey HSD, Probit EC50/LC50 &amp; xuất CSV/PDF
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 05: Giới hạn khoa học bắt buộc */}
      <section className="py-12">
        <div className="border-l-2 border-amber-600 bg-amber-50/50 py-4 pl-5 pr-4">
          <h2 className="text-sm font-semibold text-stone-950">
            Giới hạn khoa học của hệ thống (Trích Mục 4.4 DE MO 02)
          </h2>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-stone-700">
            <li>
              <strong>Giới hạn ngoại suy loài:</strong> <em>Artemia franciscana</em> là giáp xác
              nước mặn chịu đựng biến động môi trường tương đối rộng; độ nhạy của Artemia không
              đồng nhất hoàn toàn với ấu trùng tôm sú, tôm thẻ chân trắng hay cá nước ngọt.
            </li>
            <li>
              <strong>Phạm vi ứng dụng:</strong> Hệ thống đóng vai trò công cụ sàng lọc cảnh báo
              sớm và hỗ trợ ra quyết định, không thay thế các phép phân tích thủy lý hóa bắt
              buộc theo quy chuẩn kỹ thuật quốc gia (QCVN 02-19:2014/BNNPTNT).
            </li>
            <li>
              <strong>Nghiệm thu thực địa:</strong> Theo Báo cáo Beta Readiness của dự án, thuật
              toán phần mềm đã hoàn tất kiểm chứng tự động trên bộ Synthetic Dataset và đối chiếu
              giải tích; triển khai thực địa cần hiệu chuẩn camera (
              <code className="font-mono">k_calib</code>) và đối chiếu nhãn thực tế.
            </li>
          </ul>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/chuc-nang"
            className="inline-flex items-center gap-2 rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-800"
          >
            Xem chi tiết 8 chức năng phần mềm
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dung-thu"
            className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-900 transition-colors hover:bg-stone-100"
          >
            Chuyển sang khu vực trải nghiệm
          </Link>
        </div>
      </section>
    </div>
  );
}
