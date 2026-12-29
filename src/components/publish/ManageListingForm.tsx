"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { VoiceRecorder } from "@/components/publish/VoiceRecorder";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PajkomAppIcon } from "@/components/ui/PajkomLogo";
import {
  deleteListingAction,
  renewListingExpirationAction,
  toggleListingArchiveAction,
  updateListingAction,
} from "@/lib/actions/listings";
import {
  cn,
  convertEurToKmf,
  convertKmfToEur,
  displayPhoneNumber,
  formatEurPrice,
  formatKmfPrice,
  formatListingPrice,
  parsePriceInput,
} from "@/lib/utils";
import type {
  ListingStatus,
  ListingType,
  PriceCurrency,
} from "@/types/database";

interface ManageListingData {
  slug: string;
  listing_type: ListingType;
  title: string;
  description: string | null;
  price_kmf: number | null;
  price_currency: PriceCurrency;
  price_eur: number | null;
  accepts_eur: boolean;
  landmark: string | null;
  phone_number: string;
  has_whatsapp: boolean;
  image_urls: string[];
  audio_url: string | null;
  status: ListingStatus;
  expires_at: string | null;
  city: string;
  islandShort: string;
}

interface ManageListingFormProps {
  editToken: string;
  initial: ManageListingData;
}

