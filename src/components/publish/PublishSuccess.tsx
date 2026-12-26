"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  Copy,
  KeyRound,
  Share2,
} from "lucide-react";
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
    <div className="flex min-h-screen flex-col bg-ice-blue">
      {/* Header matching Stitch ConfirmationPublicationDesktop */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-4 pb-2 md:px-6 md:pt-6 md:pb-4">
        <Link href="/" className="inline-flex shrink-0 items-center gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-electric-lime text-xl font-bold tracking-tight text-charcoal-deep">
            P
          </span>
          <span className="text-xl font-semibold tracking-[-0.02em] text-[#111111]">
            Pajkom
          </span>
        </Link>

        <Link
          href="/explorer"
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-soft-lime md:px-5"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Retour à l&apos;annuaire</span>
          <span className="sm:hidden">Annuaire</span>
        </Link>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-start gap-5 px-4 py-6 md:px-6 md:py-10 lg:grid-cols-12 lg:gap-6"
      >
        {/* Left 7 cols: Confirmation Bento Card */}
        <section className="flex flex-col items-center gap-5 rounded-[32px] border border-outline-variant bg-white p-6 text-center md:p-8 lg:col-span-7">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-electric-lime text-charcoal-deep">
            {isPendingReview ? (
              <Clock className="h-8 w-8" aria-hidden="true" />
            ) : (
              <Check className="h-9 w-9" aria-hidden="true" />
            )}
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

          {/* Preview Mini-Card (Soft Lime) */}
          <div className="flex w-full items-center gap-4 rounded-[24px] bg-soft-lime p-4 text-left">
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
              <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-deep-charcoal text-2xl font-bold text-electric-lime">
                P
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-[#111111]">
                  {listing.city} · {listing.islandLabel}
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
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-electric-lime px-6 text-base font-semibold text-charcoal-deep transition-transform hover:scale-[1.01]"
              >
                <KeyRound className="h-5 w-5" aria-hidden="true" />
                <span>Gérer ma fiche</span>
              </Link>
            ) : (
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-electric-lime px-6 text-base font-semibold text-charcoal-deep transition-transform hover:scale-[1.01]"
              >
                <Share2 className="h-5 w-5 text-whatsapp" aria-hidden="true" />
                <span>Partager ma fiche sur WhatsApp</span>
              </a>
            )}

            <Link
              href={isPendingReview ? "/explorer" : `/fiche/${listing.slug}`}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-outline-variant bg-ice-blue px-6 text-sm font-semibold text-[#111111] transition-colors hover:bg-sky-wash"
            >
              {isPendingReview ? "Explorer l'annuaire" : "Voir ma fiche"}
            </Link>
          </div>
        </section>

        {/* Right 5 cols: Secret Management Link Dark Bento Box */}
        <aside className="flex flex-col gap-4 lg:col-span-5">
          <section className="flex flex-col gap-4 rounded-[32px] bg-deep-charcoal p-6 text-white md:p-7">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-electric-lime" aria-hidden="true" />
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
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-electric-lime px-4 text-sm font-semibold text-charcoal-deep"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copié !</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </div>

            <Link
              href={managePath}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/20 text-sm font-semibold text-white transition-colors hover:border-electric-lime hover:text-electric-lime"
            >
              Ouvrir la page de gestion
            </Link>
          </section>

          <div className="flex items-start gap-3 rounded-[28px] border border-outline-variant bg-white p-5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-wash text-[#111111]">
              <Bookmark className="h-5 w-5" aria-hidden="true" />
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
                className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-whatsapp underline underline-offset-4"
              >
                <span>M&apos;envoyer le lien sur WhatsApp</span>
              </a>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
