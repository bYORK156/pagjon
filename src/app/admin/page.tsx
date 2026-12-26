import type { Metadata } from "next";
import {
  AdminDashboard,
  type AdminListingItem,
  type AdminReportItem,
} from "@/components/admin/AdminDashboard";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { ISLANDS } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CategoryRow, LocationRow } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administration",
  description: "Espace de modération Pajkom.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== "admin") {
    return <AdminLoginForm />;
  }

  const admin = createAdminClient();

  const [categoriesRes, locationsRes, initialListingsRes, reportsRes] =
    await Promise.all([
      admin
        .from("categories")
        .select(
          "id, slug, name_fr, name_km, listing_type, icon_name, color_hex, display_order",
        )
        .order("display_order", { ascending: true }),
      admin
        .from("locations")
        .select("id, island, island_label, city, slug")
        .order("city", { ascending: true }),
      admin
        .from("listings")
        .select(
          "id, slug, title, listing_type, phone_number, category_id, location_id, status, is_verified, expires_at, views_count, contact_clicks_count, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(200),
      admin
        .from("reports")
        .select("id, listing_id, reason, details, status, created_at")
        .eq("status", "open")
        .order("created_at", { ascending: false }),
    ]);

  let listingRows = initialListingsRes.data ?? [];
  if (
    initialListingsRes.error &&
    (initialListingsRes.error.code === "42703" ||
      initialListingsRes.error.code === "PGRST204")
  ) {
    const fallback = await admin
      .from("listings")
      .select(
        "id, slug, title, listing_type, phone_number, category_id, location_id, status, is_verified, views_count, contact_clicks_count, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(200);
    listingRows = (fallback.data ?? []).map((row) => ({
      ...row,
      expires_at: null,
    }));
  }

  const categories = (categoriesRes.data ?? []) as CategoryRow[];
  const locations = (locationsRes.data ?? []) as LocationRow[];
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const locationMap = new Map(locations.map((l) => [l.id, l]));

  const listingMap = new Map(listingRows.map((l) => [l.id, l]));

  const adminListings: AdminListingItem[] = listingRows.map((row) => {
    const loc = locationMap.get(row.location_id);
    const cat = categoryMap.get(row.category_id);
    const islandCode = loc?.island ?? "ngazidja";

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      listing_type: row.listing_type,
      phone_number: row.phone_number,
      island: islandCode,
      islandShort:
        ISLANDS.find((i) => i.code === islandCode)?.shortLabel ?? islandCode,
      city: loc?.city ?? "",
      categoryName: cat?.name_fr ?? "",
      status: row.status,
      is_verified: row.is_verified,
      expires_at: row.expires_at ?? null,
      views_count: row.views_count,
      contact_clicks_count: row.contact_clicks_count,
      created_at: row.created_at,
    };
  });

  const adminReports: AdminReportItem[] = (reportsRes.data ?? []).flatMap(
    (rep) => {
      const target = listingMap.get(rep.listing_id);
      if (!target) return [];
      const loc = locationMap.get(target.location_id);
      const islandShort =
        ISLANDS.find((i) => i.code === loc?.island)?.shortLabel ?? "";

      return [
        {
          id: rep.id,
          listing_id: rep.listing_id,
          listingSlug: target.slug,
          listingTitle: target.title,
          listingPhone: target.phone_number,
          islandShort,
          reason: rep.reason,
          details: rep.details,
          created_at: rep.created_at,
        },
      ];
    },
  );

  return (
    <AdminDashboard
      listings={adminListings}
      reports={adminReports}
      categories={categories}
      locations={locations}
      adminEmail={user.email ?? "admin"}
    />
  );
}
