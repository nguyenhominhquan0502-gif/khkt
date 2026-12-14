import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-[#F5F5F4] text-stone-600">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Image
              src="/logo-full.png"
              alt="Artemia Bio-Indicator"
              width={360}
              height={75}
              unoptimized
              className="h-14 w-auto object-contain sm:h-16"
            />
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-stone-600">
              Nền tảng giới thiệu và trải nghiệm trực tuyến cho hệ thống chỉ thị sinh học{" "}
              <em>Artemia franciscana</em> kết hợp thị giác máy tính hỗ trợ sàng lọc độc tính
              nước nuôi trồng thủy sản tại thành phố Huế.
            </p>
            <p className="mt-4 border-l-2 border-teal-700/60 pl-3 text-xs leading-relaxed text-stone-600">
              Video dùng thử được xử lý cục bộ trên trình duyệt, không tải hay lưu tệp video lên
              máy chủ.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-stone-900">Điều hướng</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/gioi-thieu" className="hover:text-stone-950 transition-colors">
                  Tổng quan nghiên cứu
                </Link>
              </li>
              <li>
                <Link href="/quy-trinh" className="hover:text-stone-950 transition-colors">
                  Công nghệ &amp; Quy trình 8 bước
                </Link>
              </li>
              <li>
                <Link href="/chuc-nang" className="hover:text-stone-950 transition-colors">
                  8 chức năng (Web vs Desktop)
                </Link>
              </li>
              <li>
                <Link href="/dung-thu" className="hover:text-stone-950 transition-colors">
                  Trải nghiệm trực tuyến
                </Link>
              </li>
              <li>
                <Link href="/tai-ve" className="hover:text-stone-950 transition-colors">
                  Tải Desktop App
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-stone-900">
              Đơn vị thực hiện &amp; Phạm vi khoa học
            </p>
            <p className="mt-3 text-xs leading-relaxed text-stone-600">
              Nhóm Nghiên cứu Khoa học Kỹ thuật — Trường Trung học phổ thông Nguyễn Huệ, Thành
              phố Huế (chuẩn hóa theo Thông tư 84/2026/TT-BGDĐT, tài liệu DE MO 02).
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-stone-500">
              Hệ thống là công cụ sàng lọc cảnh báo sớm, không thay thế các phân tích thủy lý
              hóa bắt buộc theo QCVN 02-19:2014/BNNPTNT.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-stone-200 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center">
          <p>© 2026 Artemia Bio-Indicator · WebApp độc lập bổ trợ cho Desktop App.</p>
          <p className="font-mono text-[11px] text-stone-500">
            Desktop: Python / PySide6 / OpenCV · Web: Client-side CV
          </p>
        </div>
      </div>
    </footer>
  );
}
