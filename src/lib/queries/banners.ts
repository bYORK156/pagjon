import { createClient } from "@/lib/supabase/server";
import type { AdBannerRow, BannerPlacement } from "@/types/database";

/**
 * Fetches one currently active direct-sold ad banner for the given placement.
 * RLS enforces `is_active = true` and `starts_at`/`ends_at` window automatically.
 * Returns `null` gracefully if none is active or before the P3 SQL migration is applied.
 */
export async function getActiveBanner(
  placement: BannerPlacement,
  categoryId?: number | null,
): Promise<AdBannerRow | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("ad_banners")
      .select(
        "id, title, image_url, target_url, placement, category_id, clicks_count, is_active, starts_at, ends_at, created_at, updated_at",
      )
      .eq("placement", placement)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error || !data || data.length === 0) {
      return null;
    }

    const now = Date.now();
    const valid = (data as AdBannerRow[]).filter((b) => {
      if (b.starts_at && new Date(b.starts_at).getTime() > now) return false;
      if (b.ends_at && new Date(b.ends_at).getTime() <= now) return false;
      return true;
    });

    if (valid.length === 0) return null;

    if (placement === "category_top" && categoryId) {
      const categoryMatch = valid.find((b) => b.category_id === categoryId);
      if (categoryMatch) return categoryMatch;
    }

    // Fall back to a global banner (category_id IS NULL) for this placement
    return valid.find((b) => b.category_id === null) ?? null;
  } catch {
    return null;
  }
}
