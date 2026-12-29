import Image from "next/image";
import Link from "next/link";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SponsoredBanner } from "@/components/ads/SponsoredBanner";
import { ExplorerFilters } from "@/components/explorer/ExplorerFilters";
import { RevealContactButton } from "@/components/listing/RevealContactActions";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader, type NavTab } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getSiteUrl, ISLANDS } from "@/lib/constants";
import { buildDirectoryHeading } from "@/lib/directory-metadata";
import { getDirectoryGeoBlock } from "@/lib/geo-content";
import { getActiveBanner } from "@/lib/queries/banners";
import { searchListings } from "@/lib/queries/listings";
import { buildDirectoryUrl } from "@/lib/urls";
import {
  cn,
  formatListingPrice,
  getIslandBadgeWashClass,
  isActivelyFeatured,
} from "@/lib/utils";
import type { IslandCode, ListingType } from "@/types/database";

export interface DirectoryViewProps {
  q?: string;
  island?: IslandCode;
  city?: string;
  category?: string;
  type?: ListingType;
  verified?: boolean;
}

export async function DirectoryView({
  q = "",
  island,
  city = "",
  category = "",
  type,
  verified = false,
}: DirectoryViewProps) {
  const { listings, categories, locations, error } = await searchListings({
    q: q || undefined,
    island,
    city: city || undefined,
    category: category || undefined,
    type,
    verified,
  });

  const activeTab: NavTab =
    type === "annonce"
      ? "annonce"
      : type === "entraide"
        ? "entraide"
        : type === "pro"
          ? "pro"
          : "none";

  const selectedCategoryObj = category
    ? categories.find((c) => c.slug === category)
    : undefined;
  const islandInfo = island
    ? ISLANDS.find((i) => i.code === island)
    : undefined;

  const categoryBanner = await getActiveBanner(
    "category_top",
    selectedCategoryObj?.id ?? null,
  );

  const { heading, subtitle } = buildDirectoryHeading({
    q: q || undefined,
    island,
    city: city || undefined,
    category: category || undefined,
    type,
    verified,
    categories,
    locations,
  });

  const siteUrl = getSiteUrl();
  const currentUrl = `${siteUrl}${buildDirectoryUrl({
    q: q || undefined,
    island,
    city: city || undefined,
    category: category || undefined,
    type,
    verified,
  })}`;

  // Breadcrumb trail for humans & Google / AI crawlers (GEO/SEO)
  const breadcrumbs: Array<{ label: string; href: string }> = [
    { label: "Accueil", href: "/" },
  ];

  if (type === "pro") {
    breadcrumbs.push({ label: "Pros", href: "/pros" });
  } else if (type === "annonce") {
    breadcrumbs.push({ label: "Annonces", href: "/annonces" });
  } else if (type === "entraide") {
    breadcrumbs.push({ label: "Entraide", href: "/entraide" });
  } else if (selectedCategoryObj) {
    breadcrumbs.push({
      label: selectedCategoryObj.name_fr,
      href: `/categorie/${selectedCategoryObj.slug}`,
    });
  } else if (islandInfo) {
    breadcrumbs.push({
      label: islandInfo.label,
      href: `/iles/${islandInfo.code}`,
    });
  } else {
    breadcrumbs.push({ label: "Explorer", href: "/explorer" });
  }

  if (type && selectedCategoryObj) {
    breadcrumbs.push({
      label: selectedCategoryObj.name_fr,
      href: buildDirectoryUrl({ type, category: selectedCategoryObj.slug }),
    });
  }
  if ((type || selectedCategoryObj) && islandInfo) {
    breadcrumbs.push({
      label: islandInfo.shortLabel,
      href: buildDirectoryUrl({
        type,
        category: selectedCategoryObj?.slug,
        island: islandInfo.code,
      }),
    });
  }

  const geoBlock = !q
    ? getDirectoryGeoBlock({
        type,
        island,
        categoryName: selectedCategoryObj?.name_fr,
      })
    : null;

  const graphNodes: Record<string, unknown>[] = [
    {
      "@type": "CollectionPage",
      name: heading,
      description: subtitle,
      url: currentUrl,
      inLanguage: "fr-KM",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((crumb, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: crumb.label,
        item: `${siteUrl}${crumb.href}`,
      })),
    },
  ];

  if (geoBlock && geoBlock.faqs.length > 0) {
    graphNodes.push({
      "@type": "FAQPage",
      mainEntity: geoBlock.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": graphNodes,
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader activeTab={activeTab} />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-4 md:gap-6 md:px-6 md:py-6"
      >
        {/* Human-readable Breadcrumb Navigation */}
        <nav
          aria-label="Fil d'Ariane"
          className="flex flex-wrap items-center gap-1.5 text-sm text-surface-variant-text"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={crumb.href} className="inline-flex items-center gap-1.5">
                {idx > 0 ? <span aria-hidden="true">/</span> : null}
                {isLast ? (
                  <span
                    aria-current="page"
                    className="font-semibold text-[#111111]"
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="font-medium hover:text-[#111111] hover:underline"
                  >
                    {crumb.label}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>

        {/* Heading & Count */}
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] md:text-[36px]">
              {heading}
            </h1>
            <p className="mt-1 text-base text-surface-variant-text">
              {subtitle}
            </p>
          </div>
          <span className="text-sm font-medium text-surface-variant-text tabular-nums">
            {listings.length} résultat{listings.length > 1 ? "s" : ""} disponible
            {listings.length > 1 ? "s" : ""}
          </span>
        </div>

        {/* Search & Filter Pills */}
        <ExplorerFilters
          key={`${type ?? ""}-${island ?? ""}-${city}-${category}-${q}-${verified ? "1" : "0"}`}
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
            <p className="text-base font-medium text-flag-red">{error}</p>
          </section>
        ) : listings.length === 0 ? (
          /* Empty State */
          <section className="flex flex-col items-center gap-4 rounded-[32px] border border-outline-variant bg-white p-8 text-center md:p-12">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-surface-canvas text-[#111111]">
              <MaterialIcon name="search_off" className="text-[32px]" />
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
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sun-gold px-6 text-base font-semibold text-charcoal-deep"
              >
                <MaterialIcon name="add" className="text-[20px]" />
                <span>Publier une fiche gratuite</span>
              </Link>
              <Link
                href="/explorer"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-outline-variant bg-white px-5 text-base font-medium text-[#111111] hover:bg-surface-canvas"
              >
                Réinitialiser les filtres
              </Link>
            </div>
          </section>
        ) : (
          /* Unified Single-DOM Responsive List (Cards on mobile, 12-col table rows on desktop) */
          <section
            aria-label="Liste des résultats"
            className="overflow-hidden rounded-[28px] border border-outline-variant bg-white"
          >
            {/* Desktop Column Header */}
            <div
              aria-hidden="true"
              className="hidden grid-cols-12 items-center gap-4 border-b border-outline-variant bg-surface-canvas px-6 py-4 text-sm font-medium text-surface-variant-text lg:grid"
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
                        ? "bg-sun-gold-soft lg:hover:bg-[#FFE6A3]"
                        : "bg-white lg:hover:bg-surface-canvas/60",
                    )}
                  >
                    {/* Identity & Thumbnail */}
                    <Link
                      href={`/fiche/${listing.slug}`}
                      className="flex items-start gap-3.5 lg:col-span-4 lg:items-center"
                    >
                      {firstImage ? (
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-surface-canvas lg:h-14 lg:w-14">
                          <Image
                            src={firstImage}
                            alt={listing.title}
                            fill
                            sizes="(max-width: 1023px) 80px, 56px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <span className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-deep-charcoal text-sun-gold lg:h-14 lg:w-14">
                          <CategoryIcon
                            name={listing.category.icon_name}
                            className="text-[28px] lg:text-[22px]"
                          />
                        </span>
                      )}

                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        {/* Mobile badges + price row */}
                        <div className="flex flex-wrap items-center justify-between gap-1.5 lg:hidden">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {isSponsored ? (
                              <span className="inline-flex items-center rounded-full bg-deep-charcoal px-2.5 py-0.5 text-xs font-semibold text-sun-gold">
                                Sponsorisé
                              </span>
                            ) : null}
                            {listing.is_verified ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-comoros-green px-2.5 py-0.5 text-xs font-semibold text-white">
                                <MaterialIcon
                                  name="verified"
                                  className="text-[14px]"
                                />
                                PRO VÉRIFIÉ
                              </span>
                            ) : null}
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                getIslandBadgeWashClass(listing.location.island),
                              )}
                            >
                              {islandShort}
                            </span>
                          </div>

                          {(() => {
                            const formattedPrice = formatListingPrice(listing);
                            return formattedPrice ? (
                              <span className="inline-flex items-baseline gap-1 text-sm font-semibold text-[#111111] tabular-nums">
                                <span>{formattedPrice.primary}</span>
                                {formattedPrice.secondary ? (
                                  <span className="text-xs font-normal text-surface-variant-text">
                                    ({formattedPrice.secondary})
                                  </span>
                                ) : null}
                              </span>
                            ) : listing.accepts_eur ? (
                              <span className="rounded-full bg-flag-blue px-2 py-0.5 text-[11px] font-semibold text-flag-blue-ink">
                                € accepté
                              </span>
                            ) : null;
                          })()}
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
                      <Link
                        href={`/iles/${listing.location.island}`}
                        className={cn(
                          "inline-flex rounded-full px-3 py-1 text-xs font-semibold hover:opacity-85",
                          getIslandBadgeWashClass(listing.location.island),
                        )}
                      >
                        {islandShort}
                      </Link>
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
                        <span className="inline-flex items-center rounded-full bg-deep-charcoal px-3 py-1 text-xs font-semibold text-sun-gold">
                          Sponsorisé
                        </span>
                      ) : null}
                      {(() => {
                        const formattedPrice = formatListingPrice(listing);
                        if (listing.is_verified) {
                          return (
                            <>
                              <span className="inline-flex items-center gap-1 rounded-full bg-comoros-green px-3 py-1 text-xs font-semibold text-white">
                                <MaterialIcon name="verified" className="text-[14px]" />
                                PRO VÉRIFIÉ
                              </span>
                              {listing.accepts_eur ? (
                                <span className="inline-flex items-center rounded-full bg-flag-blue px-2.5 py-0.5 text-[11px] font-semibold text-flag-blue-ink">
                                  € accepté
                                </span>
                              ) : null}
                            </>
                          );
                        }
                        if (formattedPrice) {
                          return (
                            <div className="flex flex-col">
                              <span className="text-base font-semibold text-[#111111] tabular-nums">
                                {formattedPrice.primary}
                              </span>
                              {formattedPrice.secondary ? (
                                <span className="text-xs text-surface-variant-text tabular-nums">
                                  {formattedPrice.secondary}
                                </span>
                              ) : null}
                              {listing.accepts_eur ? (
                                <span className="mt-0.5 w-fit rounded-full bg-flag-blue px-2 py-0.5 text-[11px] font-semibold text-flag-blue-ink">
                                  € accepté
                                </span>
                              ) : null}
                            </div>
                          );
                        }
                        if (listing.accepts_eur) {
                          return (
                            <span className="inline-flex items-center rounded-full bg-flag-blue px-2.5 py-0.5 text-xs font-semibold text-flag-blue-ink">
                              Paiement € accepté
                            </span>
                          );
                        }
                        if (!isSponsored) {
                          return (
                            <Link
                              href={`/categorie/${listing.category.slug}`}
                              className="text-sm text-surface-variant-text hover:underline"
                            >
                              {listing.category.name_fr}
                            </Link>
                          );
                        }
                        return null;
                      })()}
                    </div>

                    {/* Contact Actions */}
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
                        className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 text-sm font-semibold text-[#111111] hover:bg-surface-canvas lg:w-auto"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Discreet Factual GEO & Local FAQ Block (SEO/AI Citability) */}
        {geoBlock ? (
          <section
            aria-labelledby="geo-guide-heading"
            className="mt-2 flex flex-col gap-4 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7"
          >
            <div className="flex flex-col gap-2">
              <h2
                id="geo-guide-heading"
                className="text-xl font-semibold tracking-[-0.01em] text-[#111111]"
              >
                {geoBlock.title}
              </h2>
              <p className="text-sm leading-relaxed text-surface-variant-text md:text-base">
                {geoBlock.summary}
              </p>
            </div>

            <ul className="grid grid-cols-1 gap-2 text-sm text-[#111111] md:grid-cols-3">
              {geoBlock.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 rounded-2xl bg-surface-canvas p-3"
                >
                  <MaterialIcon
                    name="check_circle"
                    className="mt-0.5 shrink-0 text-[18px] text-comoros-green"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-1 gap-3 border-t border-outline-variant pt-4 md:grid-cols-2">
              {geoBlock.faqs.map((faq) => (
                <div key={faq.question} className="flex flex-col gap-1">
                  <h3 className="text-sm font-semibold text-[#111111]">
                    {faq.question}
                  </h3>
                  <p className="text-sm leading-relaxed text-surface-variant-text">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}
