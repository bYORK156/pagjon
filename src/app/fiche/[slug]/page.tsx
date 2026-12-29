import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryIcon } from "@/components/CategoryIcon";
import { AudioPlayer } from "@/components/listing/AudioPlayer";
import { ReportListingModal } from "@/components/listing/ReportListingModal";
import {
  ListingContactButtons,
  ListingContactProvider,
  ListingPhoneRevealBadge,
} from "@/components/listing/RevealContactActions";
import { ShareListingButton } from "@/components/listing/ShareListingButton";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { trackListingViewAction } from "@/lib/actions/metrics";
import { getSiteUrl, ISLANDS, SITE_NAME } from "@/lib/constants";
import { getListingBySlug } from "@/lib/queries/listings";
import {
  cn,
  formatListingPrice,
  getIslandBadgeWashClass,
  isActivelyFeatured,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

interface ListingDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ListingDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);

  if (!listing) {
    return {
      title: "Fiche introuvable",
      description: "Cette fiche n'est plus disponible sur Pajkom.",
    };
  }

  const islandShort =
    ISLANDS.find((i) => i.code === listing.location.island)?.shortLabel ??
    listing.location.island;

  const summary = listing.description
    ? listing.description.slice(0, 155)
    : `${listing.category.name_fr} à ${listing.location.city} (${islandShort})${
        listing.landmark ? ` — ${listing.landmark}` : ""
      }. Contactez directement sur WhatsApp ou par téléphone.`;

  const firstImage = listing.image_urls[0];

  return {
    title: `${listing.title} — ${listing.location.city}`,
    description: summary,
    alternates: {
      canonical: `/fiche/${listing.slug}`,
    },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      url: `${getSiteUrl()}/fiche/${listing.slug}`,
      title: `${listing.title} · ${listing.location.city} | ${SITE_NAME}`,
      description: summary,
      images: firstImage ? [{ url: firstImage }] : undefined,
    },
  };
}

function formatFrenchDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(isoDate));
  } catch {
    return "";
  }
}

