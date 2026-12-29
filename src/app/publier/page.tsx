import type { Metadata } from "next";
import { PublishForm } from "@/components/publish/PublishForm";
import { getSiteUrl } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { CategoryRow, LocationRow } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Publier une fiche gratuite",
  description:
    "Publiez gratuitement votre activité ou petite annonce sur Pajkom en 3 étapes simples.",
  alternates: { canonical: "/publier" },
};

export default async function PublishPage() {
  const supabase = await createClient();

  const [categoriesRes, locationsRes] = await Promise.all([
    supabase
      .from("categories")
      .select(
        "id, slug, name_fr, name_km, listing_type, icon_name, color_hex, display_order",
      )
      .order("display_order", { ascending: true }),
    supabase
      .from("locations")
      .select("id, island, island_label, city, slug")
      .order("city", { ascending: true }),
  ]);

  const categories = (categoriesRes.data ?? []) as CategoryRow[];
  const locations = (locationsRes.data ?? []) as LocationRow[];
  const siteUrl = getSiteUrl();
  const rawSupport = (
    process.env.ADMIN_WHATSAPP ??
    process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ??
    ""
  ).trim();
  const hasSupportWhatsApp = Boolean(rawSupport) && !rawSupport.includes("X");

  return (
    <PublishForm
      categories={categories}
      locations={locations}
      siteUrl={siteUrl}
      hasSupportWhatsApp={hasSupportWhatsApp}
    />
  );
}
