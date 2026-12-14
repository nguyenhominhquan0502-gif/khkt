-- ============================================================================
-- ARTEMIA BIO-INDICATOR WEB PLATFORM — SUPABASE POSTGRESQL SCHEMA
-- Nguyên tắc bắt buộc:
-- 1. KHÔNG lưu tệp video lên máy chủ hoặc Supabase Storage.
-- 2. Chỉ lưu dữ liệu số / metadata đã trích xuất trên trình duyệt.
-- 3. Tách riêng dữ liệu mẫu (sample_datasets) và phiên dùng thử người dùng (trial_analysis_sessions).
-- 4. Bật Row Level Security (RLS) trên toàn bộ bảng trong schema public.
-- 5. Chính sách tự động hết hạn dữ liệu dùng thử sau 30 ngày.
-- ============================================================================

-- 1. Bảng danh mục dữ liệu mẫu tham chiếu (tách khỏi dữ liệu người dùng)
create table if not exists public.sample_datasets (
  id bigint generated always as identity primary key,
  sample_code text not null unique,
  title text not null,
  category text not null check (category in ('synthetic_sample')),
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  fps numeric(6, 2) not null check (fps > 0),
  frame_count integer not null check (frame_count > 0),
  expected_summary text not null,
  description text not null,
  created_at timestamptz not null default now()
);

-- 2. Bảng lưu dữ liệu trích xuất từ phiên dùng thử Web (KHÔNG có cột video/blob)
create table if not exists public.trial_analysis_sessions (
  id uuid primary key default gen_random_uuid(),
  session_token text not null check (char_length(session_token) between 16 and 128),
  source_type text not null check (source_type in ('synthetic_sample', 'user_local_video')),
  sample_code text references public.sample_datasets(sample_code) on delete set null,
  video_width integer not null check (video_width > 0 and video_width <= 7680),
  video_height integer not null check (video_height > 0 and video_height <= 4320),
  duration_sec numeric(6, 2) not null check (duration_sec > 0 and duration_sec <= 15.00),
  sampled_frames integer not null check (sampled_frames > 0 and sampled_frames <= 300),
  analysis_fps numeric(6, 2) not null check (analysis_fps > 0 and analysis_fps <= 60.00),
  qc_score numeric(5, 2) not null check (qc_score >= 0 and qc_score <= 100),
  qc_status text not null check (qc_status in ('PASS', 'WARN', 'FAIL')),
  mean_brightness numeric(6, 2) not null,
  mean_contrast numeric(6, 2) not null,
  noise_level numeric(8, 5) not null,
  n_total integer not null check (n_total >= 0),
  n_active integer not null check (n_active >= 0),
  n_immobilized integer not null check (n_immobilized >= 0),
  n_uncertain integer not null check (n_uncertain >= 0),
  ir_percent numeric(6, 2) not null check (ir_percent >= 0 and ir_percent <= 100),
  mean_velocity_px_s numeric(10, 3) not null check (mean_velocity_px_s >= 0),
  mean_velocity_mm_s numeric(10, 4) not null check (mean_velocity_mm_s >= 0),
  k_calib_used numeric(10, 5) not null check (k_calib_used > 0),
  summary_payload jsonb not null default '{}'::jsonb
    check (pg_column_size(summary_payload) <= 65536),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days')
);

-- Indexes tối ưu truy vấn theo session_token và chính sách dọn dẹp theo expires_at
create index if not exists idx_trial_sessions_token_created
  on public.trial_analysis_sessions (session_token, created_at desc);

create index if not exists idx_trial_sessions_expires_at
  on public.trial_analysis_sessions (expires_at);

create index if not exists idx_trial_sessions_sample_code
  on public.trial_analysis_sessions (sample_code)
  where sample_code is not null;

-- ============================================================================
-- PHÂN QUYỀN & ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.sample_datasets enable row level security;
alter table public.trial_analysis_sessions enable row level security;

-- Cấp quyền tường minh cho Data API (chỉ các quyền tối thiểu cần thiết)
grant select on public.sample_datasets to anon, authenticated;
grant select, insert, delete on public.trial_analysis_sessions to anon, authenticated;

-- Policy cho sample_datasets: chỉ đọc công khai
drop policy if exists "sample_datasets_public_read" on public.sample_datasets;
create policy "sample_datasets_public_read"
  on public.sample_datasets
  for select
  to anon, authenticated
  using (true);

