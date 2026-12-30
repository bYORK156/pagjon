import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import type {
  AdminListingItem,
  AdminReportItem,
} from "@/components/admin/types";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { ISLANDS } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type {
  AdBannerRow,
  AdminAssetRow,
  AdminDocumentRow,
  AdminNoteRow,
  CategoryRow,
  LocationRow,
  PrintDirectoryEntryRow,
} from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administration — Cockpit Pajkom",
  description: "Espace de pilotage, modération et bureautique Pajkom.",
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

  const [
    categoriesRes,
    locationsRes,
    initialListingsRes,
    reportsRes,
    bannersRes,
    documentsRes,
    notesRes,
    assetsRes,
    printEntriesRes,
  ] = await Promise.all([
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
        "id, slug, title, description, listing_type, phone_number, has_whatsapp, contact_name, landmark, price_kmf, price_eur, price_currency, accepts_eur, image_urls, audio_url, category_id, location_id, status, is_verified, is_featured, featured_until, is_claimed, expires_at, views_count, contact_clicks_count, created_at, updated_at",
      )
      .order("created_at", { ascending: false })
      .limit(500),
    admin
      .from("reports")
      .select("id, listing_id, reason, details, status, created_at")
      .eq("status", "open")
      .order("created_at", { ascending: false }),
    admin
      .from("ad_banners")
      .select(
        "id, title, image_url, target_url, placement, category_id, clicks_count, is_active, starts_at, ends_at, created_at, updated_at",
      )
      .order("created_at", { ascending: false })
      .limit(100),
    admin
      .from("admin_documents")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(150),
    admin
      .from("admin_notes")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(150),
    admin
      .from("admin_assets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
    admin
      .from("print_directory_entries")
      .select("*")
      .order("island", { ascending: true })
      .order("category_name", { ascending: true })
      .order("company_name", { ascending: true })
      .limit(1000),
  ]);

  let listingRows = (initialListingsRes.data ?? []).map((row) => ({
    ...row,
    description: row.description ?? null,
    landmark: row.landmark ?? null,
    contact_name: row.contact_name ?? null,
    has_whatsapp: Boolean(row.has_whatsapp),
    price_kmf: row.price_kmf ?? null,
    price_eur: row.price_eur ?? null,
    price_currency: (row.price_currency ?? "KMF") as "KMF" | "EUR",
    accepts_eur: Boolean(row.accepts_eur),
    image_urls: Array.isArray(row.image_urls) ? row.image_urls : [],
    audio_url: row.audio_url ?? null,
    is_featured: Boolean(row.is_featured),
    featured_until: row.featured_until ?? null,
    is_claimed: row.is_claimed ?? true,
    expires_at: row.expires_at ?? null,
    updated_at: row.updated_at ?? row.created_at,
  }));

  if (
    initialListingsRes.error &&
    (initialListingsRes.error.code === "42703" ||
      initialListingsRes.error.code === "PGRST204")
  ) {
    const fallback = await admin
      .from("listings")
      .select(
        "id, slug, title, description, listing_type, phone_number, has_whatsapp, contact_name, landmark, price_kmf, image_urls, audio_url, category_id, location_id, status, is_verified, views_count, contact_clicks_count, created_at, updated_at",
      )
      .order("created_at", { ascending: false })
      .limit(500);
    listingRows = (fallback.data ?? []).map((row) => ({
      ...row,
      description: row.description ?? null,
      landmark: row.landmark ?? null,
      contact_name: row.contact_name ?? null,
      has_whatsapp: Boolean(row.has_whatsapp),
      price_kmf: row.price_kmf ?? null,
      price_eur: null,
      price_currency: "KMF" as const,
      accepts_eur: false,
      image_urls: Array.isArray(row.image_urls) ? row.image_urls : [],
      audio_url: row.audio_url ?? null,
      is_featured: false,
      featured_until: null,
      is_claimed: true,
      expires_at: null,
      updated_at: row.updated_at ?? row.created_at,
    }));
  }

  const banners = (!bannersRes.error ? (bannersRes.data ?? []) : []) as AdBannerRow[];
  const documents = (!documentsRes.error
    ? (documentsRes.data ?? [])
    : []) as AdminDocumentRow[];
  const notes = (!notesRes.error ? (notesRes.data ?? []) : []) as AdminNoteRow[];
  const assets = (!assetsRes.error
    ? (assetsRes.data ?? [])
    : []) as AdminAssetRow[];
  const printEntries = (!printEntriesRes.error
    ? (printEntriesRes.data ?? [])
    : []) as PrintDirectoryEntryRow[];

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
      description: row.description,
      listing_type: row.listing_type,
      category_id: row.category_id,
      categoryName: cat?.name_fr ?? "",
      location_id: row.location_id,
      island: islandCode,
      islandShort:
        ISLANDS.find((i) => i.code === islandCode)?.shortLabel ?? islandCode,
      city: loc?.city ?? "",
      landmark: row.landmark,
      phone_number: row.phone_number,
      has_whatsapp: row.has_whatsapp,
      contact_name: row.contact_name,
      price_kmf: row.price_kmf,
      price_eur: row.price_eur,
      price_currency: row.price_currency,
      accepts_eur: row.accepts_eur,
      image_urls: row.image_urls,
      audio_url: row.audio_url,
      status: row.status,
      is_verified: row.is_verified,
      is_featured: row.is_featured,
      featured_until: row.featured_until,
      is_claimed: row.is_claimed,
      expires_at: row.expires_at,
      views_count: row.views_count,
      contact_clicks_count: row.contact_clicks_count,
      created_at: row.created_at,
      updated_at: row.updated_at,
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
      banners={banners}
      documents={documents}
      notes={notes}
      assets={assets}
      printEntries={printEntries}
      categories={categories}
      locations={locations}
      adminEmail={user.email ?? "admin"}
    />
  );
}
