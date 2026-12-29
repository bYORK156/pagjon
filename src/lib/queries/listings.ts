import { createClient } from "@/lib/supabase/server";
import { isActivelyFeatured } from "@/lib/utils";
import type {
  CategoryRow,
  IslandCode,
  LocationRow,
  ListingType,
  PriceCurrency,
  PublicListingWithRelations,
} from "@/types/database";

export interface HomeStats {
  totalPros: number;
  totalAds: number;
  totalMutualAid: number;
  totalVerified: number;
  byIsland: Record<IslandCode, number>;
}

export interface HomeData {
  categories: CategoryRow[];
  recentListings: PublicListingWithRelations[];
  activityListings: PublicListingWithRelations[];
  stats: HomeStats;
  error: string | null;
}

export interface ExplorerFilters {
  q?: string;
  island?: IslandCode;
  city?: string;
  category?: string;
  type?: ListingType;
  verified?: boolean;
}

export interface ExplorerData {
  listings: PublicListingWithRelations[];
  categories: CategoryRow[];
  locations: LocationRow[];
  error: string | null;
}

const LISTING_PROJECTION_P3 = `
  id,
  slug,
  listing_type,
  category_id,
  title,
  description,
  price_kmf,
  price_currency,
  price_eur,
  accepts_eur,
  location_id,
  landmark,
  has_whatsapp,
  contact_name,
  image_urls,
  audio_url,
  status,
  is_verified,
  is_featured,
  featured_until,
  is_claimed,
  views_count,
  contact_clicks_count,
  created_at,
  updated_at
`;

const LISTING_PROJECTION_BASE = `
  id,
  slug,
  listing_type,
  category_id,
  title,
  description,
  price_kmf,
  location_id,
  landmark,
  has_whatsapp,
  contact_name,
  image_urls,
  audio_url,
  status,
  is_verified,
  views_count,
  contact_clicks_count,
  created_at,
  updated_at
`;

interface RawListingRow {
  id: string;
  slug: string;
  listing_type: ListingType;
  category_id: number;
  title: string;
  description: string | null;
  price_kmf: number | null;
  price_currency?: PriceCurrency;
  price_eur?: number | null;
  accepts_eur?: boolean;
  location_id: number;
  landmark: string | null;
  has_whatsapp: boolean;
  contact_name: string | null;
  image_urls: string[];
  audio_url: string | null;
  status: "pending" | "published" | "archived" | "rejected";
  is_verified: boolean;
  is_featured?: boolean;
  featured_until?: string | null;
  is_claimed?: boolean;
  expires_at?: string | null;
  views_count: number;
  contact_clicks_count: number;
  created_at: string;
  updated_at: string;
}

function isMissingColumnError(err: { code?: string } | null | undefined): boolean {
  return Boolean(err && (err.code === "42703" || err.code === "PGRST204"));
}

function hydrateListings(
  rows: RawListingRow[],
  categories: CategoryRow[],
  locations: LocationRow[],
): PublicListingWithRelations[] {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const locationMap = new Map(locations.map((l) => [l.id, l]));

  return rows.flatMap((row) => {
    const category = categoryMap.get(row.category_id);
    const location = locationMap.get(row.location_id);
    if (!category || !location) return [];

    return [
      {
        ...row,
        price_currency: row.price_currency === "EUR" ? "EUR" : "KMF",
        price_eur:
          row.price_eur !== null && row.price_eur !== undefined
            ? Number(row.price_eur)
            : null,
        accepts_eur: Boolean(row.accepts_eur || row.price_currency === "EUR"),
        is_featured: Boolean(row.is_featured),
        featured_until: row.featured_until ?? null,
        is_claimed: row.is_claimed ?? true,
        expires_at: row.expires_at ?? null,
        category: {
          id: category.id,
          slug: category.slug,
          name_fr: category.name_fr,
          icon_name: category.icon_name,
          color_hex: category.color_hex,
        },
        location: {
          id: location.id,
          island: location.island,
          island_label: location.island_label,
          city: location.city,
          slug: location.slug,
        },
      },
    ];
  });
}

function sanitizeSearchTerm(raw: string): string {
  return raw.replace(/[,()%_*\\]/g, " ").trim().slice(0, 80);
}

function normalizeForMatch(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function parseRpcHomeStats(raw: unknown): HomeStats | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const byIsland = obj.byIsland as Record<string, unknown> | undefined;
  if (!byIsland || typeof byIsland !== "object") return null;

  return {
    totalPros: Number(obj.totalPros ?? 0),
    totalAds: Number(obj.totalAds ?? 0),
    totalMutualAid: Number(obj.totalMutualAid ?? 0),
    totalVerified: Number(obj.totalVerified ?? 0),
    byIsland: {
      ngazidja: Number(byIsland.ngazidja ?? 0),
      ndzuwani: Number(byIsland.ndzuwani ?? 0),
      mwali: Number(byIsland.mwali ?? 0),
      diaspora: Number(byIsland.diaspora ?? 0),
    },
  };
}

