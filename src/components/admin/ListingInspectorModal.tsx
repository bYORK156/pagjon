"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  adminUpdateListingDetailsAction,
  approveListingAction,
  deleteListingByAdminAction,
  extendListingExpirationAction,
  markListingClaimedAction,
  setListingFeaturedAction,
  setListingStatusAction,
  toggleVerifyListingAction,
} from "@/lib/actions/admin";
import {
  cn,
  displayPhoneNumber,
  formatListingPrice,
  getIslandBadgeWashClass,
  isActivelyFeatured,
} from "@/lib/utils";
import type { AdminListingItem, AdminReportItem } from "./types";

interface ListingInspectorModalProps {
  listing: AdminListingItem | null;
  linkedReports: AdminReportItem[];
  isPending: boolean;
  onClose: () => void;
  onRunAction: (
    fn: () => Promise<{ success: boolean; message: string }>,
    closeAfter?: boolean,
  ) => void;
}

const SUSPICIOUS_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /western\s*union|moneygram|ria\s*transfert/i,
    reason: "Mention d'un transfert d'argent non traçable (Western Union / MoneyGram)",
  },
  {
    pattern: /bitcoin|usdt|crypto|binance|forex|investissement\s+garanti/i,
    reason: "Mention de crypto-actifs ou rendement financier suspect",
  },
  {
    pattern: /code\s*sms|mot\s*de\s*passe|carte\s*bancaire|cvv/i,
    reason: "Demande potentielle de données sensibles ou bancaires",
  },
  {
    pattern: /arme|drogue|cannabis|faux\s*passeport|faux\s*billet/i,
    reason: "Contenu potentiellement illicite détecté",
  },
  {
    pattern: /https?:\/\/\S+/i,
    reason: "Lien externe présent dans le texte (à vérifier manuellement)",
  },
];

function evaluateListingSafety(
  listing: AdminListingItem,
  reportsCount: number,
): {
  level: "safe" | "watch" | "high";
  label: string;
  flags: string[];
} {
  const flags: string[] = [];
  const text = `${listing.title} ${listing.description ?? ""} ${listing.landmark ?? ""}`;

  if (reportsCount > 0) {
    flags.push(`${reportsCount} signalement(s) ouvert(s) sur cette fiche`);
  }

  for (const rule of SUSPICIOUS_PATTERNS) {
    if (rule.pattern.test(text)) {
      flags.push(rule.reason);
    }
  }

  if (!listing.description || listing.description.trim().length < 15) {
    flags.push("Description absente ou très courte (< 15 caractères)");
  }

  if (listing.image_urls.length === 0 && !listing.audio_url) {
    flags.push("Aucun média joint (ni photo, ni note vocale)");
  }

  const digits = listing.phone_number.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    flags.push("Format de numéro de téléphone inhabituel");
  }

  if (
    reportsCount > 0 ||
    flags.some(
      (f) =>
        f.includes("illicite") ||
        f.includes("sensibles") ||
        f.includes("transfert") ||
        f.includes("crypto"),
    )
  ) {
    return { level: "high", label: "Risque élevé — Vérification requise", flags };
  }

  if (flags.length >= 2) {
    return { level: "watch", label: "À surveiller avant validation", flags };
  }

  return {
    level: "safe",
    label: "Aucun signal dangereux détecté",
    flags,
  };
}

export function ListingInspectorModal(props: ListingInspectorModalProps) {
  if (!props.listing) return null;
  return (
    <ListingInspectorContent
      key={props.listing.id}
      listing={props.listing}
      linkedReports={props.linkedReports}
      isPending={props.isPending}
      onClose={props.onClose}
      onRunAction={props.onRunAction}
    />
  );
}

