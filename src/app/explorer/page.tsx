import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { DirectoryView } from "@/components/directory/DirectoryView";
import { buildDirectoryMetadata } from "@/lib/directory-metadata";
import { createClient } from "@/lib/supabase/server";
import {
  buildDirectoryUrl,
  VALID_ISLAND_CODES,
  VALID_LISTING_TYPES,
} from "@/lib/urls";
import type {
  CategoryRow,
  IslandCode,
  ListingType,
  LocationRow,
} from "@/types/database";

export const dynamic = "force-dynamic";

interface ExplorerPageProps {
  searchParams: Promise<{
    q?: string;
    island?: string;
    city?: string;
    category?: string;
    type?: string;
    verified?: string;
  }>;
}

function parseExplorerParams(params: {
  q?: string;
  island?: string;
  city?: string;
  category?: string;
  type?: string;
  verified?: string;
}) {
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const island =
    typeof params.island === "string" &&
    VALID_ISLAND_CODES.has(params.island as IslandCode)
      ? (params.island as IslandCode)
      : undefined;
  const city = typeof params.city === "string" ? params.city.trim() : "";
  const category =
    typeof params.category === "string" ? params.category.trim() : "";
  const type =
    typeof params.type === "string" &&
    VALID_LISTING_TYPES.has(params.type as ListingType)
      ? (params.type as ListingType)
      : undefined;
  const verified = params.verified === "1" || params.verified === "true";

  return { q, island, city, category, type, verified };
}

export async function generateMetadata({
  searchParams,
}: ExplorerPageProps): Promise<Metadata> {
  const parsed = parseExplorerParams(await searchParams);

  let categories: CategoryRow[] = [];
  let locations: LocationRow[] = [];
  if (parsed.category || parsed.city) {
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
    q: parsed.q || undefined,
    island: parsed.island,
    city: parsed.city || undefined,
    category: parsed.category || undefined,
    type: parsed.type,
    verified: parsed.verified,
    categories,
    locations,
  });
}

export default async function ExplorerPage({
  searchParams,
}: ExplorerPageProps) {
  const parsed = parseExplorerParams(await searchParams);

  // Permanent redirect (308) from legacy /explorer?type=... / ?island=... / ?category=... to clean canonical URLs
  if (parsed.type || parsed.category || parsed.island) {
    const target = buildDirectoryUrl(parsed);
    if (!target.startsWith("/explorer")) {
      permanentRedirect(target);
    }
  }

  return (
    <DirectoryView
      q={parsed.q}
      island={parsed.island}
      city={parsed.city}
      category={parsed.category}
      type={parsed.type}
      verified={parsed.verified}
    />
  );
}
