"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PajkomAppIcon } from "@/components/ui/PajkomLogo";
import type { PublishedListingSummary } from "@/lib/actions/listings";
import { buildWhatsAppUrl, displayPhoneNumber } from "@/lib/utils";

interface PublishSuccessProps {
  listing: PublishedListingSummary;
  siteUrl: string;
}

export function PublishSuccess({ listing, siteUrl }: PublishSuccessProps) {
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : siteUrl.replace(/\/$/, "");
  const listingUrl = `${origin}/fiche/${listing.slug}`;
  const managePath = `/gerer/${listing.editToken}`;
  const manageUrl = `${origin}${managePath}`;

  const shareText = `Bonjour ! Retrouvez ma fiche "${listing.title}" (${listing.city}) sur Pajkom : ${listingUrl}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const saveSelfUrl = buildWhatsAppUrl(
    listing.phoneNumber,
    `Mon lien de gestion Pajkom pour "${listing.title}" (à garder précieusement) : ${manageUrl}`,
  );

  async function handleCopyManageLink() {
    try {
      await navigator.clipboard.writeText(manageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  }

  const isPendingReview = listing.status === "pending";

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      <SiteHeader activeTab="none" />

      {/* Sub-bar matching Stitch ConfirmationPublicationDesktop */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-4 pb-2 md:px-6">
        <Link
          href="/explorer"
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-sun-gold-soft md:px-5"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
          <span className="hidden sm:inline">Retour à l&apos;annuaire</span>
          <span className="sm:hidden">Annuaire</span>
        </Link>

        <span className="rounded-full bg-sun-gold-soft px-3.5 py-1.5 text-xs font-semibold text-charcoal-deep">
          Confirmation de publication
        </span>
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-start gap-5 px-4 py-6 md:px-6 md:py-10 lg:grid-cols-12 lg:gap-6"
      >
        {/* Left 7 cols: Confirmation Bento Card */}
        <section className="flex flex-col items-center gap-5 rounded-[32px] border border-outline-variant bg-white p-6 text-center md:p-8 lg:col-span-7">
          <span
            className={`inline-flex h-16 w-16 items-center justify-center rounded-full ${
              isPendingReview
                ? "bg-sun-gold text-charcoal-deep"
                : "bg-comoros-green text-white"
            }`}
          >
            <MaterialIcon
              name={isPendingReview ? "schedule" : "check"}
              className="text-[32px]"
            />
          </span>

          <div className="flex flex-col gap-1.5">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] md:text-[36px]">
              {isPendingReview
                ? "Fiche envoyée pour validation !"
                : "Bravo, votre fiche est en ligne !"}
            </h1>
            <p className="text-base text-surface-variant-text">
              {isPendingReview
                ? `Merci ! Votre fiche pour ${listing.city} a bien été enregistrée et sera publiée après vérification rapide par l'équipe Pajkom.`
                : `Les habitants de ${listing.city} et des environs peuvent dès maintenant vous contacter.`}
            </p>
            {listing.listingType === "annonce" ? (
              <p className="text-sm font-medium text-surface-variant-text">
                Durée de visibilité : 30 jours après validation (prolongeable
                gratuitement depuis votre lien de gestion).
              </p>
            ) : null}
          </div>

          {/* Preview Mini-Card (Sun Gold Soft #FFF0C9) */}
          <div className="flex w-full items-center gap-4 rounded-[24px] bg-sun-gold-soft p-4 text-left">
            {listing.imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={listing.imageUrl}
                alt={listing.title}
                loading="lazy"
                decoding="async"
                className="h-20 w-20 shrink-0 rounded-2xl object-cover"
              />
            ) : (
              <PajkomAppIcon size={64} className="h-16 w-16 rounded-2xl" />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex rounded-full bg-flag-blue px-2.5 py-0.5 text-xs font-semibold text-flag-blue-ink">
                  {listing.islandLabel} · {listing.city}
                </span>
                {isPendingReview ? (
                  <span className="inline-flex rounded-full bg-warning px-2.5 py-0.5 text-xs font-semibold text-charcoal-deep">
                    En attente de validation
                  </span>
                ) : null}
              </div>
              <p className="mt-1 truncate text-lg font-semibold text-charcoal-deep">
                {listing.title}
              </p>
              <p className="text-sm font-medium text-charcoal-deep/80 tabular-nums">
                {displayPhoneNumber(listing.phoneNumber)}
              </p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex w-full flex-col gap-2.5 sm:flex-row">
            {isPendingReview ? (
              <Link
                href={managePath}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-sun-gold px-6 text-base font-semibold text-charcoal-deep transition-transform hover:scale-[1.01]"
              >
                <MaterialIcon name="key" className="text-[20px]" />
                <span>Gérer ma fiche</span>
              </Link>
            ) : (
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-sun-gold px-6 text-base font-semibold text-charcoal-deep transition-transform hover:scale-[1.01]"
              >
                <MaterialIcon
                  name="share"
                  className="text-[20px] text-whatsapp"
                />
                <span>Partager ma fiche sur WhatsApp</span>
              </a>
            )}

            <Link
              href={isPendingReview ? "/explorer" : `/fiche/${listing.slug}`}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-outline-variant bg-surface-canvas px-6 text-sm font-semibold text-[#111111] transition-colors hover:bg-surface-variant"
            >
              {isPendingReview ? "Explorer l'annuaire" : "Voir ma fiche"}
            </Link>
          </div>
        </section>

        {/* Right 5 cols: Secret Management Link Dark Bento Box */}
        <aside className="flex flex-col gap-4 lg:col-span-5">
          <section className="flex flex-col gap-4 rounded-[32px] bg-deep-charcoal p-6 text-white md:p-7">
            <div className="flex items-center gap-2">
              <MaterialIcon name="key" className="text-[22px] text-sun-gold" />
              <h2 className="text-xl font-semibold text-white">
                Lien de gestion personnel
              </h2>
            </div>

            <p className="text-sm text-dark-surface-variant-text">
              Gardez ce lien secret pour modifier ou supprimer votre fiche plus
              tard, sans mot de passe.
            </p>

            <div className="flex items-center justify-between gap-2 rounded-full bg-charcoal-surface p-1.5 pl-4">
              <span className="truncate text-sm font-medium text-white">
                {managePath}
              </span>
              <button
                type="button"
                onClick={handleCopyManageLink}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-sun-gold px-4 text-sm font-semibold text-charcoal-deep"
              >
                {copied ? (
                  <>
                    <MaterialIcon name="check" className="text-[18px]" />
                    <span>Copié !</span>
                  </>
                ) : (
                  <>
                    <MaterialIcon name="content_copy" className="text-[18px]" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </div>

            <Link
              href={managePath}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/20 text-sm font-semibold text-white transition-colors hover:border-sun-gold hover:text-sun-gold"
            >
              Ouvrir la page de gestion
            </Link>
          </section>

          <div className="flex items-start gap-3 rounded-[28px] border border-outline-variant bg-white p-5">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-flag-blue text-flag-blue-ink">
              <MaterialIcon name="bookmark" className="text-[22px]" />
            </span>
            <div className="flex flex-col gap-2">
              <p className="text-base font-semibold text-[#111111]">
                Astuce rapide
              </p>
              <p className="text-sm text-surface-variant-text">
                Envoyez-vous ce lien par WhatsApp pour le retrouver facilement
                quand vous voulez mettre à jour vos informations.
              </p>
              <a
                href={saveSelfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-fit items-center gap-1.5 text-sm font-semibold text-whatsapp underline underline-offset-4"
              >
                <MaterialIcon name="chat" className="text-[18px]" />
                <span>M&apos;envoyer le lien sur WhatsApp</span>
              </a>
            </div>
          </div>
        </aside>
      </main>

      <SiteFooter />
    </div>
  );
}
