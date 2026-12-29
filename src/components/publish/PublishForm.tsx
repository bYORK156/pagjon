"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { CategoryIcon, shortCategoryLabel } from "@/components/CategoryIcon";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SupportWhatsAppButton } from "@/components/listing/RevealContactActions";
import { ImageUploader } from "@/components/publish/ImageUploader";
import { PublishSuccess } from "@/components/publish/PublishSuccess";
import { VoiceRecorder } from "@/components/publish/VoiceRecorder";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  publishListingAction,
  type PublishedListingSummary,
} from "@/lib/actions/listings";
import { ISLANDS } from "@/lib/constants";
import {
  cn,
  convertEurToKmf,
  convertKmfToEur,
  formatEurPrice,
  formatKmfPrice,
  parsePriceInput,
} from "@/lib/utils";
import type {
  CategoryRow,
  IslandCode,
  ListingType,
  LocationRow,
  PriceCurrency,
} from "@/types/database";

interface PublishFormProps {
  categories: CategoryRow[];
  locations: LocationRow[];
  siteUrl: string;
  hasSupportWhatsApp?: boolean;
}

type StepNumber = 1 | 2 | 3;

export function PublishForm({
  categories,
  locations,
  siteUrl,
  hasSupportWhatsApp = false,
}: PublishFormProps) {
  const [step, setStep] = useState<StepNumber>(1);
  const [listingType, setListingType] = useState<ListingType>("pro");
  const [categoryId, setCategoryId] = useState<number>(
    categories.find((c) => c.listing_type === "pro")?.id ??
      categories[0]?.id ??
      0,
  );
  const [island, setIsland] = useState<IslandCode>("ngazidja");
  const islandLocations = useMemo(
    () => locations.filter((l) => l.island === island),
    [locations, island],
  );
  const [locationId, setLocationId] = useState<number>(
    locations.find((l) => l.island === "ngazidja")?.id ??
      locations[0]?.id ??
      0,
  );

  const [title, setTitle] = useState("");
  const [contactName, setContactName] = useState("");
  const [landmark, setLandmark] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [hasWhatsApp, setHasWhatsApp] = useState(true);
  const [priceAmount, setPriceAmount] = useState("");
  const [priceCurrency, setPriceCurrency] = useState<PriceCurrency>("KMF");
  const [acceptsEur, setAcceptsEur] = useState(false);
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState<PublishedListingSummary | null>(
    null,
  );
  const [isPending, startTransition] = useTransition();

  function handleSelectType(nextType: ListingType) {
    setListingType(nextType);
    const matchingCat = categories.find((c) => c.listing_type === nextType);
    if (matchingCat) {
      setCategoryId(matchingCat.id);
    }
  }

  function handleSelectIsland(nextIsland: IslandCode) {
    setIsland(nextIsland);
    const firstCity = locations.find((l) => l.island === nextIsland);
    if (firstCity) {
      setLocationId(firstCity.id);
    }
    if (!priceAmount.trim()) {
      setPriceCurrency(nextIsland === "diaspora" ? "EUR" : "KMF");
    }
  }

  function goToStep(next: StepNumber) {
    setError(null);
    if (next === 3) {
      if (title.trim().length < 3) {
        setError("Indiquez un titre d'au moins 3 caractères.");
        return;
      }
      if (phoneNumber.replace(/\D/g, "").length < 7) {
        setError("Indiquez un numéro de téléphone valide.");
        return;
      }
    }
    setStep(next);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (title.trim().length < 3) {
      setError("Indiquez un titre d'au moins 3 caractères.");
      setStep(2);
      return;
    }
    if (phoneNumber.replace(/\D/g, "").length < 7) {
      setError("Indiquez un numéro de téléphone valide (ex : 331 23 45).");
      setStep(2);
      return;
    }

    const formData = new FormData();
    formData.set("listing_type", listingType);
    formData.set("category_id", String(categoryId));
    formData.set("title", title.trim());
    formData.set("contact_name", contactName.trim());
    formData.set("location_id", String(locationId));
    formData.set("landmark", landmark.trim());
    formData.set("phone_number", phoneNumber.trim());
    formData.set("has_whatsapp", hasWhatsApp ? "true" : "false");
    formData.set("price_currency", priceCurrency);
    formData.set("price_amount", priceAmount.trim());
    formData.set(
      "accepts_eur",
      priceCurrency === "EUR" || acceptsEur ? "true" : "false",
    );
    formData.set("description", description.trim());
    formData.set("website", website);

    if (audioFile) {
      formData.set("audio", audioFile);
    }
    for (const file of imageFiles) {
      formData.append("images", file);
    }

    startTransition(async () => {
      const result = await publishListingAction(formData);
      if (result.success && result.listing) {
        setPublished(result.listing);
      } else {
        setError(result.error ?? "Impossible de publier la fiche.");
      }
    });
  }

  if (published) {
    return <PublishSuccess listing={published} siteUrl={siteUrl} />;
  }

  const phonePrefix = island === "diaspora" ? "Intl" : "+269";
  const parsedPricePreview = parsePriceInput(priceAmount, priceCurrency);
  const priceConversionHint =
    parsedPricePreview !== null && parsedPricePreview > 0
      ? priceCurrency === "EUR"
        ? `≈ ${formatKmfPrice(convertEurToKmf(parsedPricePreview))} · taux fixe`
        : `≈ ${formatEurPrice(convertKmfToEur(parsedPricePreview))} · taux fixe`
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      <SiteHeader activeTab="none" />

      {/* Sub-bar matching Stitch PublierExpress & PublierExpressDesktop */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-4 pb-2 md:px-6">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-sun-gold-soft md:px-5"
        >
          <MaterialIcon name="arrow_back" className="text-[20px]" />
          <span className="hidden sm:inline">Annuler</span>
        </Link>

        {/* Desktop 3-Step Pill Progress Navigation */}
        <nav aria-label="Étapes de publication" className="hidden lg:block">
          <ol className="inline-flex items-center gap-1 rounded-full bg-deep-charcoal p-1">
            {(
              [
                { n: 1, label: "1. Catégorie" },
                { n: 2, label: "2. Contact" },
                { n: 3, label: "3. Vocal/Photo" },
              ] as const
            ).map((item) => (
              <li key={item.n}>
                <button
                  type="button"
                  aria-current={step === item.n ? "step" : undefined}
                  onClick={() => goToStep(item.n)}
                  className={cn(
                    "min-h-12 rounded-full px-5 text-sm font-medium transition-colors",
                    step === item.n
                      ? "bg-sun-gold font-semibold text-charcoal-deep"
                      : "text-white hover:text-sun-gold",
                  )}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <h1 className="text-lg font-semibold text-[#111111] lg:hidden">
          Publier sur Pajkom
        </h1>

        <span className="rounded-full bg-sun-gold-soft px-3.5 py-1.5 text-xs font-semibold text-charcoal-deep">
          100% Gratuit
        </span>
      </div>

      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
        <form
          onSubmit={handleSubmit}
          className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-start gap-5 px-4 py-3 pb-10 md:px-6 md:py-5 lg:grid-cols-12 lg:gap-6"
        >
          {/* Honeypot anti-spam */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />

          {/* Mobile 3-Step Pill Bar */}
          <nav aria-label="Étapes de publication" className="lg:hidden">
            <ol className="grid grid-cols-3 gap-1 rounded-full bg-deep-charcoal p-1">
              {(
                [
                  { n: 1, label: "1. Type" },
                  { n: 2, label: "2. Contact" },
                  { n: 3, label: "3. Média" },
                ] as const
              ).map((item) => (
                <li key={item.n}>
                  <button
                    type="button"
                    aria-current={step === item.n ? "step" : undefined}
                    onClick={() => goToStep(item.n)}
                    className={cn(
                      "min-h-12 w-full rounded-full px-2 text-xs font-medium transition-colors sm:text-sm",
                      step === item.n
                        ? "bg-sun-gold font-semibold text-charcoal-deep"
                        : "text-white",
                    )}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          {/* Left 7 Cols on Desktop (Step 1 + Step 2) */}
          <div className="flex flex-col gap-5 lg:col-span-7">
            {/* Step 1: Type & Category */}
            <section
              className={cn(
                "flex flex-col gap-4",
                step !== 1 ? "hidden lg:flex" : "flex",
              )}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(
                  [
                    {
                      key: "pro" as const,
                      title: "Professionnel",
                      subtitle: "Artisan, santé, taxi",
                      iconName: "engineering",
                    },
                    {
                      key: "annonce" as const,
                      title: "Petite annonce",
                      subtitle: "Vente, immo, emploi",
                      iconName: "campaign",
                    },
                    {
                      key: "entraide" as const,
                      title: "Entraide",
                      subtitle: "Trajet, colis, aide",
                      iconName: "volunteer_activism",
                    },
                  ] as const
                ).map(({ key, title: cardTitle, subtitle, iconName }) => {
                  const isSelected = listingType === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectType(key)}
                      className={cn(
                        "flex min-h-20 items-center gap-3 rounded-[24px] p-4 text-left transition-colors sm:flex-col sm:items-start",
                        isSelected
                          ? "border-2 border-deep-charcoal bg-sun-gold-soft"
                          : "border border-outline-variant bg-white hover:bg-surface-canvas/70",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full",
                          isSelected
                            ? "bg-deep-charcoal text-sun-gold"
                            : "bg-surface-canvas text-[#111111]",
                        )}
                      >
                        <MaterialIcon name={iconName} className="text-[22px]" />
                      </span>
                      <div>
                        <p className="text-base font-semibold text-[#111111]">
                          {cardTitle}
                        </p>
                        <p className="text-xs text-surface-variant-text">
                          {subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-3 rounded-[28px] border-2 border-[#111111] bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.08)] md:p-5">
                <h2 className="text-lg font-semibold text-[#111111]">
                  Choisissez une catégorie
                </h2>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {categories.map((cat) => {
                    const isSelected = cat.id === categoryId;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setCategoryId(cat.id)}
                        className={cn(
                          "flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl p-2.5 text-center transition-colors",
                          isSelected
                            ? "bg-sun-gold font-semibold text-charcoal-deep"
                            : "bg-surface-canvas text-[#111111] hover:bg-surface-variant",
                        )}
                      >
                        <CategoryIcon name={cat.icon_name} />
                        <span className="text-xs font-medium leading-tight">
                          {shortCategoryLabel(cat.slug, cat.name_fr)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => goToStep(2)}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-deep-charcoal text-base font-semibold text-white lg:hidden"
              >
                <span>Continuer</span>
                <MaterialIcon name="arrow_forward" className="text-[20px]" />
              </button>
            </section>

            {/* Step 2: Information, Island & Contact */}
            <section
              className={cn(
                "flex flex-col gap-4 rounded-[28px] border-2 border-[#111111] bg-white p-5 shadow-[0_8px_24px_rgba(17,17,17,0.08)] md:p-6",
                step !== 2 ? "hidden lg:flex" : "flex",
              )}
            >
              <h2 className="text-xl font-semibold text-[#111111]">
                Informations &amp; Localisation
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label
                    htmlFor="publish-title"
                    className="text-sm font-medium text-[#111111]"
                  >
                    Titre de votre fiche *
                  </label>
                  <input
                    id="publish-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex : Moussa Plomberie & Sanitaire"
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] placeholder:text-muted-gray focus:border-deep-charcoal focus:bg-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className="text-sm font-medium text-[#111111]">
                    Île *
                  </span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {ISLANDS.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        aria-pressed={island === item.code}
                        onClick={() => handleSelectIsland(item.code)}
                        className={cn(
                          "min-h-12 rounded-full text-sm font-medium transition-colors",
                          island === item.code
                            ? "bg-sun-gold font-semibold text-charcoal-deep"
                            : "border border-outline-variant bg-surface-canvas text-[#111111] hover:bg-surface-variant",
                        )}
                      >
                        {item.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="publish-city"
                    className="text-sm font-medium text-[#111111]"
                  >
                    Ville *
                  </label>
                  <select
                    id="publish-city"
                    value={locationId}
                    onChange={(e) => setLocationId(Number(e.target.value))}
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] focus:border-deep-charcoal focus:bg-white"
                  >
                    {islandLocations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="publish-landmark"
                    className="text-sm font-medium text-[#111111]"
                  >
                    Repère local
                  </label>
                  <input
                    id="publish-landmark"
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Ex : En face de la station Total"
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] placeholder:text-muted-gray focus:border-deep-charcoal focus:bg-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="publish-phone"
                    className="text-sm font-medium text-[#111111]"
                  >
                    Numéro de téléphone *
                  </label>
                  <div className="flex overflow-hidden rounded-2xl border border-outline-variant bg-surface-canvas focus-within:border-deep-charcoal focus-within:bg-white">
                    <span className="inline-flex min-h-12 items-center bg-flag-blue px-3.5 text-sm font-semibold text-flag-blue-ink tabular-nums">
                      {phonePrefix}
                    </span>
                    <input
                      id="publish-phone"
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder={
                        island === "diaspora" ? "+33 6 12 34 56 78" : "331 23 45"
                      }
                      className="min-h-12 w-full flex-1 border-0 bg-transparent px-3.5 text-base text-[#111111] tabular-nums placeholder:text-muted-gray"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="publish-price"
                    className="text-sm font-medium text-[#111111]"
                  >
                    Tarif en {priceCurrency === "EUR" ? "€ (EUR)" : "KMF"} (optionnel)
                  </label>
                  <div className="flex overflow-hidden rounded-2xl border border-outline-variant bg-surface-canvas focus-within:border-deep-charcoal focus-within:bg-white">
                    <input
                      id="publish-price"
                      type="text"
                      inputMode={priceCurrency === "EUR" ? "decimal" : "numeric"}
                      value={priceAmount}
                      onChange={(e) => setPriceAmount(e.target.value)}
                      placeholder={
                        priceCurrency === "EUR" ? "Ex : 50" : "Ex : 25 000"
                      }
                      className="min-h-12 w-full flex-1 border-0 bg-transparent px-4 text-base text-[#111111] tabular-nums placeholder:text-muted-gray"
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

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="publish-contact"
                    className="text-sm font-medium text-[#111111]"
                  >
                    Votre prénom / nom (optionnel)
                  </label>
                  <input
                    id="publish-contact"
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Ex : Moussa"
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111] placeholder:text-muted-gray focus:border-deep-charcoal focus:bg-white"
                  />
                </div>

                <label className="flex min-h-12 cursor-pointer items-center gap-3 self-end rounded-2xl bg-surface-canvas px-4">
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

                <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-2xl bg-surface-canvas px-4 sm:col-span-2">
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={priceCurrency === "EUR" || acceptsEur}
                      disabled={priceCurrency === "EUR"}
                      onChange={(e) => setAcceptsEur(e.target.checked)}
                      className="h-5 w-5 rounded accent-deep-charcoal disabled:opacity-70"
                    />
                    <span className="text-sm font-medium text-[#111111]">
                      Paiement en euros (€) accepté sur place
                    </span>
                  </span>
                  <span className="hidden rounded-full bg-flag-blue px-2.5 py-0.5 text-xs font-semibold text-flag-blue-ink sm:inline-flex">
                    {priceCurrency === "EUR" ? "Inclus" : "Diaspora"}
                  </span>
                </label>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label
                    htmlFor="publish-description"
                    className="text-sm font-medium text-[#111111]"
                  >
                    Description courte (optionnel si vous mettez un vocal)
                  </label>
                  <textarea
                    id="publish-description"
                    rows={3}
                    maxLength={1000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Expliquez brièvement votre service ou ce que vous proposez..."
                    className="rounded-2xl border border-outline-variant bg-surface-canvas p-4 text-base text-[#111111] placeholder:text-muted-gray focus:border-deep-charcoal focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 lg:hidden">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-outline-variant bg-white text-sm font-semibold text-[#111111]"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-deep-charcoal text-sm font-semibold text-white"
                >
                  <span>Suivant</span>
                  <MaterialIcon name="arrow_forward" className="text-[18px]" />
                </button>
              </div>
            </section>
          </div>

          {/* Right 5 Cols on Desktop (Step 3: Vocal, Photo & Submit) */}
          <aside
            className={cn(
              "flex flex-col gap-4 lg:col-span-5",
              step !== 3 ? "hidden lg:flex" : "flex",
            )}
          >
            <VoiceRecorder onChange={setAudioFile} variant="bento" />

            <ImageUploader onChange={setImageFiles} />

            {error ? (
              <p
                role="alert"
                className="rounded-2xl border border-flag-red/30 bg-white px-4 py-3 text-sm font-medium text-flag-red"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sun-gold px-6 text-base font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <MaterialIcon
                    name="progress_activity"
                    className="animate-spin text-[20px]"
                  />
                  <span>Publication en cours...</span>
                </>
              ) : (
                <>
                  <MaterialIcon name="check_circle" className="text-[20px]" />
                  <span>Publier gratuitement</span>
                </>
              )}
            </button>

            <p className="text-center text-xs leading-relaxed text-surface-variant-text">
              Vos informations sont utilisées uniquement pour publier et modérer
              votre fiche sur Pajkom (modération manuelle avant mise en ligne ;
              vous pourrez modifier ou supprimer votre fiche à tout moment).{" "}
              <Link
                href="/confidentialite"
                className="font-semibold text-[#111111] underline"
              >
                Politique de confidentialité
              </Link>{" "}
              et{" "}
              <Link
                href="/cgu"
                className="font-semibold text-[#111111] underline"
              >
                CGU
              </Link>
              .
            </p>

            <button
              type="button"
              onClick={() => goToStep(2)}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-outline-variant bg-white text-sm font-semibold text-[#111111] lg:hidden"
            >
              Retour aux informations
            </button>

            {/* Anti-literacy WhatsApp safety net */}
            {hasSupportWhatsApp ? (
              <SupportWhatsAppButton
                context="publish"
                label="Vous préférez envoyer un vocal WhatsApp ?"
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-outline-variant bg-white px-4 py-3 text-center text-sm font-medium text-[#111111] transition-colors hover:bg-sun-gold-soft"
              />
            ) : null}
          </aside>
        </form>
      </main>

      <SiteFooter />
    </div>
  );
}
