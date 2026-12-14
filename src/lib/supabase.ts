import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  // Ưu tiên publishable key mới của Supabase, hỗ trợ fallback anon key
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseEnv();
  return Boolean(url && key && url.startsWith("https://"));
}

/**
 * Tạo Supabase client chỉ sử dụng publishable/anon key (KHÔNG dùng service_role key),
 * gắn header x-trial-session-token để Row Level Security chỉ trả về dữ liệu thuộc phiên hiện tại.
 */
export function createTrialSupabaseClient(sessionToken: string): SupabaseClient | null {
  const { url, key } = getSupabaseEnv();
  if (!url || !key || !url.startsWith("https://")) {
    return null;
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        "x-trial-session-token": sessionToken,
      },
    },
  });
}
