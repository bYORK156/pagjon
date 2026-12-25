"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const uuidSchema = z.string().uuid();

export async function trackContactClickAction(listingId: string): Promise<void> {
  const parsed = uuidSchema.safeParse(listingId);
  if (!parsed.success) return;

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

  try {
    const admin = createAdminClient();
    await admin.rpc("increment_listing_view", {
      p_listing_id: parsed.data,
    });
  } catch {
    // Non-blocking metric
  }
}