export async function getHomeData(): Promise<HomeData> {
  const emptyStats: HomeStats = {
    totalPros: 0,
    totalAds: 0,
    totalMutualAid: 0,
    totalVerified: 0,
    byIsland: { ngazidja: 0, ndzuwani: 0, mwali: 0, diaspora: 0 },
  };

  try {
    const supabase = await createClient();

    const [categoriesRes, locationsRes, initialRecentRes, rpcStatsRes] =
      await Promise.all([
        supabase
          .from("categories")
          .select(
            "id, slug, name_fr, name_km, listing_type, icon_name, color_hex, display_order",
          )
          .order("display_order", { ascending: true }),
        supabase
          .from("locations")
          .select("id, island, island_label, city, slug"),
        supabase
          .from("public_listings")
          .select(LISTING_PROJECTION_P3)
          .order("created_at", { ascending: false })
          .limit(15),
        supabase.rpc("get_home_stats"),
      ]);

    let recentData: RawListingRow[] | null =
      initialRecentRes.data as RawListingRow[] | null;
    let recentError = initialRecentRes.error;

    if (isMissingColumnError(recentError)) {
      const fallback = await supabase
        .from("public_listings")
        .select(LISTING_PROJECTION_BASE)
        .order("created_at", { ascending: false })
        .limit(15);
      recentData = fallback.data as RawListingRow[] | null;
      recentError = fallback.error;
    }

    if (categoriesRes.error || locationsRes.error || recentError) {
      return {
        categories: categoriesRes.data ?? [],
        recentListings: [],
        activityListings: [],
        stats: emptyStats,
        error: "Impossible de charger les dernières fiches pour le moment.",
      };
    }

    const categories = (categoriesRes.data ?? []) as CategoryRow[];
    const locations = (locationsRes.data ?? []) as LocationRow[];
    const locationMap = new Map(locations.map((l) => [l.id, l]));

    const recentListings = hydrateListings(
      recentData ?? [],
      categories,
      locations,
    );

    let stats = !rpcStatsRes.error ? parseRpcHomeStats(rpcStatsRes.data) : null;

    if (!stats) {
      const summaryRes = await supabase
        .from("public_listings")
        .select("listing_type, is_verified, location_id")
        .limit(500);

      stats = {
        totalPros: 0,
        totalAds: 0,
        totalMutualAid: 0,
        totalVerified: 0,
        byIsland: { ngazidja: 0, ndzuwani: 0, mwali: 0, diaspora: 0 },
      };

      const summaryRows = (summaryRes.data ?? []) as Array<{
        listing_type: ListingType;
        is_verified: boolean;
        location_id: number;
      }>;

      for (const row of summaryRows) {
        if (row.listing_type === "pro") stats.totalPros += 1;
        if (row.listing_type === "annonce") stats.totalAds += 1;
        if (row.listing_type === "entraide") stats.totalMutualAid += 1;
        if (row.is_verified) stats.totalVerified += 1;

        const loc = locationMap.get(row.location_id);
        if (loc) {
          stats.byIsland[loc.island] += 1;
        }
      }
    }

    const activityListings = recentListings
      .filter(
        (item) =>
          item.is_verified ||
          item.listing_type === "entraide" ||
          item.location.island === "diaspora",
      )
      .slice(0, 4);

    return {
      categories,
      recentListings,
      activityListings:
        activityListings.length > 0
          ? activityListings
          : recentListings.slice(0, 3),
      stats,
      error: null,
    };
  } catch {
    return {
      categories: [],
      recentListings: [],
      activityListings: [],
      stats: emptyStats,
      error: "Connexion à l'annuaire temporairement indisponible.",
    };
  }
}

