import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  MessageCircle,
  Phone,
  Plus,
  SearchX,
} from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ExplorerFilters } from "@/components/explorer/ExplorerFilters";
import { ContactActionLink } from "@/components/listing/ContactActionLink";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader, type NavTab } from "@/components/layout/SiteHeader";
import { ISLANDS } from "@/lib/constants";
import { searchListings } from "@/lib/queries/listings";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  cn,
  displayPhoneNumber,
  formatKmfPrice,
} from "@/lib/utils";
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
  const category =
    typeof params.category === "string" ? params.category.trim() : "";
  const type =
    typeof params.type === "string" && VALID_TYPES.has(params.type as ListingType)
      ? (params.type as ListingType)
      : undefined;
  const verified = params.verified === "1" || params.verified === "true";

  const { listings, categories, error } = await searchListings({
    q: q || undefined,
    island,
    category: category || undefined,
    type,
    verified,
  });

  const activeTab: NavTab = type ?? "explorer";
  const islandLabel = island
    ? ISLANDS.find((i) => i.code === island)?.shortLabel
    : null;
  const categoryLabel = category
    ? categories.find((c) => c.slug === category)?.name_fr
    : null;

  const heading = q
    ? `Résultats pour « ${q} »`
    : categoryLabel
      ? categoryLabel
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

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-4 md:gap-6 md:px-6 md:py-6">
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
          initialQ={q}
          initialIsland={island}
          initialCategory={category}
          initialType={type}
          initialVerified={verified}
        />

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
              Essayez une autre île ou publiez directement votre besoin pour que
              la communauté vous réponde.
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
          <>
            {/* Mobile Card Stack (Stitch ExplorerResultats.html) */}
            <section className="divide-y divide-outline-variant overflow-hidden rounded-[28px] border border-outline-variant bg-white lg:hidden">
              {listings.map((listing) => {
                const waMessage = `Bonjour, j'ai vu votre fiche "${listing.title}" sur Pajkom.`;
                const islandShort =
                  ISLANDS.find((i) => i.code === listing.location.island)
                    ?.shortLabel ?? listing.location.island;
                const firstImage = listing.image_urls[0];

                return (
                  <article
                    key={listing.id}
                    className={cn(
                      "flex flex-col gap-3.5 p-4",
                      listing.is_verified ? "bg-soft-lime" : "bg-white",
                    )}
                  >
                    <Link
                      href={`/fiche/${listing.slug}`}
                      className="flex items-start gap-3.5"
                    >
                      {firstImage ? (
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-ice-blue">
                          <Image
                            src={firstImage}
                            alt={listing.title}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <span className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-deep-charcoal text-electric-lime">
                          <CategoryIcon
                            name={listing.category.icon_name}
                            className="h-8 w-8"
                          />
                        </span>
                      )}

                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {listing.is_verified ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-electric-lime px-2.5 py-0.5 text-xs font-semibold text-charcoal-deep">
                                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                PRO VÉRIFIÉ
                              </span>
                            ) : null}
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-xs font-medium",
                                listing.is_verified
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

                        <h2 className="text-lg font-semibold leading-snug text-[#111111]">
                          {listing.title}
                        </h2>
                        <p className="text-sm text-surface-variant-text">
                          {listing.location.city}
                          {listing.landmark ? ` · ${listing.landmark}` : ""}
                        </p>
                      </div>
                    </Link>

                    <div className="grid grid-cols-2 gap-2.5">
                      {listing.has_whatsapp ? (
                        <ContactActionLink
                          listingId={listing.id}
                          href={buildWhatsAppUrl(listing.phone_number, waMessage)}
                          external
                          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-sm font-semibold text-white"
                        >
                          <MessageCircle
                            className="h-4 w-4 text-whatsapp"
                            aria-hidden="true"
                          />
                          <span>WhatsApp</span>
                        </ContactActionLink>
                      ) : (
                        <Link
                          href={`/fiche/${listing.slug}`}
                          className="inline-flex min-h-12 items-center justify-center rounded-full bg-deep-charcoal px-4 text-sm font-semibold text-white"
                        >
                          Voir la fiche
                        </Link>
                      )}
                      <ContactActionLink
                        listingId={listing.id}
                        href={buildTelUrl(listing.phone_number)}
                        className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 text-sm font-semibold text-[#111111]"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        <span>Appeler</span>
                      </ContactActionLink>
                    </div>
                  </article>
                );
              })}
            </section>

            {/* Desktop Comparison Table (Stitch ExplorerResultatsDesktop.html) */}
            <section className="hidden overflow-hidden rounded-[28px] border border-outline-variant bg-white lg:block">
              <table className="w-full border-collapse text-left">
                <thead className="border-b border-outline-variant bg-ice-blue">
                  <tr>
                    <th className="px-6 py-4 text-sm font-medium text-surface-variant-text">
                      Professionnel / Annonce
                    </th>
                    <th className="px-4 py-4 text-sm font-medium text-surface-variant-text">
                      Île
                    </th>
                    <th className="px-4 py-4 text-sm font-medium text-surface-variant-text">
                      Ville &amp; Repère local
                    </th>
                    <th className="px-4 py-4 text-sm font-medium text-surface-variant-text">
                      Tarif / Statut
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-medium text-surface-variant-text">
                      Contact direct
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {listings.map((listing) => {
                    const waMessage = `Bonjour, j'ai vu votre fiche "${listing.title}" sur Pajkom.`;
                    const islandShort =
                      ISLANDS.find((i) => i.code === listing.location.island)
                        ?.shortLabel ?? listing.location.island;
                    const firstImage = listing.image_urls[0];

                    return (
                      <tr
                        key={listing.id}
                        className={cn(
                          "transition-colors duration-150",
                          listing.is_verified
                            ? "bg-soft-lime hover:bg-[#ecff8a]"
                            : "bg-white hover:bg-ice-blue/50",
                        )}
                      >
                        <td className="px-6 py-4">
                          <Link
                            href={`/fiche/${listing.slug}`}
                            className="flex items-center gap-3.5"
                          >
                            {firstImage ? (
                              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-ice-blue">
                                <Image
                                  src={firstImage}
                                  alt={listing.title}
                                  fill
                                  sizes="56px"
                                  className="object-cover"
                                />
                              </div>
                            ) : (
                              <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-deep-charcoal text-electric-lime">
                                <CategoryIcon
                                  name={listing.category.icon_name}
                                  className="h-6 w-6"
                                />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold text-[#111111]">
                                {listing.title}
                              </p>
                              <p className="text-sm font-medium text-surface-variant-text tabular-nums">
                                {displayPhoneNumber(listing.phone_number)}
                              </p>
                            </div>
                          </Link>
                        </td>

                        <td className="px-4 py-4">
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
                        </td>

                        <td className="px-4 py-4 text-sm text-[#111111]">
                          <span className="font-medium">
                            {listing.location.city}
                          </span>
                          {listing.landmark ? (
                            <span className="text-surface-variant-text">
                              {" "}
                              · {listing.landmark}
                            </span>
                          ) : null}
                        </td>

                        <td className="px-4 py-4">
                          {listing.is_verified ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-electric-lime px-3 py-1 text-xs font-semibold text-charcoal-deep">
                              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              PRO VÉRIFIÉ
                            </span>
                          ) : listing.price_kmf !== null ? (
                            <span className="text-base font-semibold text-[#111111] tabular-nums">
                              {formatKmfPrice(listing.price_kmf)}
                            </span>
                          ) : (
                            <span className="text-sm text-surface-variant-text">
                              {listing.category.name_fr}
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {listing.has_whatsapp ? (
                              <ContactActionLink
                                listingId={listing.id}
                                href={buildWhatsAppUrl(
                                  listing.phone_number,
                                  waMessage,
                                )}
                                external
                                className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                              >
                                <MessageCircle
                                  className="h-4 w-4 text-whatsapp"
                                  aria-hidden="true"
                                />
                                <span>WhatsApp</span>
                              </ContactActionLink>
                            ) : null}
                            <ContactActionLink
                              listingId={listing.id}
                              href={buildTelUrl(listing.phone_number)}
                              className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 text-sm font-semibold text-[#111111] hover:bg-ice-blue"
                            >
                              <Phone className="h-4 w-4" aria-hidden="true" />
                              <span>Appeler</span>
                            </ContactActionLink>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