-- Policy cho trial_analysis_sessions:
-- 1) INSERT: cho phép lưu dữ liệu phân tích hợp lệ (tuyệt đối không lưu video)
drop policy if exists "trial_sessions_insert_valid" on public.trial_analysis_sessions;
create policy "trial_sessions_insert_valid"
  on public.trial_analysis_sessions
  for insert
  to anon, authenticated
  with check (
    char_length(session_token) between 16 and 128
    and duration_sec > 0
    and duration_sec <= 15.00
    and (
      (source_type = 'synthetic_sample' and sample_code is not null)
      or (source_type = 'user_local_video' and sample_code is null)
    )
  );

-- 2) SELECT: chỉ đọc được các phiên khớp chính xác header x-trial-session-token
drop policy if exists "trial_sessions_select_own_token" on public.trial_analysis_sessions;
create policy "trial_sessions_select_own_token"
  on public.trial_analysis_sessions
  for select
  to anon, authenticated
  using (
    session_token = coalesce(
      (current_setting('request.headers', true)::jsonb ->> 'x-trial-session-token'),
      ''
    )
    and expires_at > now()
  );

-- 3) DELETE: người dùng chỉ được xóa phiên thuộc chính session_token của mình
drop policy if exists "trial_sessions_delete_own_token" on public.trial_analysis_sessions;
create policy "trial_sessions_delete_own_token"
  on public.trial_analysis_sessions
  for delete
  to anon, authenticated
  using (
    session_token = coalesce(
      (current_setting('request.headers', true)::jsonb ->> 'x-trial-session-token'),
      ''
    )
  );

-- ============================================================================
-- HÀM DỌN DẸP DỮ LIỆU DÙNG THỬ HẾT HẠN (SECURITY INVOKER)
-- Gợi ý: Chạy định kỳ qua Supabase pg_cron (mỗi ngày lúc 03:00 UTC):
--   select cron.schedule('purge-artemia-trial-sessions', '0 3 * * *',
--     $$delete from public.trial_analysis_sessions where expires_at <= now();$$);
-- ============================================================================

create or replace function public.purge_expired_trial_sessions()
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  deleted_count integer;
begin
  delete from public.trial_analysis_sessions
  where expires_at <= now();
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

-- ============================================================================
-- SEED DỮ LIỆU MẪU THAM CHIẾU (4 VIDEO MÔ PHỎNG TỔNG HỢP)
-- ============================================================================

insert into public.sample_datasets (
  sample_code, title, category, width, height, fps, frame_count, expected_summary, description
)
values
  (
    'basic_single_moving',
    'Mẫu mô phỏng 1 — Cá thể bơi đơn lẻ',
    'synthetic_sample',
    640, 480, 20.00, 40,
    '1 cá thể bơi đều (Active)',
    'Video tổng hợp cơ bản từ bộ kiểm thử dự án giúp quan sát rõ bounding box và quỹ đạo bơi.'
  ),
  (
    'basic_multi_varying_speed',
    'Mẫu mô phỏng 2 — Đa cá thể tốc độ khác nhau',
    'synthetic_sample',
    640, 480, 20.00, 40,
    '3 cá thể (2 bơi ngược chiều, 1 đứng yên)',
    'Minh họa phân biệt đồng thời cá thể Active và cá thể đứng yên / Uncertain.'
  ),
  (
    'complex_crossing',
    'Mẫu mô phỏng 3 — Hai cá thể bơi giao cắt',
    'synthetic_sample',
    640, 480, 20.00, 40,
    '2 cá thể bơi giao cắt góc 60 độ',
    'Kịch bản kiểm tra khả năng giữ định danh Track ID khi quỹ đạo giao nhau.'
  ),
  (
    'noisy_bubbles_debris_gaussian',
    'Mẫu mô phỏng 4 — Nhiễu bọt khí & cặn lơ lửng',
    'synthetic_sample',
    640, 480, 20.00, 40,
    '2 cá thể kèm bọt khí, cặn & nhiễu Gaussian',
    'Kịch bản mô phỏng nhiễu bọt khí và cặn lơ lửng nhằm kiểm tra bộ lọc hình thái học.'
  )
on conflict (sample_code) do update set
  title = excluded.title,
  width = excluded.width,
  height = excluded.height,
  fps = excluded.fps,
  frame_count = excluded.frame_count,
  expected_summary = excluded.expected_summary,
  description = excluded.description;
