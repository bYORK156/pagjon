import type { IslandCode, ListingType } from "@/types/database";

export const VALID_ISLAND_CODES = new Set<IslandCode>([
  "ngazidja",
  "ndzuwani",
  "mwali",
  "diaspora",
]);

export const VALID_LISTING_TYPES = new Set<ListingType>([
  "pro",
  "annonce",
  "entraide",
]);

export interface DirectoryUrlFilters {
  q?: string | null;
  island?: IslandCode | string | null;
  city?: string | null;
  category?: string | null;
  type?: ListingType | string | null;
  verified?: boolean | null;
}

const TYPE_BASE_PATH: Record<ListingType, string> = {
  pro: "/pros",
  annonce: "/annonces",
  entraide: "/entraide",
};

/**
 * Builds the canonical, human-readable SEO/GEO URL for any directory filter state.
 * Priority for base path:
 * 1. Listing type -> /pros, /annonces, /entraide
 * 2. Category -> /categorie/[slug]
 * 3. Island -> /iles/[island]
 * 4. Free search / all -> /explorer
 */
export function buildDirectoryUrl(filters: DirectoryUrlFilters): string {
  const q = (filters.q ?? "").trim();
  const island =
    filters.island && VALID_ISLAND_CODES.has(filters.island as IslandCode)
      ? (filters.island as IslandCode)
      : undefined;
  const city = (filters.city ?? "").trim();
  const category = (filters.category ?? "").trim();
  const type =
    filters.type && VALID_LISTING_TYPES.has(filters.type as ListingType)
      ? (filters.type as ListingType)
      : undefined;
  const verified = Boolean(filters.verified);

  let basePath = "/explorer";
  const params = new URLSearchParams();

  if (type) {
    basePath = TYPE_BASE_PATH[type];
    if (island) params.set("island", island);
    if (city) params.set("city", city);
    if (category) params.set("category", category);
  } else if (category) {
    basePath = `/categorie/${encodeURIComponent(category)}`;
    if (island) params.set("island", island);
    if (city) params.set("city", city);
  } else if (island) {
    basePath = `/iles/${island}`;
    if (city) params.set("city", city);
  } else {
    if (city) params.set("city", city);
  }

  if (q) params.set("q", q);
  if (verified) params.set("verified", "1");

  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}
