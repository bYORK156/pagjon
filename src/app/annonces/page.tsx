import type { Metadata } from "next";
import { DirectoryView } from "@/components/directory/DirectoryView";
import { buildDirectoryMetadata } from "@/lib/directory-metadata";
import { createClient } from "@/lib/supabase/server";
import { VALID_ISLAND_CODES } from "@/lib/urls";
import type { CategoryRow, IslandCode, LocationRow } from "@/types/database";

export const dynamic = "force-dynamic";

interface AnnoncesPageProps {
  searchParams: Promise<{
    q?: string;
    island?: string;
    city?: string;
    category?: string;
    verified?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: AnnoncesPageProps): Promise<Metadata> {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : undefined;
  const island =
    typeof params.island === "string" &&
    VALID_ISLAND_CODES.has(params.island as IslandCode)
      ? (params.island as IslandCode)
      : undefined;
  const city = typeof params.city === "string" ? params.city.trim() : undefined;
  const category =
    typeof params.category === "string" ? params.category.trim() : undefined;
  const verified = params.verified === "1" || params.verified === "true";

  let categories: CategoryRow[] = [];
  let locations: LocationRow[] = [];
  if (category || city) {
    const supabase = await createClient();
    const [cRes, lRes] = await Promise.all([
      supabase
        .from("categories")
        .select("id, slug, name_fr, name_km, listing_type, icon_name, color_hex, display_order"),
      supabase
        .from("locations")
        .select("id, island, island_label, city, slug"),
    ]);
    categories = (cRes.data ?? []) as CategoryRow[];
    locations = (lRes.data ?? []) as LocationRow[];
  }

  return buildDirectoryMetadata({
    type: "annonce",
    q,
    island,
    city,
    category,
    verified,
    categories,
    locations,
  });
}

export default async function AnnoncesPage({
  searchParams,
}: AnnoncesPageProps) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const island =
    typeof params.island === "string" &&
    VALID_ISLAND_CODES.has(params.island as IslandCode)
      ? (params.island as IslandCode)
      : undefined;
  const city = typeof params.city === "string" ? params.city.trim() : "";
  const category =
    typeof params.category === "string" ? params.category.trim() : "";
  const verified = params.verified === "1" || params.verified === "true";

  return (
    <DirectoryView
      type="annonce"
      q={q}
      island={island}
      city={city}
      category={category}
      verified={verified}
    />
  );
}
