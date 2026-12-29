import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DirectoryView } from "@/components/directory/DirectoryView";
import { buildDirectoryMetadata } from "@/lib/directory-metadata";
import { createClient } from "@/lib/supabase/server";
import { VALID_ISLAND_CODES } from "@/lib/urls";
import type { CategoryRow, IslandCode, LocationRow } from "@/types/database";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    q?: string;
    island?: string;
    city?: string;
    verified?: string;
  }>;
}

async function fetchCategoryBySlug(slug: string): Promise<CategoryRow | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("categories")
      .select(
        "id, slug, name_fr, name_km, listing_type, icon_name, color_hex, display_order",
      )
      .eq("slug", slug)
      .maybeSingle();
    return (data as CategoryRow | null) ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const cat = await fetchCategoryBySlug(slug);
  if (!cat) {
    return { title: "Catégorie introuvable" };
  }

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : undefined;
  const island =
    typeof sp.island === "string" &&
    VALID_ISLAND_CODES.has(sp.island as IslandCode)
      ? (sp.island as IslandCode)
      : undefined;
  const city = typeof sp.city === "string" ? sp.city.trim() : undefined;
  const verified = sp.verified === "1" || sp.verified === "true";

  let locations: LocationRow[] = [];
  if (city) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("locations")
      .select("id, island, island_label, city, slug");
    locations = (data ?? []) as LocationRow[];
  }

  return buildDirectoryMetadata({
    category: cat.slug,
    q,
    island,
    city,
    verified,
    categories: [cat],
    locations,
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const cat = await fetchCategoryBySlug(slug);
  if (!cat) {
    notFound();
  }

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const island =
    typeof sp.island === "string" &&
    VALID_ISLAND_CODES.has(sp.island as IslandCode)
      ? (sp.island as IslandCode)
      : undefined;
  const city = typeof sp.city === "string" ? sp.city.trim() : "";
  const verified = sp.verified === "1" || sp.verified === "true";

  return (
    <DirectoryView
      category={cat.slug}
      q={q}
      island={island}
      city={city}
      verified={verified}
    />
  );
}