export function ManageListingForm({
  editToken,
  initial,
}: ManageListingFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [phoneNumber, setPhoneNumber] = useState(
    displayPhoneNumber(initial.phone_number),
  );
  const [priceCurrency, setPriceCurrency] = useState<PriceCurrency>(
    initial.price_currency === "EUR" ? "EUR" : "KMF",
  );
  const [priceAmount, setPriceAmount] = useState(
    initial.price_currency === "EUR" && initial.price_eur !== null
      ? String(initial.price_eur)
      : initial.price_kmf !== null
        ? String(initial.price_kmf)
        : "",
  );
  const [acceptsEur, setAcceptsEur] = useState(
    initial.accepts_eur || initial.price_currency === "EUR",
  );
  const [landmark, setLandmark] = useState(initial.landmark ?? "");
  const [description, setDescription] = useState(initial.description ?? "");
  const [hasWhatsApp, setHasWhatsApp] = useState(initial.has_whatsapp);
  const [status, setStatus] = useState<ListingStatus>(initial.status);
  const [expiresAt, setExpiresAt] = useState<string | null>(initial.expires_at);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const formData = new FormData();
    formData.set("title", title.trim());
    formData.set("phone_number", phoneNumber.trim());
    formData.set("price_currency", priceCurrency);
    formData.set("price_amount", priceAmount.trim());
    formData.set(
      "accepts_eur",
      priceCurrency === "EUR" || acceptsEur ? "true" : "false",
    );
    formData.set("landmark", landmark.trim());
    formData.set("description", description.trim());
    formData.set("has_whatsapp", hasWhatsApp ? "true" : "false");
    if (audioFile) {
      formData.set("audio", audioFile);
    }

    startTransition(async () => {
      const result = await updateListingAction(editToken, formData);
      setFeedback({
        type: result.success ? "success" : "error",
        text: result.message,
      });
      if (result.success) {
        setAudioFile(null);
      }
    });
  }

  function handleToggleArchive() {
    setFeedback(null);
    const nextStatus = status === "archived" ? "published" : "archived";

    startTransition(async () => {
      const result = await toggleListingArchiveAction(editToken, nextStatus);
      if (result.success && result.status) {
        setStatus(result.status);
      }
      setFeedback({
        type: result.success ? "success" : "error",
        text: result.message,
      });
    });
  }

  function handleRenewExpiration() {
    setFeedback(null);
    startTransition(async () => {
      const result = await renewListingExpirationAction(editToken);
      if (result.success && result.expiresAt !== undefined) {
        setExpiresAt(result.expiresAt);
      }
      setFeedback({
        type: result.success ? "success" : "error",
        text: result.message,
      });
    });
  }

  function handleDelete() {
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteListingAction(editToken);
      if (result.success) {
        router.push("/explorer");
      } else {
        setFeedback({ type: "error", text: result.message });
      }
    });
  }

  const parsedAmount = parsePriceInput(priceAmount, priceCurrency);
  const previewPrice = formatListingPrice({
    price_currency: priceCurrency,
    price_eur: priceCurrency === "EUR" ? parsedAmount : null,
    price_kmf:
      priceCurrency === "EUR"
        ? parsedAmount !== null
          ? convertEurToKmf(parsedAmount)
          : null
        : parsedAmount,
  });
  const effectiveAcceptsEur = priceCurrency === "EUR" || acceptsEur;
  const priceConversionHint =
    parsedAmount !== null && parsedAmount > 0
      ? priceCurrency === "EUR"
        ? `≈ ${formatKmfPrice(convertEurToKmf(parsedAmount))} · taux fixe`
        : `≈ ${formatEurPrice(convertKmfToEur(parsedAmount))} · taux fixe`
      : null;

  const isArchived = status === "archived";
  const isModeratedLocked = status === "pending" || status === "rejected";
  const formattedExpiry = expiresAt
    ? new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(expiresAt))
    : null;

  const statusBadge =
    status === "pending"
      ? { label: "En attente de validation", cls: "bg-warning text-charcoal-deep" }
      : status === "rejected"
        ? { label: "Refusée", cls: "bg-flag-red text-white" }
        : isArchived
          ? {
              label: "Archivée",
              cls: "bg-surface-variant text-surface-variant-text",
            }
          : { label: "En ligne", cls: "bg-comoros-green text-white" };

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      <SiteHeader activeTab="none" />

      {/* Sub-bar matching Stitch GererFicheDesktop */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-2 md:px-6">
        <span className="text-base font-semibold text-[#111111]">
          Gestion autonome de ma fiche
        </span>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex min-h-9 items-center rounded-full px-4 text-xs font-semibold",
              statusBadge.cls,
            )}
          >
            {statusBadge.label}
          </span>

          {status === "published" ? (
            <Link
              href={`/fiche/${initial.slug}`}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-sun-gold-soft"
            >
              <MaterialIcon name="open_in_new" className="text-[18px]" />
              <span className="hidden sm:inline">Voir la fiche</span>
            </Link>
          ) : null}
        </div>
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-4 pb-10 md:px-6 md:py-6"
      >
        <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111111] md:text-[36px]">
          Gérer ma fiche
        </h1>

        {feedback ? (
          <p
            role="status"
            className={cn(
              "rounded-2xl px-4 py-3 text-sm font-medium",
              feedback.type === "success"
                ? "bg-sun-gold-soft text-charcoal-deep"
                : "border border-flag-red/30 bg-white text-flag-red",
            )}
          >
            {feedback.text}
          </p>
        ) : null}

        <form
          onSubmit={handleSave}
          className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6"
        >
          {/* Left 7 Cols: Edit Form */}
          <section className="flex flex-col gap-4 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7 lg:col-span-7">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manage-title"
                className="text-sm font-medium text-[#111111]"
              >
                Titre
              </label>
              <input
                id="manage-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] focus:border-deep-charcoal focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="manage-phone"
                  className="text-sm font-medium text-[#111111]"
                >
                  Téléphone
                </label>
                <input
                  id="manage-phone"
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] tabular-nums focus:border-deep-charcoal focus:bg-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="manage-price"
                  className="text-sm font-medium text-[#111111]"
                >
                  Tarif ({priceCurrency === "EUR" ? "€" : "KMF"})
                </label>
                <div className="flex overflow-hidden rounded-2xl border border-outline-variant bg-surface-canvas focus-within:border-deep-charcoal focus-within:bg-white">
                  <input
                    id="manage-price"
                    type="text"
                    inputMode={priceCurrency === "EUR" ? "decimal" : "numeric"}
                    value={priceAmount}
                    onChange={(e) => setPriceAmount(e.target.value)}
                    placeholder="Optionnel"
                    className="min-h-12 w-full flex-1 border-0 bg-transparent px-4 text-base text-[#111111] tabular-nums"
                  />
                  <div
                    role="group"
                    aria-label="Devise du tarif"
                    className="flex shrink-0 items-center gap-1 bg-surface-variant/60 p-1"
                  >
                    {(["KMF", "EUR"] as const).map((curr) => {
                      const active = priceCurrency === curr;
                      return (
                        <button
                          key={curr}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPriceCurrency(curr)}
                          className={cn(
                            "min-h-10 rounded-xl px-2.5 text-xs font-semibold transition-colors",
                            active
                              ? "bg-deep-charcoal text-sun-gold"
                              : "text-[#111111] hover:bg-white/70",
                          )}
                        >
                          {curr === "EUR" ? "€" : "KMF"}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {priceConversionHint ? (
                  <p className="text-xs font-medium text-surface-variant-text tabular-nums">
                    {priceConversionHint}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manage-landmark"
                className="text-sm font-medium text-[#111111]"
              >
                Repère local
              </label>
              <input
                id="manage-landmark"
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] focus:border-deep-charcoal focus:bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manage-description"
                className="text-sm font-medium text-[#111111]"
              >
                Description
              </label>
              <textarea
                id="manage-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-2xl border border-outline-variant bg-surface-canvas p-4 text-base text-[#111111] focus:border-deep-charcoal focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <label className="flex min-h-12 w-fit cursor-pointer items-center gap-3 rounded-2xl bg-surface-canvas px-4">
                <input
                  type="checkbox"
                  checked={hasWhatsApp}
                  onChange={(e) => setHasWhatsApp(e.target.checked)}
                  className="h-5 w-5 rounded accent-deep-charcoal"
                />
                <span className="text-sm font-medium text-[#111111]">
                  Disponible sur WhatsApp
                </span>
              </label>

              <label className="flex min-h-12 w-fit cursor-pointer items-center gap-3 rounded-2xl bg-surface-canvas px-4">
                <input
                  type="checkbox"
                  checked={effectiveAcceptsEur}
                  disabled={priceCurrency === "EUR"}
                  onChange={(e) => setAcceptsEur(e.target.checked)}
                  className="h-5 w-5 rounded accent-deep-charcoal disabled:opacity-70"
                />
                <span className="text-sm font-medium text-[#111111]">
                  Paiement en € accepté
                </span>
              </label>
            </div>

            <VoiceRecorder
              variant="compact"
              onChange={setAudioFile}
              existingLabel={
                initial.audio_url
                  ? "Réenregistrer le vocal actuel (30s)"
                  : "Ajouter une note vocale (30s)"
              }
            />
          </section>

          {/* Right 5 Cols: Preview & Actions */}
          <aside className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex items-center gap-4 rounded-[28px] bg-sun-gold-soft p-5">
              {initial.image_urls[0] ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={initial.image_urls[0]}
                  alt={title}
                  loading="lazy"
                  decoding="async"
                  className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                />
              ) : (
                <PajkomAppIcon size={64} className="h-16 w-16 rounded-2xl" />
              )}
              <div className="min-w-0">
                <span className="inline-flex rounded-full bg-flag-blue px-2.5 py-0.5 text-xs font-semibold text-flag-blue-ink">
                  {initial.islandShort} · {initial.city}
                </span>
                <p className="mt-1 truncate text-base font-semibold text-charcoal-deep">
                  {title || "Sans titre"}
                </p>
                {previewPrice ? (
                  <p className="text-sm font-medium text-charcoal-deep tabular-nums">
                    {previewPrice.primary}
                    {previewPrice.secondary ? (
                      <span className="ml-1.5 text-xs text-surface-variant-text">
                        ({previewPrice.secondary})
                      </span>
                    ) : null}
                  </p>
                ) : null}
                {effectiveAcceptsEur ? (
                  <span className="mt-1 inline-flex rounded-full bg-flag-blue px-2 py-0.5 text-[11px] font-semibold text-flag-blue-ink">
                    Paiement € accepté
                  </span>
                ) : null}
              </div>
            </div>

            <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5">
              <h2 className="text-lg font-semibold text-[#111111]">
                Actions sur la fiche
              </h2>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sun-gold px-5 text-base font-semibold text-charcoal-deep transition-transform hover:scale-[1.01] disabled:opacity-60"
              >
                {isPending ? (
                  <MaterialIcon
                    name="progress_activity"
                    className="animate-spin text-[20px]"
                  />
                ) : null}
                <span>Enregistrer les modifications</span>
              </button>

              {formattedExpiry && initial.listing_type === "annonce" ? (
                <div className="flex flex-col gap-2 rounded-2xl bg-surface-canvas p-3.5 text-sm">
                  <p className="font-medium text-[#111111]">
                    Expiration automatique :{" "}
                    <span className="font-semibold tabular-nums">
                      {formattedExpiry}
                    </span>
                  </p>
                  {!isModeratedLocked ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={handleRenewExpiration}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 text-sm font-semibold text-[#111111] transition-colors hover:bg-sun-gold-soft disabled:opacity-60"
                    >
                      <MaterialIcon name="event_repeat" className="text-[18px]" />
                      <span>Prolonger de 30 jours</span>
                    </button>
                  ) : null}
                </div>
              ) : null}

              {!isModeratedLocked ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleToggleArchive}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-outline-variant bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-surface-canvas disabled:opacity-60"
                >
                  {isArchived
                    ? "Remettre la fiche en ligne"
                    : "Marquer comme vendu / indisponible"}
                </button>
              ) : (
                <p className="rounded-2xl bg-surface-canvas px-4 py-3 text-xs font-medium text-surface-variant-text">
                  {status === "pending"
                    ? "Votre fiche est en cours de validation par l'équipe Pajkom. Vous pouvez toujours modifier vos informations."
                    : "Cette fiche a été refusée lors de la modération."}
                </p>
              )}

              {!confirmDelete ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-flag-red bg-surface-canvas px-5 text-sm font-semibold text-flag-red transition-colors hover:bg-flag-red hover:text-white disabled:opacity-60"
                >
                  <MaterialIcon name="delete" className="text-[18px]" />
                  <span>Supprimer la fiche</span>
                </button>
              ) : (
                <div className="flex flex-col gap-2 rounded-2xl border border-flag-red/40 bg-flag-red/5 p-3 text-center">
                  <p className="text-sm font-semibold text-flag-red">
                    Supprimer définitivement cette fiche ?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-12 rounded-full border border-outline-variant bg-white text-sm font-medium text-[#111111]"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={handleDelete}
                      className="min-h-12 rounded-full bg-flag-red text-sm font-semibold text-white"
                    >
                      Confirmer
                    </button>
                  </div>
                </div>
              )}
            </section>
          </aside>
        </form>
      </main>

      <SiteFooter />
    </div>
  );
}