export async function searchListings(
  filters: ExplorerFilters,
): Promise<ExplorerData> {
  try {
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

    if (categoriesRes.error || locationsRes.error) {
      return {
        listings: [],
        categories: categoriesRes.data ?? [],
        locations: locationsRes.data ?? [],
        error: "Impossible de charger les filtres de recherche.",
      };
    }

    const categories = (categoriesRes.data ?? []) as CategoryRow[];
    const locations = (locationsRes.data ?? []) as LocationRow[];

    const buildQuery = (projection: string, withFeaturedOrder: boolean) => {
      let query = supabase.from("public_listings").select(projection);

      if (withFeaturedOrder) {
        query = query.order("is_featured", { ascending: false });
      }
      query = query
        .order("is_verified", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(60);

      if (filters.type) {
        query = query.eq("listing_type", filters.type);
      }

      if (filters.verified) {
        query = query.eq("is_verified", true);
      }

      if (filters.category) {
        const cat = categories.find((c) => c.slug === filters.category);
        if (!cat) return null;
        query = query.eq("category_id", cat.id);
      }

      if (filters.city) {
        const selectedCity = locations.find((l) => l.slug === filters.city);
        if (!selectedCity) return null;
        if (filters.island && selectedCity.island !== filters.island) {
          return null;
        }
        query = query.eq("location_id", selectedCity.id);
      } else if (filters.island) {
        const matchingLocationIds = locations
          .filter((l) => l.island === filters.island)
          .map((l) => l.id);
        if (matchingLocationIds.length === 0) return null;
        query = query.in("location_id", matchingLocationIds);
      }

      if (filters.q) {
        const cleaned = sanitizeSearchTerm(filters.q);
        if (cleaned.length > 0) {
          const normalizedQ = normalizeForMatch(cleaned);
          const cityMatchedIds = locations
            .filter(
              (l) =>
                normalizeForMatch(l.city).includes(normalizedQ) ||
                normalizeForMatch(l.island_label).includes(normalizedQ),
            )
            .map((l) => l.id);

          const orClauses = [
            `title.ilike.%${cleaned}%`,
            `description.ilike.%${cleaned}%`,
            `landmark.ilike.%${cleaned}%`,
          ];
          if (cityMatchedIds.length > 0) {
            orClauses.push(`location_id.in.(${cityMatchedIds.join(",")})`);
          }
          query = query.or(orClauses.join(","));
        }
      }

      return query;
    };

    const primaryQuery = buildQuery(LISTING_PROJECTION_P3, true);
    if (!primaryQuery) {
      return { listings: [], categories, locations, error: null };
    }

    let { data, error } = await primaryQuery;

    if (isMissingColumnError(error)) {
      const fallbackQuery = buildQuery(LISTING_PROJECTION_BASE, false);
      if (!fallbackQuery) {
        return { listings: [], categories, locations, error: null };
      }
      ({ data, error } = await fallbackQuery);
    }

    if (error) {
      return {
        listings: [],
        categories,
        locations,
        error: "La recherche a échoué. Merci de réessayer.",
      };
    }

    const hydrated = hydrateListings(
      (data ?? []) as unknown as RawListingRow[],
      categories,
      locations,
    );

    // Promote only ACTIVELY sponsored listings (`featured_until IS NULL OR > NOW()`) to the top,
    // then preserve normal sort (verified first, then newest)
    const listings = [...hydrated].sort((a, b) => {
      const aFeatured = isActivelyFeatured(a) ? 1 : 0;
      const bFeatured = isActivelyFeatured(b) ? 1 : 0;
      if (aFeatured !== bFeatured) return bFeatured - aFeatured;

      const aVerified = a.is_verified ? 1 : 0;
      const bVerified = b.is_verified ? 1 : 0;
      if (aVerified !== bVerified) return bVerified - aVerified;

      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });

    return {
      listings,
      categories,
      locations,
      error: null,
    };
  } catch {
    return {
      listings: [],
      categories: [],
      locations: [],
      error: "Connexion à l'annuaire temporairement indisponible.",
    };
  }
}

export async function getListingBySlug(
  slug: string,
): Promise<PublicListingWithRelations | null> {
  try {
    const supabase = await createClient();

    const [initialListingRes, categoriesRes, locationsRes] = await Promise.all([
      supabase
        .from("public_listings")
        .select(LISTING_PROJECTION_P3)
        .eq("slug", slug)
        .maybeSingle(),
      supabase
        .from("categories")
        .select(
          "id, slug, name_fr, name_km, listing_type, icon_name, color_hex, display_order",
        ),
      supabase
        .from("locations")
        .select("id, island, island_label, city, slug"),
    ]);

    let listingData = initialListingRes.data as RawListingRow | null;
    let listingError = initialListingRes.error;

    if (isMissingColumnError(listingError)) {
      const fallback = await supabase
        .from("public_listings")
        .select(LISTING_PROJECTION_BASE)
        .eq("slug", slug)
        .maybeSingle();
      listingData = fallback.data as RawListingRow | null;
      listingError = fallback.error;
    }

    if (listingError || !listingData) {
      return null;
    }

    const categories = (categoriesRes.data ?? []) as CategoryRow[];
    const locations = (locationsRes.data ?? []) as LocationRow[];
    const hydrated = hydrateListings([listingData], categories, locations);

    return hydrated[0] ?? null;
  } catch {
    return null;
  }
}