export default async function ListingDetailPage({
  params,
}: ListingDetailPageProps) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);

  if (!listing) {
    notFound();
  }

  void trackListingViewAction(listing.id);

  const canonicalUrl = `${getSiteUrl()}/fiche/${listing.slug}`;
  const islandShort =
    ISLANDS.find((i) => i.code === listing.location.island)?.shortLabel ??
    listing.location.island;

  const publishedDate = formatFrenchDate(listing.created_at);
  const firstImage = listing.image_urls[0];
  const isSponsored = isActivelyFeatured(listing);

  const claimMessage = `Bonjour Pajkom, je suis le gérant de « ${listing.title} » (fiche : ${listing.slug}) et je souhaite revendiquer cette fiche.`;
  const claimWhatsAppUrl = `https://wa.me/33629701527?text=${encodeURIComponent(claimMessage)}`;
  const claimMailtoUrl = `mailto:bonjour@pajkom.com?subject=${encodeURIComponent(`Revendication fiche Pajkom : ${listing.title}`)}&body=${encodeURIComponent(claimMessage)}`;

  const typeLabel =
    listing.listing_type === "pro"
      ? "Fiche professionnelle"
      : listing.listing_type === "entraide"
        ? "Entraide"
        : "Petite annonce";

  const backHref =
    listing.listing_type === "annonce"
      ? "/annonces"
      : listing.listing_type === "entraide"
        ? "/entraide"
        : "/pros";

  const backLabel =
    listing.listing_type === "annonce"
      ? "Annonces"
      : listing.listing_type === "entraide"
        ? "Entraide"
        : "Pros";

  const formattedPrice = formatListingPrice(listing);
  const schemaPrice =
    listing.price_currency === "EUR" && listing.price_eur !== null
      ? listing.price_eur
      : listing.price_kmf;
  const schemaCurrency =
    listing.price_currency === "EUR" && listing.price_eur !== null
      ? "EUR"
      : listing.price_kmf !== null
        ? "KMF"
        : undefined;

  const siteUrl = getSiteUrl();
  const listingSchema =
    listing.listing_type === "pro"
      ? {
          "@type": "LocalBusiness",
          "@id": `${canonicalUrl}#business`,
          name: listing.title,
          description:
            listing.description ||
            `${listing.category.name_fr} à ${listing.location.city} (${islandShort})`,
          url: canonicalUrl,
          image: firstImage ? [firstImage] : undefined,
          currenciesAccepted: listing.accepts_eur ? "KMF, EUR" : "KMF",
          address: {
            "@type": "PostalAddress",
            addressLocality: listing.location.city,
            addressRegion: islandShort,
            streetAddress: listing.landmark || undefined,
            addressCountry:
              listing.location.island === "diaspora" ? undefined : "KM",
          },
          areaServed: `${listing.location.city}, ${islandShort}`,
        }
      : {
          "@type": "Offer",
          "@id": `${canonicalUrl}#offer`,
          name: listing.title,
          description:
            listing.description ||
            `${listing.category.name_fr} à ${listing.location.city} (${islandShort})`,
          url: canonicalUrl,
          price: schemaPrice ?? undefined,
          priceCurrency: schemaCurrency,
          availability: "https://schema.org/InStock",
          areaServed: `${listing.location.city}, ${islandShort}`,
        };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      listingSchema,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Accueil",
            item: `${siteUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: backLabel,
            item: `${siteUrl}${backHref}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: listing.category.name_fr,
            item: `${siteUrl}/categorie/${listing.category.slug}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: listing.title,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <ListingContactProvider listingId={listing.id}>
      <div className="flex min-h-screen flex-col bg-surface-canvas pb-20 lg:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <SiteHeader activeTab={listing.listing_type} />

        {/* Contextual Sub-Bar (Retour + Partager) */}
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-4 pb-2 md:px-6">
          <Link
            href={backHref}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-sun-gold-soft md:px-5"
          >
            <MaterialIcon name="arrow_back" className="text-[20px]" />
            <span className="hidden sm:inline">Retour ({backLabel})</span>
            <span className="sm:hidden">Retour</span>
          </Link>

          <span className="text-base font-semibold text-[#111111] lg:hidden">
            {typeLabel}
          </span>

          <ShareListingButton
            title={listing.title}
            text={`${listing.title} — ${listing.location.city} (${islandShort}) sur Pajkom`}
            url={canonicalUrl}
            label="Partager"
          />
        </div>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-start gap-4 px-4 py-2 md:px-6 md:py-4 lg:grid-cols-12 lg:gap-6"
        >
          {/* Left Column (7 cols on desktop): Photo Gallery + Description */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            {firstImage ? (
              <div className="overflow-hidden rounded-[28px] border border-outline-variant bg-white">
                <div className="relative h-60 w-full md:h-96">
                  <Image
                    src={firstImage}
                    alt={listing.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </div>

                {listing.image_urls.length > 1 ? (
                  <div className="grid grid-cols-3 gap-2 p-2">
                    {listing.image_urls.slice(1, 4).map((url, index) => (
                      <div
                        key={url}
                        className="relative h-24 overflow-hidden rounded-2xl bg-surface-canvas"
                      >
                        <Image
                          src={url}
                          alt={`${listing.title} — photo ${index + 2}`}
                          fill
                          sizes="20vw"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex h-48 w-full flex-col items-center justify-center gap-3 rounded-[28px] bg-deep-charcoal text-sun-gold md:h-64">
                <CategoryIcon
                  name={listing.category.icon_name}
                  className="text-[48px]"
                />
                <span className="rounded-full bg-charcoal-surface px-4 py-1 text-sm font-medium text-white">
                  {listing.category.name_fr}
                </span>
              </div>
            )}

            {/* Description & Metadata Card */}
            <section className="order-3 flex flex-col gap-4 rounded-[28px] border border-outline-variant bg-white p-5 md:p-6 lg:order-2">
              <h2 className="text-xl font-semibold tracking-[-0.01em] text-[#111111]">
                À propos du service
              </h2>
              <p className="whitespace-pre-line text-base leading-relaxed text-surface-variant-text">
                {listing.description ||
                  "Contactez directement ce professionnel ou annonceur sur WhatsApp ou par téléphone pour obtenir plus d'informations."}
              </p>

              <div className="flex flex-wrap items-center gap-2 border-t border-outline-variant pt-4">
                {publishedDate ? (
                  <span className="rounded-full bg-surface-canvas px-3 py-1.5 text-xs font-medium text-surface-variant-text">
                    Publié le {publishedDate}
                  </span>
                ) : null}
                <span className="rounded-full bg-surface-canvas px-3 py-1.5 text-xs font-medium text-surface-variant-text tabular-nums">
                  {listing.views_count} vue{listing.views_count > 1 ? "s" : ""}
                </span>
                <ListingPhoneRevealBadge />

                <div className="w-full pt-1 text-center sm:ml-auto sm:w-auto sm:pt-0">
                  <ReportListingModal listingId={listing.id} />
                </div>
              </div>
            </section>
          </div>

          {/* Right Column (5 cols on desktop): Identity, Audio Player & Direct Contact */}
          <aside className="flex flex-col gap-4 lg:col-span-5">
            <section className="flex flex-col gap-4 rounded-[28px] border border-outline-variant bg-white p-5 md:p-6">
              <div className="flex flex-wrap items-center gap-2">
                {isSponsored ? (
                  <span className="inline-flex items-center rounded-full bg-deep-charcoal px-3 py-1 text-xs font-semibold text-sun-gold">
                    Sponsorisé
                  </span>
                ) : null}
                {listing.is_verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-comoros-green px-3 py-1 text-xs font-semibold text-white">
                    <MaterialIcon name="verified" className="text-[14px]" />
                    PRO VÉRIFIÉ
                  </span>
                ) : null}
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    getIslandBadgeWashClass(listing.location.island),
                  )}
                >
                  {listing.category.name_fr} · {islandShort}
                </span>
              </div>

              <div>
                <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] md:text-[34px]">
                  {listing.title}
                </h1>
                {listing.contact_name ? (
                  <p className="mt-1 text-sm font-medium text-surface-variant-text">
                    Contact : {listing.contact_name}
                  </p>
                ) : null}
              </div>

              {formattedPrice || listing.accepts_eur ? (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {formattedPrice ? (
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <p className="text-2xl font-semibold text-[#111111]">
                        {formattedPrice.primary}
                      </p>
                      {formattedPrice.secondary ? (
                        <span className="text-sm font-medium text-surface-variant-text">
                          ({formattedPrice.secondary})
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                  {listing.accepts_eur ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-flag-blue px-3 py-1 text-xs font-semibold text-flag-blue-ink">
                      <MaterialIcon name="euro" className="text-[14px]" />
                      Paiement en € accepté
                    </span>
                  ) : null}
                </div>
              ) : null}

              <div className="flex items-start gap-2.5">
                <MaterialIcon
                  name="location_on"
                  className="mt-0.5 text-[22px] text-surface-variant-text"
                />
                <div>
                  <p className="text-base font-medium text-[#111111]">
                    {listing.location.city}, {islandShort}
                  </p>
                  {listing.landmark ? (
                    <p className="text-base text-surface-variant-text">
                      {listing.landmark}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Desktop inline CTA buttons (anti-scraping reveal) */}
              <ListingContactButtons
                hasWhatsApp={listing.has_whatsapp}
                variant="desktop"
              />
            </section>

            {/* Voice Note Audio Player (shown when audio_url exists) */}
            {listing.audio_url ? (
              <AudioPlayer src={listing.audio_url} />
            ) : null}

            {/* Claim Listing Banner (shown only on unclaimed pre-seeded listings) */}
            {!listing.is_claimed ? (
              <section
                aria-labelledby="claim-listing-title"
                className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-6"
              >
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-flag-blue text-flag-blue-ink">
                    <MaterialIcon name="storefront" className="text-[22px]" />
                  </span>
                  <div>
                    <h2
                      id="claim-listing-title"
                      className="text-base font-semibold text-[#111111]"
                    >
                      Vous êtes le gérant ? Revendiquer cette fiche
                    </h2>
                    <p className="mt-1 text-sm text-surface-variant-text">
                      Cette fiche publique a été pré-remplie par Pajkom.
                      Contactez-nous pour la récupérer et mettre à jour vos
                      informations.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <a
                    href={claimWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-deep-charcoal px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    <MaterialIcon
                      name="chat"
                      className="text-[18px] text-whatsapp"
                    />
                    <span>Revendiquer via WhatsApp</span>
                  </a>
                  <a
                    href={claimMailtoUrl}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-surface-canvas px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-sun-gold-soft"
                  >
                    <MaterialIcon name="mail" className="text-[18px]" />
                    <span>Ou par e-mail (bonjour@pajkom.com)</span>
                  </a>
                </div>
              </section>
            ) : null}
          </aside>
        </main>

        <SiteFooter />

        {/* Mobile Sticky Bottom Action Bar (Stitch signature — 1-click anti-scraping) */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant bg-white p-3 lg:hidden">
          <ListingContactButtons
            hasWhatsApp={listing.has_whatsapp}
            variant="mobile-sticky"
          />
        </div>
      </div>
    </ListingContactProvider>
  );
}
