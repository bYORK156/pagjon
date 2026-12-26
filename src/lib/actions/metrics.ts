"use server";

import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { createAdminClient } from "@/lib/supabase/admin";

const uuidSchema = z.uuid();

export async function trackContactClickAction(listingId: string): Promise<void> {
  const parsed = uuidSchema.safeParse(listingId);
  if (!parsed.success) return;

  const ip = await getClientIp();
  const rate = checkRateLimit("metrics-click", ip, 40, 5 * 60 * 1000);
  if (!rate.allowed) return;

  try {
    const admin = createAdminClient();
    await admin.rpc("increment_contact_click", {
      p_listing_id: parsed.data,
    });
  } catch {
    // Non-blocking metric: never interrupt user contact flow
  }
}

export async function trackListingViewAction(listingId: string): Promise<void> {
  const parsed = uuidSchema.safeParse(listingId);
  if (!parsed.success) return;

  const ip = await getClientIp();
  const rate = checkRateLimit("metrics-view", ip, 60, 5 * 60 * 1000);
  if (!rate.allowed) return;

  try {
    const admin = createAdminClient();
    await admin.rpc("increment_listing_view", {
      p_listing_id: parsed.data,
    });
  } catch {
    // Non-blocking metric
  }
}
