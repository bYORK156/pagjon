"use client";

import { useEffect } from "react";

/**
 * Catches Supabase implicit-flow password recovery hash fragments (`#access_token=...&type=recovery`)
 * that land on the root Site URL `/` (e.g. from the Supabase Dashboard's "Send password recovery" button)
 * and forwards them immediately to `/admin/reset-password`.
 */
export function AuthRecoveryRedirect() {
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes("type=recovery")) {
      window.location.replace(`/admin/reset-password${hash}`);
    }
  }, []);

  return null;
}
