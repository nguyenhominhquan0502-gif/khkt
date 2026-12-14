import { NextRequest, NextResponse } from "next/server";
import { TRIAL_LIMITS } from "@/lib/limits";
import { createTrialSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { PersistableTrialPayload } from "@/lib/cv/types";

function isValidToken(token: string | null): token is string {
  return Boolean(token && token.length >= 16 && token.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(token));
}

function validatePayload(body: unknown): { ok: true; data: PersistableTrialPayload } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Dữ liệu gửi lên không hợp lệ." };
  }
  const p = body as Partial<PersistableTrialPayload>;

  if (!isValidToken(p.sessionToken ?? null)) {
    return { ok: false, error: "Thiếu mã phiên (sessionToken) hợp lệ." };
  }
  if (p.sourceType !== "synthetic_sample" && p.sourceType !== "user_local_video") {
    return { ok: false, error: "Loại nguồn dữ liệu không hợp lệ." };
  }
  if (p.sourceType === "synthetic_sample" && (!p.sampleCode || typeof p.sampleCode !== "string")) {
    return { ok: false, error: "Thiếu mã mẫu mô phỏng (sampleCode)." };
  }
  if (p.sourceType === "user_local_video" && p.sampleCode !== null && p.sampleCode !== undefined) {
    return { ok: false, error: "Phiên video người dùng không được gán sampleCode." };
  }
  if (
    typeof p.durationSec !== "number" ||
    !Number.isFinite(p.durationSec) ||
    p.durationSec <= 0 ||
    p.durationSec > TRIAL_LIMITS.maxDurationSec
  ) {
    return {
      ok: false,
      error: `Thời lượng video vượt quá giới hạn dùng thử (${TRIAL_LIMITS.maxDurationSec} giây).`,
    };
  }
  if (
    typeof p.videoWidth !== "number" ||
    typeof p.videoHeight !== "number" ||
    p.videoWidth <= 0 ||
    p.videoHeight <= 0
  ) {
    return { ok: false, error: "Thông số độ phân giải không hợp lệ." };
  }
  if (p.qcStatus !== "PASS" && p.qcStatus !== "WARN" && p.qcStatus !== "FAIL") {
    return { ok: false, error: "Trạng thái QC không hợp lệ." };
  }

  // Bảo đảm payload chỉ là dữ liệu số/metadata, tuyệt đối không chứa video hoặc base64 lớn
  const serialized = JSON.stringify(p.summaryPayload ?? {});
  if (serialized.length > 48000) {
    return { ok: false, error: "Kích thước summaryPayload vượt giới hạn cho phép (chỉ lưu dữ liệu trích xuất)." };
  }

  return { ok: true, data: p as PersistableTrialPayload };
}

export async function GET(request: NextRequest) {
  const token = request.headers.get("x-trial-session-token");
  const configured = isSupabaseConfigured();

  if (!configured) {
    return NextResponse.json({
      configured: false,
      sessions: [],
      note: "Chưa cấu hình biến môi trường Supabase. Hệ thống đang chạy ở chế độ cục bộ trên trình duyệt.",
    });
  }

  if (!isValidToken(token)) {
    return NextResponse.json(
      { configured: true, sessions: [], error: "Thiếu header x-trial-session-token hợp lệ." },
      { status: 400 }
    );
  }

  const supabase = createTrialSupabaseClient(token);
  if (!supabase) {
    return NextResponse.json({ configured: false, sessions: [] });
  }

  const { data, error } = await supabase
    .from("trial_analysis_sessions")
    .select(
      "id, source_type, sample_code, video_width, video_height, duration_sec, qc_score, qc_status, n_total, n_active, n_immobilized, n_uncertain, ir_percent, mean_velocity_mm_s, created_at, expires_at"
    )
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    return NextResponse.json(
      {
        configured: true,
        sessions: [],
        error: "Không truy vấn được lịch sử phiên từ Supabase. Kiểm tra schema và RLS trong supabase/schema.sql.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    configured: true,
    sessions: data ?? [],
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Nội dung JSON không hợp lệ." }, { status: 400 });
  }

  const validated = validatePayload(body);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const p = validated.data;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      saved: false,
      storageMode: "local_only",
      message:
        "Chưa cấu hình Supabase trên môi trường hiện tại. Dữ liệu trích xuất đã sẵn sàng tải CSV hoặc lưu tạm cục bộ trên trình duyệt (video không bao giờ được tải lên máy chủ).",
    });
  }

  const supabase = createTrialSupabaseClient(p.sessionToken);
  if (!supabase) {
    return NextResponse.json({ saved: false, storageMode: "local_only" });
  }

  const { data, error } = await supabase
    .from("trial_analysis_sessions")
    .insert({
      session_token: p.sessionToken,
      source_type: p.sourceType,
      sample_code: p.sourceType === "synthetic_sample" ? p.sampleCode : null,
      video_width: Math.round(p.videoWidth),
      video_height: Math.round(p.videoHeight),
      duration_sec: Number(p.durationSec.toFixed(2)),
      sampled_frames: Math.round(p.sampledFrames),
      analysis_fps: Number(p.analysisFps.toFixed(2)),
      qc_score: Number(p.qcScore.toFixed(2)),
      qc_status: p.qcStatus,
      mean_brightness: Number(p.meanBrightness.toFixed(2)),
      mean_contrast: Number(p.meanContrast.toFixed(2)),
      noise_level: Number(p.noiseLevel.toFixed(5)),
      n_total: Math.round(p.nTotal),
      n_active: Math.round(p.nActive),
      n_immobilized: Math.round(p.nImmobilized),
      n_uncertain: Math.round(p.nUncertain),
      ir_percent: Number(p.irPercent.toFixed(2)),
      mean_velocity_px_s: Number(p.meanVelocityPxS.toFixed(3)),
      mean_velocity_mm_s: Number(p.meanVelocityMmS.toFixed(4)),
      k_calib_used: Number(p.kCalibUsed.toFixed(5)),
      summary_payload: p.summaryPayload,
    })
    .select("id, created_at, expires_at")
    .single();

  if (error) {
    return NextResponse.json(
      {
        saved: false,
        storageMode: "error",
        error:
          "Lưu dữ liệu vào Supabase thất bại. Vui lòng kiểm tra bảng trial_analysis_sessions và chính sách RLS đã được tạo bằng supabase/schema.sql.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    saved: true,
    storageMode: "supabase",
    record: data,
    message:
      "Đã lưu dữ liệu phân tích trích xuất vào cơ sở dữ liệu PostgreSQL (không lưu tệp video; tự động hết hạn sau 30 ngày).",
  });
}

export async function DELETE(request: NextRequest) {
  const token = request.headers.get("x-trial-session-token");
  const id = request.nextUrl.searchParams.get("id");

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ deleted: false, configured: false });
  }
  if (!isValidToken(token) || !id) {
    return NextResponse.json({ error: "Thiếu thông tin xác thực phiên hoặc mã bản ghi." }, { status: 400 });
  }

  const supabase = createTrialSupabaseClient(token);
  if (!supabase) {
    return NextResponse.json({ deleted: false, configured: false });
  }

  const { error } = await supabase
    .from("trial_analysis_sessions")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ deleted: false, error: "Không thể xóa bản ghi." }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
