# Artemia Bio-Indicator — Web Platform (`webapp/`)

Nền tảng Web độc lập (Next.js + TypeScript + Tailwind CSS + Supabase) dùng để giới thiệu khoa học, cung cấp khu vực dùng thử trực tuyến chạy hoàn toàn trên trình duyệt và hướng dẫn tải **Artemia Bio-Indicator Desktop App** (phiên bản đầy đủ).

> **Nguyên tắc bảo toàn & bảo mật:**
> - Toàn bộ mã nguồn Desktop App ở thư mục cha (`../`) được giữ nguyên tuyệt đối.
> - Video dùng thử xử lý **100% cục bộ trên trình duyệt**, tuyệt đối **không tải hay lưu tệp video lên máy chủ**.
> - Supabase PostgreSQL chỉ lưu **dữ liệu số / metadata trích xuất** khi người dùng chọn lưu (tự động hết hạn sau 30 ngày).

---

## 1. Cấu trúc thư mục

```text
webapp/
├── public/
│   └── samples/                 # 4 video mô phỏng tổng hợp (WebM) gắn nhãn Synthetic
├── supabase/
│   └── schema.sql               # Lược đồ PostgreSQL + RLS + chính sách xóa sau 30 ngày
├── src/
│   ├── app/
│   │   ├── page.tsx             # Trang chủ (Landing Page)
│   │   ├── gioi-thieu/          # Giới thiệu khoa học & bối cảnh nghiên cứu
│   │   ├── chuc-nang/           # Chi tiết 8 chức năng (Web vs Desktop)
│   │   ├── quy-trinh/           # Quy trình 8 bước (Khoa học vs Kỹ thuật)
│   │   ├── dung-thu/            # Khu vực dùng thử trực tuyến (Browser CV Sandbox)
│   │   ├── tai-ve/              # Trang tải Desktop App & hướng dẫn cài đặt
│   │   └── api/trial-sessions/  # API chỉ lưu dữ liệu trích xuất (không lưu video)
│   ├── components/              # Navbar, Footer, Charts, TrialSandbox, AlertSimulator
│   ├── data/projectData.ts      # Nội dung chuẩn đối chiếu 100% tài liệu dự án
│   └── lib/
│       ├── cv/                  # Engine xử lý QC & theo dõi cơ bản trên trình duyệt
│       ├── science/             # Công thức đường chuẩn & 4 mức cảnh báo tham chiếu DE MO 02
│       ├── limits.ts            # Thực thi giới hạn dùng thử (1 video, <=15s, <=15MB)
│       └── supabase.ts          # Kết nối Supabase an toàn (chỉ publishable/anon key)
├── .env.example                 # Mẫu biến môi trường (không chứa bí mật)
└── vercel.json                  # Cấu hình deploy Vercel
```

---

## 2. Chạy trên máy cục bộ (Local Development)

Yêu cầu: Node.js 20+ và npm.

```powershell
npm install
copy .env.example .env.local
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

Kiểm tra production build:

```powershell
npm run build
npm run start
```

---

## 3. Cấu hình Supabase (Chỉ lưu dữ liệu trích xuất, không lưu video)

1. Tạo một project mới trên [Supabase Dashboard](https://supabase.com/dashboard).
2. Mở **SQL Editor** và chạy toàn bộ nội dung tệp [`supabase/schema.sql`](./supabase/schema.sql):
   - Tạo bảng `public.sample_datasets` (dữ liệu mẫu tham chiếu, chỉ đọc).
   - Tạo bảng `public.trial_analysis_sessions` (chỉ lưu chỉ số số học & `summary_payload` ≤ 64 KB, không có cột video).
   - Bật **Row Level Security (RLS)** trên toàn bộ bảng (`TO anon, authenticated`, người dùng chỉ đọc/xóa phiên khớp header `x-trial-session-token`).
   - Đặt sẵn hàm `purge_expired_trial_sessions()` để dọn dẹp phiên hết hạn sau 30 ngày (có thể gắn lịch `pg_cron` hàng ngày).
3. Lấy **Project URL** và **Publishable Key** (hoặc Legacy Anon Key) trong **Project Settings → API**.
4. Điền vào `.env.local` (tuyệt đối **không** đặt `service_role` key vào biến `NEXT_PUBLIC_*`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
```

> Lưu ý: Không cần tạo Supabase Storage Bucket cho video vì hệ thống không lưu tệp video lên server.

---

## 4. Triển khai lên Vercel (Deployment)

1. Import repository này trên **Vercel Dashboard → Add New Project**.
2. **Framework Preset:** `Next.js` (tự động nhận diện từ `vercel.json`).
3. Cấu hình **Environment Variables** trên Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL` (nếu kết nối Supabase)
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (nếu kết nối Supabase)
   - `NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL` (URL tải gói phát hành Desktop App chính thức)
   - `NEXT_PUBLIC_DESKTOP_VERSION` (ví dụ `1.0.0 Beta`)
   - `NEXT_PUBLIC_SOURCE_REPO_URL` (tùy chọn)
4. Nhấn **Deploy** và kiểm tra tất cả các tuyến `/`, `/gioi-thieu`, `/chuc-nang`, `/quy-trinh`, `/dung-thu`, `/tai-ve`.
