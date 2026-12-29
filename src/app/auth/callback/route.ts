import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function sanitizeNextPath(raw: string | null, fallback: string): string {
  if (!raw) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//")) return fallback;
  return raw;
}

/**
 * Supabase Auth callback handler (PKCE `?code=...` and OTP `?token_hash=...&type=...`).
 * Used notably for admin password recovery links sent via `resetPasswordForEmail`.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const fallbackNext =
    type === "recovery" ? "/admin/reset-password" : "/admin";
  const nextPath = sanitizeNextPath(searchParams.get("next"), fallbackNext);

  try {
    const supabase = await createClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(new URL(nextPath, origin));
      }
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });
      if (!error) {
        return NextResponse.redirect(new URL(nextPath, origin));
      }
    }
  } catch {
    // Handled by error redirect below
  }

  return NextResponse.redirect(
    new URL("/admin/reset-password?error=invalid_link", origin),
  );
}
