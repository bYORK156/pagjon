import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { AudioPlayer } from "@/components/listing/AudioPlayer";
import { ContactActionLink } from "@/components/listing/ContactActionLink";
import { ReportListingModal } from "@/components/listing/ReportListingModal";
import { ShareListingButton } from "@/components/listing/ShareListingButton";
import { trackListingViewAction } from "@/lib/actions/metrics";
import { ISLANDS, SITE_NAME } from "@/lib/constants";
import { getListingBySlug } from "@/lib/queries/listings";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  displayPhoneNumber,
  formatKmfPrice,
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
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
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

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const canonicalUrl = `${siteUrl.replace(/\/$/, "")}/fiche/${listing.slug}`;
  const islandShort =
    ISLANDS.find((i) => i.code === listing.location.island)?.shortLabel ??
    listing.location.island;

  const waMessage = `Bonjour, j'ai vu votre fiche "${listing.title}" sur Pajkom (${canonicalUrl}).`;
  const waUrl = buildWhatsAppUrl(listing.phone_number, waMessage);
  const telUrl = buildTelUrl(listing.phone_number);
  const publishedDate = formatFrenchDate(listing.created_at);
  const firstImage = listing.image_urls[0];

  const typeLabel =
    listing.listing_type === "pro"
      ? "Fiche professionnelle"
      : listing.listing_type === "entraide"
        ? "Entraide"
        : "Petite annonce";

  return (
    <div className="flex min-h-screen flex-col bg-ice-blue pb-28 lg:pb-12">
      {/* Contextual Header (Stitch Mobile + Desktop Parity) */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-4 pb-2 md:px-6 md:pt-6 md:pb-4">
        <Link
          href="/explorer"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-outline-variant bg-white px-3.5 text-sm font-medium text-[#111111] transition-colors hover:bg-soft-lime md:px-5"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">Retour aux résultats</span>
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
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-start gap-4 px-4 py-2 md:px-6 md:py-4 lg:grid-cols-12 lg:gap-6">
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
                      className="relative h-24 overflow-hidden rounded-2xl bg-ice-blue"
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
            <div className="flex h-48 w-full flex-col items-center justify-center gap-3 rounded-[28px] bg-deep-charcoal text-electric-lime md:h-64">
              <CategoryIcon
                name={listing.category.icon_name}
                className="h-14 w-14"
              />
              <span className="rounded-full bg-charcoal-surface px-4 py-1 text-sm font-medium text-white">
                {listing.category.name_fr}
              </span>
            </div>
          )}

          {/* Description & Metadata Card (visible after identity on mobile, below photo on desktop) */}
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
                <span className="rounded-full bg-ice-blue px-3 py-1 text-xs font-medium text-surface-variant-text">
                  Publié le {publishedDate}
                </span>
              ) : null}
              <span className="rounded-full bg-ice-blue px-3 py-1 text-xs font-medium text-surface-variant-text tabular-nums">
                {listing.views_count} vue{listing.views_count > 1 ? "s" : ""}
              </span>
              <span className="rounded-full bg-ice-blue px-3 py-1 text-xs font-medium text-surface-variant-text tabular-nums">
                {displayPhoneNumber(listing.phone_number)}
              </span>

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
              {listing.is_verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-electric-lime px-3 py-1 text-xs font-semibold text-charcoal-deep">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  PRO VÉRIFIÉ
                </span>
              ) : null}
              <span className="rounded-full bg-sky-wash px-3 py-1 text-xs font-medium text-[#111111]">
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

            {listing.price_kmf !== null ? (
              <p className="text-2xl font-semibold text-[#111111] tabular-nums">
                {formatKmfPrice(listing.price_kmf)}
              </p>
            ) : null}

            <div className="flex items-start gap-2.5">
              <MapPin
                className="mt-0.5 h-5 w-5 shrink-0 text-surface-variant-text"
                aria-hidden="true"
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

            {/* Desktop inline CTA buttons */}
            <div className="hidden grid-cols-2 gap-3 pt-2 lg:grid">
              {listing.has_whatsapp ? (
                <ContactActionLink
                  listingId={listing.id}
                  href={waUrl}
                  external
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-electric-lime px-4 text-base font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.02]"
                >
                  <MessageCircle
                    className="h-5 w-5 text-whatsapp"
                    aria-hidden="true"
                  />
                  <span>WhatsApp</span>
                </ContactActionLink>
              ) : null}
              <ContactActionLink
                listingId={listing.id}
                href={telUrl}
                className={
                  listing.has_whatsapp
                    ? "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-deep-charcoal px-4 text-base font-semibold text-white transition-opacity hover:opacity-90"
                    : "col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-deep-charcoal px-4 text-base font-semibold text-white transition-opacity hover:opacity-90"
                }
              >
                <Phone className="h-5 w-5" aria-hidden="true" />
                <span>Appeler</span>
              </ContactActionLink>
            </div>
          </section>

          {/* Voice Note Audio Player (shown when audio_url exists) */}
          {listing.audio_url ? (
            <AudioPlayer src={listing.audio_url} />
          ) : null}
        </aside>
      </main>

      {/* Mobile Sticky Bottom Action Bar (Stitch signature) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant bg-white p-3 lg:hidden">
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-2.5">
          {listing.has_whatsapp ? (
            <ContactActionLink
              listingId={listing.id}
              href={waUrl}
              external
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-electric-lime px-4 text-base font-semibold text-charcoal-deep"
            >
              <MessageCircle
                className="h-5 w-5 text-whatsapp"
                aria-hidden="true"
              />
              <span>WhatsApp</span>
            </ContactActionLink>
          ) : null}
          <ContactActionLink
            listingId={listing.id}
            href={telUrl}
            className={
              listing.has_whatsapp
                ? "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-deep-charcoal px-4 text-base font-semibold text-white"
                : "col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-deep-charcoal px-4 text-base font-semibold text-white"
            }
          >
            <Phone className="h-5 w-5" aria-hidden="true" />
            <span>Appeler</span>
          </ContactActionLink>
        </div>
      </div>
    </div>
  );
}