function ListingInspectorContent({
  listing,
  linkedReports,
  isPending,
  onClose,
  onRunAction,
}: Omit<ListingInspectorModalProps, "listing"> & {
  listing: AdminListingItem;
}) {
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Edit form state initialized cleanly from listing props (reset automatically via key={listing.id})
  const [editTitle, setEditTitle] = useState(listing.title);
  const [editDescription, setEditDescription] = useState(
    listing.description ?? "",
  );
  const [editLandmark, setEditLandmark] = useState(listing.landmark ?? "");
  const [editContactName, setEditContactName] = useState(
    listing.contact_name ?? "",
  );
  const [editPhone, setEditPhone] = useState(listing.phone_number);
  const [editCurrency, setEditCurrency] = useState<"KMF" | "EUR">(
    listing.price_currency,
  );
  const [editPriceRaw, setEditPriceRaw] = useState(
    listing.price_currency === "EUR"
      ? listing.price_eur !== null
        ? String(listing.price_eur)
        : ""
      : listing.price_kmf !== null
        ? String(listing.price_kmf)
        : "",
  );
  const [editAcceptsEur, setEditAcceptsEur] = useState(listing.accepts_eur);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (zoomedImage) {
          setZoomedImage(null);
        } else {
          onClose();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomedImage, onClose]);

  const isSponsored = isActivelyFeatured(listing);
  const safety = evaluateListingSafety(listing, linkedReports.length);
  const formattedPrice = formatListingPrice(listing);
  const ctr =
    listing.views_count > 0
      ? ((listing.contact_clicks_count / listing.views_count) * 100).toFixed(1)
      : "0.0";
  const cleanDigits = listing.phone_number.replace(/\D/g, "");
  const whatsappDigits = cleanDigits.startsWith("269")
    ? cleanDigits
    : cleanDigits.length === 7
      ? `269${cleanDigits}`
      : cleanDigits;

  function handleSaveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!listing) return;
    onRunAction(async () => {
      const res = await adminUpdateListingDetailsAction({
        id: listing.id,
        title: editTitle,
        description: editDescription,
        landmark: editLandmark,
        contact_name: editContactName,
        phone_number: editPhone,
        price_currency: editCurrency,
        price_raw: editPriceRaw,
        accepts_eur: editAcceptsEur,
      });
      if (res.success) setIsEditing(false);
      return res;
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/70 p-3 backdrop-blur-xs md:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inspector-title"
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border-2 border-[#111111] bg-white shadow-2xl"
      >
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant bg-surface-canvas px-5 py-4 md:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-deep-charcoal px-3 py-1 text-xs font-semibold uppercase text-sun-gold">
              {listing.listing_type}
            </span>
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold",
                listing.status === "published"
                  ? "bg-comoros-green text-white"
                  : listing.status === "pending"
                    ? "bg-sun-gold text-charcoal-deep"
                    : listing.status === "rejected"
                      ? "bg-flag-red text-white"
                      : "bg-deep-charcoal/15 text-[#111111]",
              )}
            >
              {listing.status === "published"
                ? "En ligne"
                : listing.status === "pending"
                  ? "En attente de validation"
                  : listing.status === "rejected"
                    ? "Refusée"
                    : "Archivée"}
            </span>
            {listing.is_verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-comoros-green px-2.5 py-1 text-xs font-semibold text-white">
                <MaterialIcon name="verified" className="text-[14px]" />
                Vérifié
              </span>
            ) : null}
            {isSponsored ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-deep-charcoal px-2.5 py-1 text-xs font-semibold text-sun-gold">
                <MaterialIcon name="auto_awesome" className="text-[14px]" />
                Sponsorisé (Payant)
              </span>
            ) : (
              <span className="rounded-full border border-outline-variant bg-white px-2.5 py-1 text-xs font-medium text-surface-variant-text">
                Annonce gratuite
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#111111]/25 bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
            >
              <MaterialIcon
                name={isEditing ? "visibility" : "edit"}
                className="text-[16px]"
              />
              <span>{isEditing ? "Mode inspection" : "Modifier"}</span>
            </button>
            <Link
              href={`/fiche/${listing.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
            >
              <MaterialIcon name="open_in_new" className="text-[16px]" />
              <span className="hidden sm:inline">Fiche publique</span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer l'inspecteur"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-deep-charcoal text-white hover:opacity-90"
            >
              <MaterialIcon name="close" className="text-[20px]" />
            </button>
          </div>
        </header>

        {/* Scrollable Body */}
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5 md:p-6">
          {/* Automated Safety & Risk Diagnostic */}
          <div
            className={cn(
              "flex flex-col gap-2 rounded-2xl border p-4",
              safety.level === "high"
                ? "border-flag-red bg-flag-red/8 text-flag-red"
                : safety.level === "watch"
                  ? "border-warning bg-sun-gold-soft text-charcoal-deep"
                  : "border-comoros-green/35 bg-surface-canvas text-comoros-green",
            )}
          >
            <div className="flex items-center gap-2">
              <MaterialIcon
                name={
                  safety.level === "high"
                    ? "gpp_bad"
                    : safety.level === "watch"
                      ? "warning"
                      : "verified_user"
                }
                className="text-[22px]"
              />
              <p className="text-sm font-semibold">{safety.label}</p>
            </div>
            {safety.flags.length > 0 ? (
              <ul className="list-disc space-y-1 pl-6 text-xs font-medium text-[#111111]">
                {safety.flags.map((flag) => (
                  <li key={flag}>{flag}</li>
                ))}
              </ul>
            ) : null}
          </div>

          {isEditing ? (
            <form
              onSubmit={handleSaveEdit}
              className="grid grid-cols-1 gap-4 rounded-2xl border border-[#111111]/20 bg-surface-canvas/50 p-4 sm:grid-cols-2"
            >
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-xs font-semibold text-[#111111]">
                  Titre *
                </span>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="min-h-11 rounded-xl border border-outline-variant bg-white px-3.5 text-sm font-medium text-[#111111]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#111111]">
                  Téléphone *
                </span>
                <input
                  type="text"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="min-h-11 rounded-xl border border-outline-variant bg-white px-3.5 text-sm font-medium text-[#111111] tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#111111]">
                  Nom du contact
                </span>
                <input
                  type="text"
                  value={editContactName}
                  onChange={(e) => setEditContactName(e.target.value)}
                  className="min-h-11 rounded-xl border border-outline-variant bg-white px-3.5 text-sm text-[#111111]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#111111]">
                  Repère local
                </span>
                <input
                  type="text"
                  value={editLandmark}
                  onChange={(e) => setEditLandmark(e.target.value)}
                  className="min-h-11 rounded-xl border border-outline-variant bg-white px-3.5 text-sm text-[#111111]"
                />
              </label>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#111111]">
                  Prix &amp; Devise
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editPriceRaw}
                    onChange={(e) => setEditPriceRaw(e.target.value)}
                    placeholder="Optionnel"
                    className="min-h-11 flex-1 rounded-xl border border-outline-variant bg-white px-3.5 text-sm tabular-nums"
                  />
                  <select
                    value={editCurrency}
                    onChange={(e) =>
                      setEditCurrency(e.target.value as "KMF" | "EUR")
                    }
                    className="min-h-11 rounded-xl border border-outline-variant bg-white px-3 text-sm font-semibold"
                  >
                    <option value="KMF">KMF</option>
                    <option value="EUR">EUR €</option>
                  </select>
                </div>
              </div>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-xs font-semibold text-[#111111]">
                  Description complète
                </span>
                <textarea
                  rows={4}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="rounded-xl border border-outline-variant bg-white p-3.5 text-sm text-[#111111]"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111111]">
                  <input
                    type="checkbox"
                    checked={editCurrency === "EUR" || editAcceptsEur}
                    disabled={editCurrency === "EUR"}
                    onChange={(e) => setEditAcceptsEur(e.target.checked)}
                    className="h-4 w-4 accent-deep-charcoal"
                  />
                  <span>Paiement en € accepté</span>
                </label>

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sun-gold px-5 text-sm font-semibold text-charcoal-deep"
                >
                  <MaterialIcon name="save" className="text-[18px]" />
                  <span>Enregistrer les corrections</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left: Content + Media */}
              <div className="flex flex-col gap-4 lg:col-span-7">
                <div>
                  <h2
                    id="inspector-title"
                    className="text-2xl font-semibold leading-tight text-[#111111]"
                  >
                    {listing.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span
                      className={cn(
                        "rounded-full px-3 py-1",
                        getIslandBadgeWashClass(listing.island),
                      )}
                    >
                      {listing.islandShort} · {listing.city}
                    </span>
                    <span className="rounded-full bg-surface-canvas px-3 py-1 text-surface-variant-text">
                      {listing.categoryName}
                    </span>
                    {formattedPrice ? (
                      <span className="rounded-full bg-deep-charcoal px-3 py-1 text-sun-gold tabular-nums">
                        {formattedPrice.primary}
                        {formattedPrice.secondary
                          ? ` (${formattedPrice.secondary})`
                          : ""}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Full description */}
                <div className="rounded-2xl border border-outline-variant bg-surface-canvas/50 p-4">
                  <p className="mb-1.5 text-xs font-semibold text-surface-variant-text">
                    Description complète publiée
                  </p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-[#111111]">
                    {listing.description ||
                      "Aucune description fournie par l'annonceur."}
                  </p>
                  {listing.landmark ? (
                    <p className="mt-3 flex items-center gap-1.5 border-t border-outline-variant pt-2.5 text-xs font-medium text-surface-variant-text">
                      <MaterialIcon
                        name="location_on"
                        className="text-[16px]"
                      />
                      <span>Repère local : {listing.landmark}</span>
                    </p>
                  ) : null}
                </div>

                {/* Voice Audio Note */}
                {listing.audio_url ? (
                  <div className="flex flex-col gap-2 rounded-2xl border border-[#111111]/20 bg-deep-charcoal p-4 text-white">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sun-gold">
                      <MaterialIcon name="mic" className="text-[18px]" />
                      <span>Note vocale jointe (à écouter avant validation)</span>
                    </div>
                    <audio
                      controls
                      preload="metadata"
                      src={listing.audio_url}
                      className="w-full"
                    />
                  </div>
                ) : null}

                {/* Photos Gallery */}
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-surface-variant-text">
                    Photos jointes ({listing.image_urls.length})
                  </p>
                  {listing.image_urls.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {listing.image_urls.map((url, idx) => (
                        <button
                          key={url}
                          type="button"
                          onClick={() => setZoomedImage(url)}
                          className="group relative h-32 overflow-hidden rounded-2xl border border-outline-variant bg-surface-canvas text-left"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`${listing.title} — photo ${idx + 1}`}
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                          />
                          <span className="absolute right-2 bottom-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-deep-charcoal/80 text-white">
                            <MaterialIcon
                              name="zoom_in"
                              className="text-[16px]"
                            />
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-2xl border border-dashed border-outline-variant p-4 text-center text-xs text-muted-gray">
                      Aucune photo envoyée avec cette fiche.
                    </p>
                  )}
                </div>
              </div>

              {/* Right: Contact, Metrics, Reports */}
              <div className="flex flex-col gap-4 lg:col-span-5">
                {/* Advertiser Contact Card */}
                <div className="flex flex-col gap-3 rounded-2xl border border-outline-variant bg-white p-4">
                  <p className="text-xs font-semibold text-surface-variant-text">
                    Coordonnées annonceur
                  </p>
                  <div>
                    <p className="text-base font-semibold text-[#111111] tabular-nums">
                      {displayPhoneNumber(listing.phone_number)}
                    </p>
                    <p className="text-xs text-surface-variant-text">
                      {listing.contact_name
                        ? `Contact : ${listing.contact_name}`
                        : "Nom du contact non précisé"}
                      {" · "}
                      {listing.has_whatsapp ? "WhatsApp actif" : "Appel seul"}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={`tel:${listing.phone_number}`}
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
                    >
                      <MaterialIcon name="call" className="text-[16px]" />
                      <span>Appeler</span>
                    </a>
                    <a
                      href={`https://wa.me/${whatsappDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-whatsapp px-3 text-xs font-semibold text-white hover:opacity-90"
                    >
                      <MaterialIcon name="chat" className="text-[16px]" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>

                {/* Live Performance & Lifecycle */}
                <div className="grid grid-cols-3 gap-2 rounded-2xl bg-deep-charcoal p-4 text-center text-white tabular-nums">
                  <div>
                    <p className="text-lg font-bold text-white">
                      {listing.views_count}
                    </p>
                    <p className="text-[11px] text-dark-surface-variant-text">
                      Vues
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-sun-gold">
                      {listing.contact_clicks_count}
                    </p>
                    <p className="text-[11px] text-dark-surface-variant-text">
                      Clics contact
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-white">{ctr}%</p>
                    <p className="text-[11px] text-dark-surface-variant-text">
                      Conversion
                    </p>
                  </div>
                </div>

                {/* Dates & Metadata */}
                <dl className="flex flex-col gap-2 rounded-2xl border border-outline-variant bg-surface-canvas/50 p-4 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-surface-variant-text">Créée le</dt>
                    <dd className="font-semibold text-[#111111] tabular-nums">
                      {new Intl.DateTimeFormat("fr-FR", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(listing.created_at))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-surface-variant-text">Propriété</dt>
                    <dd className="font-semibold text-[#111111]">
                      {listing.is_claimed
                        ? "Revendiquée / Propriétaire"
                        : "Pré-remplie (à revendiquer)"}
                    </dd>
                  </div>
                  {listing.featured_until ? (
                    <div className="flex justify-between gap-2">
                      <dt className="text-surface-variant-text">
                        Fin sponsor
                      </dt>
                      <dd className="font-semibold text-comoros-green tabular-nums">
                        {new Intl.DateTimeFormat("fr-FR", {
                          dateStyle: "medium",
                        }).format(new Date(listing.featured_until))}
                      </dd>
                    </div>
                  ) : null}
                  {listing.expires_at ? (
                    <div className="flex justify-between gap-2">
                      <dt className="text-surface-variant-text">Expiration</dt>
                      <dd className="font-semibold text-[#111111] tabular-nums">
                        {new Intl.DateTimeFormat("fr-FR", {
                          dateStyle: "medium",
                        }).format(new Date(listing.expires_at))}
                      </dd>
                    </div>
                  ) : null}
                </dl>

                {/* Open Reports on this Listing */}
                {linkedReports.length > 0 ? (
                  <div className="flex flex-col gap-2 rounded-2xl border border-flag-red/40 bg-flag-red/5 p-4">
                    <p className="text-xs font-semibold text-flag-red">
                      Signalements ouverts ({linkedReports.length})
                    </p>
                    {linkedReports.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl bg-white p-2.5 text-xs text-[#111111]"
                      >
                        <span className="font-semibold text-flag-red">
                          {r.reason}
                        </span>
                        {r.details ? (
                          <p className="mt-0.5 text-surface-variant-text">
                            {r.details}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Decision Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant bg-surface-canvas px-5 py-3.5 md:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {listing.status === "pending" ? (
              <>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    onRunAction(() => approveListingAction(listing.id, false), true)
                  }
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
                >
                  <MaterialIcon name="check" className="text-[18px]" />
                  <span>Approuver &amp; Publier</span>
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    onRunAction(() => approveListingAction(listing.id, true), true)
                  }
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-comoros-green px-4 text-xs font-semibold text-white"
                >
                  <MaterialIcon name="verified" className="text-[18px]" />
                  <span>Approuver + Vérifier</span>
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    onRunAction(
                      () => setListingStatusAction(listing.id, "rejected"),
                      true,
                    )
                  }
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-flag-red bg-white px-4 text-xs font-semibold text-flag-red hover:bg-flag-red hover:text-white"
                >
                  <MaterialIcon name="block" className="text-[18px]" />
                  <span>Rejeter</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    onRunAction(() =>
                      toggleVerifyListingAction(listing.id, !listing.is_verified),
                    )
                  }
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-xs font-semibold",
                    listing.is_verified
                      ? "border border-outline-variant bg-white text-[#111111]"
                      : "bg-comoros-green text-white",
                  )}
                >
                  <MaterialIcon name="verified" className="text-[16px]" />
                  <span>
                    {listing.is_verified ? "Retirer vérifié" : "Marquer vérifié"}
                  </span>
                </button>

                {isSponsored ? (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      onRunAction(() => setListingFeaturedAction(listing.id, 0))
                    }
                    className="inline-flex min-h-11 items-center gap-1 rounded-full bg-deep-charcoal px-4 text-xs font-semibold text-sun-gold"
                  >
                    <MaterialIcon name="auto_awesome" className="text-[16px]" />
                    <span>Arrêter Sponsor</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      onRunAction(() => setListingFeaturedAction(listing.id, 30))
                    }
                    className="inline-flex min-h-11 items-center gap-1 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
                  >
                    <MaterialIcon name="auto_awesome" className="text-[16px]" />
                    <span>Sponsoriser +30j</span>
                  </button>
                )}

                {!listing.is_claimed ? (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      onRunAction(() =>
                        markListingClaimedAction(listing.id, true),
                      )
                    }
                    className="min-h-11 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-[#111111]"
                  >
                    Marquer revendiquée
                  </button>
                ) : null}

                {listing.listing_type === "annonce" ? (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      onRunAction(() => extendListingExpirationAction(listing.id))
                    }
                    className="min-h-11 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-[#111111]"
                  >
                    Prolonger +30j
                  </button>
                ) : null}

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    onRunAction(() =>
                      setListingStatusAction(
                        listing.id,
                        listing.status === "published" ? "archived" : "published",
                      ),
                    )
                  }
                  className="min-h-11 rounded-full border border-outline-variant bg-white px-4 text-xs font-semibold text-[#111111]"
                >
                  {listing.status === "published" ? "Archiver" : "Republier"}
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {confirmDelete ? (
              <>
                <span className="text-xs font-semibold text-flag-red">
                  Confirmer ?
                </span>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    onRunAction(
                      () => deleteListingByAdminAction(listing.id),
                      true,
                    )
                  }
                  className="min-h-10 rounded-full bg-flag-red px-4 text-xs font-semibold text-white"
                >
                  Oui, supprimer
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-10 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111]"
                >
                  Annuler
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-flag-red bg-white px-3.5 text-xs font-semibold text-flag-red hover:bg-flag-red hover:text-white"
              >
                <MaterialIcon name="delete" className="text-[16px]" />
                <span>Supprimer</span>
              </button>
            )}
          </div>
        </footer>
      </div>

      {/* Fullscreen Photo Lightbox */}
      {zoomedImage ? (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setZoomedImage(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={zoomedImage}
            alt="Aperçu agrandi"
            className="max-h-[90vh] max-w-[92vw] rounded-2xl object-contain"
          />
        </div>
      ) : null}
    </div>
  );
}
