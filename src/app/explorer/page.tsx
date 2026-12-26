import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Plus, SearchX } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SponsoredBanner } from "@/components/ads/SponsoredBanner";
import { ExplorerFilters } from "@/components/explorer/ExplorerFilters";
import { RevealContactButton } from "@/components/listing/RevealContactActions";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader, type NavTab } from "@/components/layout/SiteHeader";
import { ISLANDS } from "@/lib/constants";
import { getActiveBanner } from "@/lib/queries/banners";
import { searchListings } from "@/lib/queries/listings";
import { cn, formatKmfPrice, isActivelyFeatured } from "@/lib/utils";
import type { IslandCode, ListingType } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explorer",
  description:
    "Recherchez des professionnels, commerces, petites annonces et entraide aux Comores et dans la diaspora.",
};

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

const VALID_ISLANDS = new Set<IslandCode>([
  "ngazidja",
  "ndzuwani",
  "mwali",
  "diaspora",
]);
const VALID_TYPES = new Set<ListingType>(["pro", "annonce", "entraide"]);

export default async function ExplorerPage({
  searchParams,
}: ExplorerPageProps) {
  const params = await searchParams;

  const q = typeof params.q === "string" ? params.q.trim() : "";
  const island =
    typeof params.island === "string" &&
    VALID_ISLANDS.has(params.island as IslandCode)
      ? (params.island as IslandCode)
      : undefined;
  const city = typeof params.city === "string" ? params.city.trim() : "";
  const category =
    typeof params.category === "string" ? params.category.trim() : "";
  const type =
    typeof params.type === "string" && VALID_TYPES.has(params.type as ListingType)
      ? (params.type as ListingType)
      : undefined;
  const verified = params.verified === "1" || params.verified === "true";

  const { listings, categories, locations, error } = await searchListings({
    q: q || undefined,
    island,
    city: city || undefined,
    category: category || undefined,
    type,
    verified,
  });

  const activeTab: NavTab = type ?? "explorer";
  const islandLabel = island
    ? ISLANDS.find((i) => i.code === island)?.shortLabel
    : null;
  const cityLabel = city
    ? locations.find((l) => l.slug === city)?.city
    : null;
  const selectedCategoryObj = category
    ? categories.find((c) => c.slug === category)
    : undefined;
  const categoryLabel = selectedCategoryObj?.name_fr ?? null;
  const categoryBanner = await getActiveBanner(
    "category_top",
    selectedCategoryObj?.id ?? null,
  );

  const heading = q
    ? `Résultats pour « ${q} »`
    : categoryLabel && cityLabel
      ? `${categoryLabel} — ${cityLabel}`
      : categoryLabel
        ? categoryLabel
        : cityLabel
          ? `Annonces & Pros — ${cityLabel}`
          : islandLabel
            ? `Annonces & Pros — ${islandLabel}`
            : type === "pro"
              ? "Pros & Services"
              : type === "annonce"
                ? "Petites annonces"
                : type === "entraide"
                  ? "Entraide & Coups de main"
                  : "Exploration & Résultats";

  return (
    <div className="flex min-h-screen flex-col bg-ice-blue">
      <SiteHeader activeTab={activeTab} />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-4 md:gap-6 md:px-6 md:py-6"
      >
        {/* Heading & Count */}
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] md:text-[36px]">
              {heading}
            </h1>
            <p className="mt-1 text-base text-surface-variant-text">
              Comparez les professionnels vérifiés et annonces récentes aux Comores.
            </p>
          </div>
          <span className="text-sm font-medium text-surface-variant-text tabular-nums">
            {listings.length} résultat{listings.length > 1 ? "s" : ""} disponible
            {listings.length > 1 ? "s" : ""}
          </span>
        </div>

        {/* Search & Filter Pills */}
        <ExplorerFilters
          categories={categories}
          locations={locations}
          initialQ={q}
          initialIsland={island}
          initialCity={city}
          initialCategory={category}
          initialType={type}
          initialVerified={verified}
        />

        {/* Direct-Sold Category Banner (Zero 3rd-party scripts, shown only when active) */}
        {categoryBanner ? <SponsoredBanner banner={categoryBanner} /> : null}

        {/* Error State */}
        {error ? (
          <section className="rounded-[28px] border border-outline-variant bg-white p-8 text-center">
            <p className="text-base font-medium text-error-red">{error}</p>
          </section>
        ) : listings.length === 0 ? (
          /* Empty State (Stitch parity) */
          <section className="flex flex-col items-center gap-4 rounded-[32px] border border-outline-variant bg-white p-8 text-center md:p-12">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-ice-blue text-[#111111]">
              <SearchX className="h-8 w-8" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
              Aucun résultat trouvé pour cette recherche
            </h2>
            <p className="max-w-md text-base text-surface-variant-text">
              Essayez une autre île ou ville, ou publiez directement votre besoin
              pour que la communauté vous réponde.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/publier"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-electric-lime px-6 text-base font-semibold text-charcoal-deep"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
                <span>Publier une fiche gratuite</span>
              </Link>
              <Link
                href="/explorer"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-outline-variant bg-white px-5 text-base font-medium text-[#111111] hover:bg-ice-blue"
              >
                Réinitialiser les filtres
              </Link>
            </div>
          </section>
        ) : (
          /* Unified Single-DOM Responsive List (Cards on mobile, 12-col table rows on desktop — ~50% lighter SSR HTML for 3G) */
          <section
            aria-label="Liste des résultats"
            className="overflow-hidden rounded-[28px] border border-outline-variant bg-white"
          >
            {/* Desktop Column Header */}
            <div
              aria-hidden="true"
              className="hidden grid-cols-12 items-center gap-4 border-b border-outline-variant bg-ice-blue px-6 py-4 text-sm font-medium text-surface-variant-text lg:grid"
            >
              <div className="col-span-4">Professionnel / Annonce</div>
              <div className="col-span-1">Île</div>
              <div className="col-span-2">Ville &amp; Repère</div>
              <div className="col-span-2">Tarif / Statut</div>
              <div className="col-span-3 text-right">Contact direct</div>
            </div>

            <div className="divide-y divide-outline-variant">
              {listings.map((listing) => {
                const islandShort =
                  ISLANDS.find((i) => i.code === listing.location.island)
                    ?.shortLabel ?? listing.location.island;
                const firstImage = listing.image_urls[0];
                const isSponsored = isActivelyFeatured(listing);

                return (
                  <article
                    key={listing.id}
                    className={cn(
                      "flex flex-col gap-3.5 p-4 transition-colors duration-150 lg:grid lg:grid-cols-12 lg:items-center lg:gap-4 lg:px-6 lg:py-4",
                      isSponsored || listing.is_verified
                        ? "bg-soft-lime lg:hover:bg-[#ecff8a]"
                        : "bg-white lg:hover:bg-ice-blue/50",
                    )}
                  >
                    {/* Identity & Thumbnail */}
                    <Link
                      href={`/fiche/${listing.slug}`}
                      className="flex items-start gap-3.5 lg:col-span-4 lg:items-center"
                    >
                      {firstImage ? (
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-ice-blue lg:h-14 lg:w-14">
                          <Image
                            src={firstImage}
                            alt={listing.title}
                            fill
                            sizes="(max-width: 1023px) 80px, 56px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <span className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-deep-charcoal text-electric-lime lg:h-14 lg:w-14">
                          <CategoryIcon
                            name={listing.category.icon_name}
                            className="h-8 w-8 lg:h-6 lg:w-6"
                          />
                        </span>
                      )}

                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        {/* Mobile badges + price row */}
                        <div className="flex flex-wrap items-center justify-between gap-1.5 lg:hidden">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {isSponsored ? (
                              <span className="inline-flex items-center rounded-full bg-deep-charcoal px-2.5 py-0.5 text-xs font-semibold text-electric-lime">
                                Sponsorisé
                              </span>
                            ) : null}
                            {listing.is_verified ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-electric-lime px-2.5 py-0.5 text-xs font-semibold text-charcoal-deep">
                                <BadgeCheck
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                PRO VÉRIFIÉ
                              </span>
                            ) : null}
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-xs font-medium",
                                isSponsored || listing.is_verified
                                  ? "bg-white text-[#111111]"
                                  : "bg-sky-wash text-[#111111]",
                              )}
                            >
                              {islandShort}
                            </span>
                          </div>

                          {listing.price_kmf !== null ? (
                            <span className="text-sm font-semibold text-[#111111] tabular-nums">
                              {formatKmfPrice(listing.price_kmf)}
                            </span>
                          ) : null}
                        </div>

                        <h2 className="truncate text-lg font-semibold leading-snug text-[#111111] lg:text-base">
                          {listing.title}
                        </h2>
                        <p className="text-sm text-surface-variant-text lg:hidden">
                          {listing.location.city}
                          {listing.landmark ? ` · ${listing.landmark}` : ""}
                        </p>
                        <p className="hidden truncate text-sm font-medium text-surface-variant-text lg:block">
                          {listing.category.name_fr}
                        </p>
                      </div>
                    </Link>

                    {/* Desktop Island Column */}
                    <div className="hidden lg:col-span-1 lg:block">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-3 py-1 text-xs font-medium",
                          listing.is_verified
                            ? "bg-white text-[#111111]"
                            : "bg-sky-wash text-[#111111]",
                        )}
                      >
                        {islandShort}
                      </span>
                    </div>

                    {/* Desktop City & Landmark Column */}
                    <div className="hidden text-sm text-[#111111] lg:col-span-2 lg:block">
                      <span className="font-medium">
                        {listing.location.city}
                      </span>
                      {listing.landmark ? (
                        <span className="text-surface-variant-text">
                          {" "}
                          · {listing.landmark}
                        </span>
                      ) : null}
                    </div>

                    {/* Desktop Price / Sponsored / Verified Status Column */}
                    <div className="hidden lg:col-span-2 lg:flex lg:flex-wrap lg:items-center lg:gap-1.5">
                      {isSponsored ? (
                        <span className="inline-flex items-center rounded-full bg-deep-charcoal px-3 py-1 text-xs font-semibold text-electric-lime">
                          Sponsorisé
                        </span>
                      ) : null}
                      {listing.is_verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-electric-lime px-3 py-1 text-xs font-semibold text-charcoal-deep">
                          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          PRO VÉRIFIÉ
                        </span>
                      ) : listing.price_kmf !== null ? (
                        <span className="text-base font-semibold text-[#111111] tabular-nums">
                          {formatKmfPrice(listing.price_kmf)}
                        </span>
                      ) : !isSponsored ? (
                        <span className="text-sm text-surface-variant-text">
                          {listing.category.name_fr}
                        </span>
                      ) : null}
                    </div>

                    {/* Contact Actions (Mobile 2-col full width / Desktop right aligned) */}
                    <div className="grid grid-cols-2 gap-2.5 lg:col-span-3 lg:flex lg:items-center lg:justify-end lg:gap-2">
                      {listing.has_whatsapp ? (
                        <RevealContactButton
                          listingId={listing.id}
                          channel="whatsapp"
                          label="WhatsApp"
                          className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 lg:w-auto"
                        />
                      ) : (
                        <Link
                          href={`/fiche/${listing.slug}`}
                          className="inline-flex min-h-12 items-center justify-center rounded-full bg-deep-charcoal px-4 text-sm font-semibold text-white lg:hidden"
                        >
                          Voir la fiche
                        </Link>
                      )}
                      <RevealContactButton
                        listingId={listing.id}
                        channel="phone"
                        label="Appeler"
                        className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 text-sm font-semibold text-[#111111] hover:bg-ice-blue lg:w-auto"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
