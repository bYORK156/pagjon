"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  adminSignOutAction,
  approveListingAction,
  deleteListingByAdminAction,
  extendListingExpirationAction,
  markListingClaimedAction,
  quickSeedListingAction,
  setListingFeaturedAction,
  setListingStatusAction,
  toggleVerifyListingAction,
  updateReportStatusAction,
} from "@/lib/actions/admin";
import {
  createAdBannerAction,
  deleteAdBannerAction,
  toggleAdBannerActiveAction,
} from "@/lib/actions/banners";
import { ISLANDS } from "@/lib/constants";
import {
  cn,
  displayPhoneNumber,
  getIslandBadgeWashClass,
  isActivelyFeatured,
} from "@/lib/utils";
import type {
  AdBannerRow,
  BannerPlacement,
  CategoryRow,
  IslandCode,
  ListingStatus,
  ListingType,
  LocationRow,
  ReportReason,
} from "@/types/database";

export interface AdminListingItem {
  id: string;
  slug: string;
  title: string;
  listing_type: ListingType;
  phone_number: string;
  island: IslandCode;
  islandShort: string;
  city: string;
  categoryName: string;
  status: ListingStatus;
  is_verified: boolean;
  is_featured: boolean;
  featured_until: string | null;
  is_claimed: boolean;
  expires_at: string | null;
  views_count: number;
  contact_clicks_count: number;
  created_at: string;
}

export interface AdminReportItem {
  id: string;
  listing_id: string;
  listingSlug: string;
  listingTitle: string;
  listingPhone: string;
  islandShort: string;
  reason: ReportReason;
  details: string | null;
  created_at: string;
}

interface AdminDashboardProps {
  listings: AdminListingItem[];
  reports: AdminReportItem[];
  banners: AdBannerRow[];
  categories: CategoryRow[];
  locations: LocationRow[];
  adminEmail: string;
}

type AdminTab = "pending" | "reports" | "listings" | "banners" | "seed";

const REASON_LABELS: Record<ReportReason, string> = {
  faux_numero: "Faux numéro",
  arnaque: "Arnaque",
  deja_vendu: "Déjà vendu",
  contenu_inapproprie: "Contenu inapproprié",
  autre: "Autre",
};

export function AdminDashboard({
  listings,
  reports,
  banners,
  categories,
  locations,
  adminEmail,
}: AdminDashboardProps) {
  const router = useRouter();
  const pendingListings = listings.filter((l) => l.status === "pending");
  const [tab, setTab] = useState<AdminTab>(
    pendingListings.length > 0
      ? "pending"
      : reports.length > 0
        ? "reports"
        : "listings",
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  // Quick Seed state (preserves island/city/category for rapid batch entry)
  const [seedType, setSeedType] = useState<ListingType>("pro");
  const [seedIsland, setSeedIsland] = useState<IslandCode>("ngazidja");
  const islandLocations = useMemo(
    () => locations.filter((l) => l.island === seedIsland),
    [locations, seedIsland],
  );
  const [seedLocationId, setSeedLocationId] = useState<number>(
    locations.find((l) => l.island === "ngazidja")?.id ??
      locations[0]?.id ??
      0,
  );
  const [seedCategoryId, setSeedCategoryId] = useState<number>(
    categories[0]?.id ?? 0,
  );
  const [seedTitle, setSeedTitle] = useState("");
  const [seedPhone, setSeedPhone] = useState("");
  const [seedLandmark, setSeedLandmark] = useState("");
  const [seedDescription, setSeedDescription] = useState("");
  const [seedPrice, setSeedPrice] = useState("");
  const [seedCurrency, setSeedCurrency] = useState<"KMF" | "EUR">("KMF");
  const [seedAcceptsEur, setSeedAcceptsEur] = useState(false);
  const [seedWhatsApp, setSeedWhatsApp] = useState(true);
  const [seedVerified, setSeedVerified] = useState(true);
  const [seedUnclaimed, setSeedUnclaimed] = useState(false);

  // Direct Ad Banner form state
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerTargetUrl, setBannerTargetUrl] = useState("");
  const [bannerImageUrl, setBannerImageUrl] = useState("");
  const [bannerPlacement, setBannerPlacement] =
    useState<BannerPlacement>("home_top");
  const [bannerCategoryId, setBannerCategoryId] = useState("");
  const [bannerStartsAt, setBannerStartsAt] = useState("");
  const [bannerEndsAt, setBannerEndsAt] = useState("");
  const [bannerActive, setBannerActive] = useState(true);
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  const totalVerified = listings.filter((l) => l.is_verified).length;
  const totalContactClicks = listings.reduce(
    (sum, l) => sum + l.contact_clicks_count,
    0,
  );
  const pendingCount = pendingListings.length;

  function runAction(fn: () => Promise<{ success: boolean; message: string }>) {
    setFeedback(null);
    startTransition(async () => {
      const result = await fn();
      setFeedback({
        type: result.success ? "success" : "error",
        text: result.message,
      });
      if (result.success) router.refresh();
    });
  }

  function handleIslandChange(nextIsland: IslandCode) {
    setSeedIsland(nextIsland);
    const first = locations.find((l) => l.island === nextIsland);
    if (first) setSeedLocationId(first.id);
  }

  function handleQuickSeed(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const formData = new FormData();
    formData.set("listing_type", seedType);
    formData.set("category_id", String(seedCategoryId));
    formData.set("location_id", String(seedLocationId));
    formData.set("title", seedTitle);
    formData.set("phone_number", seedPhone);
    formData.set("has_whatsapp", seedWhatsApp ? "true" : "false");
    formData.set("landmark", seedLandmark);
    formData.set("description", seedDescription);
    formData.set("price_currency", seedCurrency);
    formData.set("price_amount", seedPrice);
    formData.set(
      "accepts_eur",
      seedCurrency === "EUR" || seedAcceptsEur ? "true" : "false",
    );
    formData.set("is_verified", seedVerified ? "true" : "false");
    formData.set("is_unclaimed", seedUnclaimed ? "true" : "false");

    startTransition(async () => {
      const result = await quickSeedListingAction(formData);
      setFeedback({
        type: result.success ? "success" : "error",
        text: result.message,
      });
      if (result.success) {
        setSeedTitle("");
        setSeedPhone("");
        setSeedLandmark("");
        setSeedDescription("");
        setSeedPrice("");
        setSeedCurrency("KMF");
        setSeedAcceptsEur(false);
        router.refresh();
      }
    });
  }

  function handleCreateBanner(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const formData = new FormData();
    formData.set("title", bannerTitle.trim());
    formData.set("target_url", bannerTargetUrl.trim());
    formData.set("image_url", bannerImageUrl.trim());
    formData.set("placement", bannerPlacement);
    formData.set("category_id", bannerCategoryId);
    formData.set("starts_at", bannerStartsAt);
    formData.set("ends_at", bannerEndsAt);
    formData.set("is_active", bannerActive ? "true" : "false");
    if (bannerFile) {
      formData.set("image_file", bannerFile);
    }

    startTransition(async () => {
      const result = await createAdBannerAction(formData);
      setFeedback({
        type: result.success ? "success" : "error",
        text: result.message,
      });
      if (result.success) {
        setBannerTitle("");
        setBannerTargetUrl("");
        setBannerImageUrl("");
        setBannerCategoryId("");
        setBannerStartsAt("");
        setBannerEndsAt("");
        setBannerFile(null);
        router.refresh();
      }
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      <SiteHeader activeTab="none" />

      {/* Admin Workspace Sub-bar matching Stitch AdminModeration */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-2 md:px-6">
        <div className="inline-flex min-h-12 shrink-0 items-center gap-2.5">
          <span className="text-lg font-semibold text-[#111111]">
            Administration &amp; Modération
          </span>
          <span className="rounded-full bg-deep-charcoal px-2.5 py-0.5 text-xs font-semibold text-sun-gold">
            Admin
          </span>
        </div>

        <div className="order-3 w-full overflow-x-auto md:order-2 md:w-auto">
          <div
            role="tablist"
            aria-label="Vues d'administration"
            className="inline-flex min-w-max items-center gap-1 rounded-full bg-deep-charcoal p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "pending"}
              onClick={() => setTab("pending")}
              className={cn(
                "min-h-12 rounded-full px-5 text-sm font-medium tabular-nums transition-colors",
                tab === "pending"
                  ? "bg-sun-gold font-semibold text-charcoal-deep"
                  : "text-white hover:text-sun-gold",
              )}
            >
              À valider ({pendingCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "reports"}
              onClick={() => setTab("reports")}
              className={cn(
                "min-h-12 rounded-full px-5 text-sm font-medium tabular-nums transition-colors",
                tab === "reports"
                  ? "bg-sun-gold font-semibold text-charcoal-deep"
                  : "text-white hover:text-sun-gold",
              )}
            >
              Signalements ({reports.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "listings"}
              onClick={() => setTab("listings")}
              className={cn(
                "min-h-12 rounded-full px-5 text-sm font-medium tabular-nums transition-colors",
                tab === "listings"
                  ? "bg-sun-gold font-semibold text-charcoal-deep"
                  : "text-white hover:text-sun-gold",
              )}
            >
              Fiches ({listings.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "banners"}
              onClick={() => setTab("banners")}
              className={cn(
                "min-h-12 rounded-full px-5 text-sm font-medium tabular-nums transition-colors",
                tab === "banners"
                  ? "bg-sun-gold font-semibold text-charcoal-deep"
                  : "text-white hover:text-sun-gold",
              )}
            >
              Publicités ({banners.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "seed"}
              onClick={() => setTab("seed")}
              className={cn(
                "min-h-12 rounded-full px-5 text-sm font-medium transition-colors",
                tab === "seed"
                  ? "bg-sun-gold font-semibold text-charcoal-deep"
                  : "text-white hover:text-sun-gold",
              )}
            >
              Saisie rapide
            </button>
          </div>
        </div>

        <div className="order-2 flex items-center gap-2 md:order-3">
          <span
            title={adminEmail}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-sun-gold text-sm font-semibold text-charcoal-deep"
          >
            AD
          </span>
          <form action={adminSignOutAction}>
            <button
              type="submit"
              aria-label="Se déconnecter"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-outline-variant bg-white text-[#111111] transition-colors hover:bg-sun-gold-soft"
            >
              <MaterialIcon name="logout" className="text-[20px]" />
            </button>
          </form>
        </div>
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-4 pb-10 md:gap-6 md:px-6 md:py-6"
      >
        {/* Top 4 KPI Cards (Stitch AdminModeration parity) */}
        <section className="grid grid-cols-2 items-stretch gap-3 lg:grid-cols-4 lg:gap-4">
          <article className="flex flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-4 md:p-6">
            <div className="flex items-start justify-between">
              <span className="text-[32px] font-medium leading-none text-[#111111] tabular-nums md:text-[44px]">
                {pendingCount}
              </span>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-deep-charcoal text-sun-gold">
                <MaterialIcon name="pending_actions" className="text-[22px]" />
              </span>
            </div>
            <p className="text-sm font-medium text-surface-variant-text md:text-base">
              À valider (modération)
            </p>
          </article>

          <article className="flex flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-4 md:p-6">
            <div className="flex items-start justify-between">
              <span className="text-[32px] font-medium leading-none text-[#111111] tabular-nums md:text-[44px]">
                {reports.length}
              </span>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-flag-red text-white">
                <MaterialIcon name="flag" className="text-[22px]" />
              </span>
            </div>
            <p className="text-sm font-medium text-surface-variant-text md:text-base">
              Signalements ouverts
            </p>
          </article>

          <article className="flex flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-4 md:p-6">
            <div className="flex items-start justify-between">
              <span className="text-[32px] font-medium leading-none text-[#111111] tabular-nums md:text-[44px]">
                {totalVerified}
              </span>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-comoros-green text-white">
                <MaterialIcon name="verified" className="text-[22px]" />
              </span>
            </div>
            <p className="text-sm font-medium text-surface-variant-text md:text-base">
              Pros vérifiés
            </p>
          </article>

          <article className="flex flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-4 md:p-6">
            <div className="flex items-start justify-between">
              <span className="text-[32px] font-medium leading-none text-[#111111] tabular-nums md:text-[44px]">
                {totalContactClicks}
              </span>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-deep-charcoal text-whatsapp">
                <MaterialIcon name="chat" className="text-[22px]" />
              </span>
            </div>
            <p className="text-sm font-medium text-surface-variant-text md:text-base">
              Clics contact
            </p>
          </article>
        </section>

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

        {/* Dark Charcoal Bento Panel */}
        <section className="flex flex-col gap-4 rounded-[32px] bg-deep-charcoal p-4 text-white md:p-7">
          {tab === "pending" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-white tabular-nums md:text-2xl">
                  Fiches en attente de validation ({pendingListings.length})
                </h1>
                {pendingListings.length > 0 ? (
                  <span className="rounded-full bg-sun-gold px-3.5 py-1 text-xs font-semibold text-charcoal-deep">
                    Modération manuelle
                  </span>
                ) : null}
              </div>

              {pendingListings.length === 0 ? (
                <div className="rounded-[24px] bg-charcoal-surface p-8 text-center text-base text-dark-surface-variant-text">
                  Aucune fiche en attente. Toutes les soumissions ont été
                  modérées !
                </div>
              ) : (
                <div className="overflow-x-auto rounded-[24px] bg-white text-[#111111]">
                  <table className="w-full min-w-[740px] border-collapse text-left">
                    <thead className="border-b border-outline-variant bg-surface-canvas">
                      <tr>
                        <th className="px-5 py-3.5 text-sm font-medium text-surface-variant-text">
                          Fiche soumise
                        </th>
                        <th className="px-4 py-3.5 text-sm font-medium text-surface-variant-text">
                          Zone &amp; Catégorie
                        </th>
                        <th className="px-4 py-3.5 text-sm font-medium text-surface-variant-text">
                          Type
                        </th>
                        <th className="px-5 py-3.5 text-right text-sm font-medium text-surface-variant-text">
                          Décision
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {pendingListings.map((item) => (
                        <tr key={item.id} className="bg-sun-gold-soft/75">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-[#111111]">
                              {item.title}
                            </p>
                            <p className="text-xs font-medium text-surface-variant-text tabular-nums">
                              {displayPhoneNumber(item.phone_number)}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={cn(
                                "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                getIslandBadgeWashClass(item.island),
                              )}
                            >
                              {item.islandShort} · {item.city}
                            </span>
                            <p className="mt-1 text-xs text-surface-variant-text">
                              {item.categoryName}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-xs font-semibold uppercase text-surface-variant-text">
                            {item.listing_type}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    approveListingAction(item.id, false),
                                  )
                                }
                                className="inline-flex min-h-12 items-center gap-1 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
                              >
                                <MaterialIcon
                                  name="check"
                                  className="text-[18px]"
                                />
                                <span>Approuver</span>
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    approveListingAction(item.id, true),
                                  )
                                }
                                className="inline-flex min-h-12 items-center gap-1 rounded-full bg-comoros-green px-4 text-xs font-semibold text-white"
                              >
                                <MaterialIcon
                                  name="verified"
                                  className="text-[18px]"
                                />
                                <span>Vérifier</span>
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    setListingStatusAction(item.id, "rejected"),
                                  )
                                }
                                className="inline-flex min-h-12 items-center gap-1 rounded-full border border-flag-red bg-white px-4 text-xs font-semibold text-flag-red hover:bg-flag-red hover:text-white"
                              >
                                <MaterialIcon
                                  name="close"
                                  className="text-[18px]"
                                />
                                <span>Rejeter</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : null}

          {tab === "reports" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-white md:text-2xl">
                  File de modération &amp; Signalements
                </h1>
                {reports.length > 0 ? (
                  <span className="rounded-full bg-flag-red px-3.5 py-1 text-xs font-semibold text-white tabular-nums">
                    {reports.length} à traiter
                  </span>
                ) : null}
              </div>

              {reports.length === 0 ? (
                <div className="rounded-[24px] bg-charcoal-surface p-8 text-center text-base text-dark-surface-variant-text">
                  Aucun signalement ouvert pour le moment. Tout est propre !
                </div>
              ) : (
                <div className="overflow-x-auto rounded-[24px] bg-white text-[#111111]">
                  <table className="w-full min-w-[680px] border-collapse text-left">
                    <thead className="border-b border-outline-variant bg-surface-canvas">
                      <tr>
                        <th className="px-5 py-3.5 text-sm font-medium text-surface-variant-text">
                          Fiche
                        </th>
                        <th className="px-4 py-3.5 text-sm font-medium text-surface-variant-text">
                          Île
                        </th>
                        <th className="px-4 py-3.5 text-sm font-medium text-surface-variant-text">
                          Motif
                        </th>
                        <th className="px-5 py-3.5 text-right text-sm font-medium text-surface-variant-text">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {reports.map((report) => (
                        <tr key={report.id}>
                          <td className="px-5 py-4">
                            <Link
                              href={`/fiche/${report.listingSlug}`}
                              className="font-semibold text-[#111111] hover:underline"
                            >
                              {report.listingTitle}
                            </Link>
                            <p className="text-xs font-medium text-surface-variant-text tabular-nums">
                              {displayPhoneNumber(report.listingPhone)}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={cn(
                                "rounded-full px-3 py-1 text-xs font-semibold",
                                getIslandBadgeWashClass(report.islandShort),
                              )}
                            >
                              {report.islandShort}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span className="inline-flex rounded-full bg-flag-red px-3 py-1 text-xs font-semibold text-white">
                              {REASON_LABELS[report.reason]}
                            </span>
                            {report.details ? (
                              <p className="mt-1 max-w-xs text-xs text-surface-variant-text">
                                {report.details}
                              </p>
                            ) : null}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    updateReportStatusAction(
                                      report.id,
                                      "resolved",
                                    ),
                                  )
                                }
                                className="min-h-12 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
                              >
                                Classer
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    setListingStatusAction(
                                      report.listing_id,
                                      "archived",
                                    ),
                                  )
                                }
                                className="min-h-12 rounded-full border border-outline-variant bg-white px-4 text-xs font-semibold text-[#111111] hover:bg-surface-canvas"
                              >
                                Masquer
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    deleteListingByAdminAction(
                                      report.listing_id,
                                    ),
                                  )
                                }
                                className="min-h-12 rounded-full border border-flag-red bg-white px-4 text-xs font-semibold text-flag-red hover:bg-flag-red hover:text-white"
                              >
                                Supprimer
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : null}

          {tab === "listings" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-white tabular-nums md:text-2xl">
                  Toutes les fiches ({listings.length})
                </h1>
                <button
                  type="button"
                  onClick={() => setTab("seed")}
                  className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-sun-gold px-4 text-sm font-semibold text-charcoal-deep"
                >
                  <MaterialIcon name="add" className="text-[18px]" />
                  <span>Saisie rapide</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-[24px] bg-white text-[#111111]">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead className="border-b border-outline-variant bg-surface-canvas">
                    <tr>
                      <th className="px-5 py-3.5 text-sm font-medium text-surface-variant-text">
                        Fiche
                      </th>
                      <th className="px-4 py-3.5 text-sm font-medium text-surface-variant-text">
                        Zone &amp; Catégorie
                      </th>
                      <th className="px-4 py-3.5 text-sm font-medium text-surface-variant-text">
                        Stats
                      </th>
                      <th className="px-5 py-3.5 text-right text-sm font-medium text-surface-variant-text">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {listings.map((item) => {
                      const isSponsored = isActivelyFeatured(item);
                      return (
                        <tr
                          key={item.id}
                          className={cn(
                            isSponsored ||
                              (!item.is_verified && item.status === "published")
                              ? "bg-sun-gold-soft"
                              : "bg-white",
                          )}
                        >
                          <td className="px-5 py-4">
                            <Link
                              href={`/fiche/${item.slug}`}
                              className="flex flex-wrap items-center gap-1.5 font-semibold text-[#111111] hover:underline"
                            >
                              <span>{item.title}</span>
                              {item.is_verified ? (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-comoros-green px-2 py-0.5 text-[11px] font-semibold text-white">
                                  <MaterialIcon
                                    name="verified"
                                    className="text-[13px]"
                                  />
                                  <span>Vérifié</span>
                                </span>
                              ) : null}
                              {isSponsored ? (
                                <span className="rounded-full bg-deep-charcoal px-2 py-0.5 text-[11px] font-semibold text-sun-gold">
                                  Sponsorisé
                                </span>
                              ) : null}
                              {!item.is_claimed ? (
                                <span className="rounded-full bg-warning px-2 py-0.5 text-[11px] font-semibold text-charcoal-deep">
                                  À revendiquer
                                </span>
                              ) : null}
                            </Link>
                            <p className="text-xs font-medium text-surface-variant-text tabular-nums">
                              {displayPhoneNumber(item.phone_number)} ·{" "}
                              {item.status === "pending"
                                ? "En attente"
                                : item.status === "rejected"
                                  ? "Refusée"
                                  : item.status === "archived"
                                    ? "Archivée"
                                    : "En ligne"}
                              {isSponsored && item.featured_until
                                ? ` · Sponsor jusqu'au ${new Intl.DateTimeFormat(
                                    "fr-FR",
                                    {
                                      day: "numeric",
                                      month: "short",
                                    },
                                  ).format(new Date(item.featured_until))}`
                                : ""}
                              {item.expires_at
                                ? ` · Exp. ${new Intl.DateTimeFormat("fr-FR", {
                                    day: "numeric",
                                    month: "short",
                                  }).format(new Date(item.expires_at))}`
                                : ""}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={cn(
                                "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                getIslandBadgeWashClass(item.island),
                              )}
                            >
                              {item.islandShort} · {item.city}
                            </span>
                            <p className="mt-1 text-xs text-surface-variant-text">
                              {item.categoryName}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-xs font-medium text-surface-variant-text tabular-nums">
                            {item.views_count} vues ·{" "}
                            {item.contact_clicks_count} clics
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    toggleVerifyListingAction(
                                      item.id,
                                      !item.is_verified,
                                    ),
                                  )
                                }
                                className={cn(
                                  "inline-flex min-h-12 items-center gap-1 rounded-full px-3.5 text-xs font-semibold",
                                  item.is_verified
                                    ? "border border-outline-variant bg-white text-[#111111]"
                                    : "bg-comoros-green text-white",
                                )}
                              >
                                <MaterialIcon
                                  name="verified"
                                  className="text-[16px]"
                                />
                                <span>
                                  {item.is_verified ? "Retirer" : "Vérifier"}
                                </span>
                              </button>

                              {isSponsored ? (
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() =>
                                    runAction(() =>
                                      setListingFeaturedAction(item.id, 0),
                                    )
                                  }
                                  className="inline-flex min-h-12 items-center gap-1 rounded-full bg-deep-charcoal px-3 text-xs font-semibold text-sun-gold"
                                >
                                  <MaterialIcon
                                    name="auto_awesome"
                                    className="text-[16px]"
                                  />
                                  <span>Stop sponsor</span>
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() =>
                                      runAction(() =>
                                        setListingFeaturedAction(item.id, 30),
                                      )
                                    }
                                    className="inline-flex min-h-12 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] tabular-nums"
                                  >
                                    <MaterialIcon
                                      name="auto_awesome"
                                      className="text-[16px]"
                                    />
                                    <span>+30j</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() =>
                                      runAction(() =>
                                        setListingFeaturedAction(item.id, 90),
                                      )
                                    }
                                    className="inline-flex min-h-12 items-center rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] tabular-nums"
                                  >
                                    <span>+90j</span>
                                  </button>
                                </>
                              )}

                              {!item.is_claimed ? (
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() =>
                                    runAction(() =>
                                      markListingClaimedAction(item.id, true),
                                    )
                                  }
                                  className="min-h-12 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111]"
                                >
                                  Revendiquée
                                </button>
                              ) : null}

                              {item.listing_type === "annonce" ? (
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() =>
                                    runAction(() =>
                                      extendListingExpirationAction(item.id),
                                    )
                                  }
                                  title="Prolonger l'annonce de 30 jours"
                                  className="inline-flex min-h-12 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] tabular-nums"
                                >
                                  <MaterialIcon
                                    name="event_repeat"
                                    className="text-[16px]"
                                  />
                                  <span>Exp +30j</span>
                                </button>
                              ) : null}

                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    setListingStatusAction(
                                      item.id,
                                      item.status === "published"
                                        ? "archived"
                                        : "published",
                                    ),
                                  )
                                }
                                className="min-h-12 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-[#111111]"
                              >
                                {item.status === "published"
                                  ? "Masquer"
                                  : "Publier"}
                              </button>

                              <button
                                type="button"
                                disabled={isPending}
                                aria-label="Supprimer la fiche"
                                onClick={() =>
                                  runAction(() =>
                                    deleteListingByAdminAction(item.id),
                                  )
                                }
                                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-flag-red bg-white text-flag-red hover:bg-flag-red hover:text-white"
                              >
                                <MaterialIcon
                                  name="delete"
                                  className="text-[18px]"
                                />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}

          {tab === "banners" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-white tabular-nums md:text-2xl">
                  Bannières publicitaires directes ({banners.length})
                </h1>
                <span className="rounded-full bg-sun-gold-soft px-3 py-1 text-xs font-semibold text-charcoal-deep">
                  Zéro script tiers · Suivi des clics
                </span>
              </div>

              {/* Create Banner Form */}
              <form
                onSubmit={handleCreateBanner}
                className="grid grid-cols-1 gap-4 rounded-[24px] bg-white p-5 text-[#111111] md:grid-cols-2 md:p-6"
              >
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="banner-title" className="text-sm font-medium">
                    Titre annonceur *
                  </label>
                  <input
                    id="banner-title"
                    type="text"
                    required
                    value={bannerTitle}
                    onChange={(e) => setBannerTitle(e.target.value)}
                    placeholder="Ex : Partenaire Fondateur — Transit Comores"
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-target-url"
                    className="text-sm font-medium"
                  >
                    URL de destination *
                  </label>
                  <input
                    id="banner-target-url"
                    type="text"
                    required
                    value={bannerTargetUrl}
                    onChange={(e) => setBannerTargetUrl(e.target.value)}
                    placeholder="https://... ou /fiche/..."
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-placement"
                    className="text-sm font-medium"
                  >
                    Emplacement *
                  </label>
                  <select
                    id="banner-placement"
                    value={bannerPlacement}
                    onChange={(e) =>
                      setBannerPlacement(e.target.value as BannerPlacement)
                    }
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  >
                    <option value="home_top">Accueil (home_top)</option>
                    <option value="category_top">
                      Explorer / Catégorie (category_top)
                    </option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-category"
                    className="text-sm font-medium"
                  >
                    Catégorie ciblée (optionnel, pour category_top)
                  </label>
                  <select
                    id="banner-category"
                    value={bannerCategoryId}
                    disabled={bannerPlacement !== "category_top"}
                    onChange={(e) => setBannerCategoryId(e.target.value)}
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base disabled:opacity-50"
                  >
                    <option value="">Toutes les catégories</option>
                    {categories.map((c) => (
                      <option key={c.id} value={String(c.id)}>
                        {c.name_fr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-image-file"
                    className="text-sm font-medium"
                  >
                    Image bannière (WebP/JPEG/PNG, max 250 Ko)
                  </label>
                  <input
                    id="banner-image-file"
                    type="file"
                    accept="image/webp,image/jpeg,image/png"
                    onChange={(e) =>
                      setBannerFile(e.target.files?.[0] ?? null)
                    }
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 py-2.5 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-image-url"
                    className="text-sm font-medium"
                  >
                    Ou URL d&apos;image directe (si pas de fichier)
                  </label>
                  <input
                    id="banner-image-url"
                    type="text"
                    value={bannerImageUrl}
                    onChange={(e) => setBannerImageUrl(e.target.value)}
                    placeholder="https://...supabase.co/... ou /..."
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-starts-at"
                    className="text-sm font-medium"
                  >
                    Début d&apos;affichage (optionnel)
                  </label>
                  <input
                    id="banner-starts-at"
                    type="date"
                    value={bannerStartsAt}
                    onChange={(e) => setBannerStartsAt(e.target.value)}
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-ends-at"
                    className="text-sm font-medium"
                  >
                    Fin d&apos;affichage (optionnel)
                  </label>
                  <input
                    id="banner-ends-at"
                    type="date"
                    value={bannerEndsAt}
                    onChange={(e) => setBannerEndsAt(e.target.value)}
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 md:col-span-2">
                  <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-sun-gold-soft px-4">
                    <input
                      type="checkbox"
                      checked={bannerActive}
                      onChange={(e) => setBannerActive(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-sm font-semibold">
                      Active immédiatement
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="ml-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sun-gold px-7 text-base font-semibold text-charcoal-deep"
                  >
                    <MaterialIcon name="campaign" className="text-[20px]" />
                    <span>Ajouter la bannière</span>
                  </button>
                </div>
              </form>

              {/* Existing Banners Table */}
              {banners.length === 0 ? (
                <div className="rounded-[24px] bg-charcoal-surface p-8 text-center text-base text-dark-surface-variant-text">
                  Aucune bannière configurée pour le moment.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-[24px] bg-white text-[#111111]">
                  <table className="w-full min-w-[700px] border-collapse text-left">
                    <thead className="border-b border-outline-variant bg-surface-canvas">
                      <tr>
                        <th className="px-5 py-3.5 text-sm font-medium text-surface-variant-text">
                          Bannière
                        </th>
                        <th className="px-4 py-3.5 text-sm font-medium text-surface-variant-text">
                          Emplacement
                        </th>
                        <th className="px-4 py-3.5 text-sm font-medium text-surface-variant-text">
                          Clics
                        </th>
                        <th className="px-5 py-3.5 text-right text-sm font-medium text-surface-variant-text">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {banners.map((banner) => {
                        const catName = banner.category_id
                          ? categories.find((c) => c.id === banner.category_id)
                              ?.name_fr
                          : null;
                        return (
                          <tr key={banner.id}>
                            <td className="px-5 py-4">
                              <p className="font-semibold text-[#111111]">
                                {banner.title}
                              </p>
                              <p className="truncate text-xs text-surface-variant-text">
                                {banner.target_url}
                              </p>
                            </td>
                            <td className="px-4 py-4">
                              <span className="inline-flex rounded-full bg-flag-blue px-2.5 py-0.5 text-xs font-semibold text-flag-blue-ink">
                                {banner.placement}
                                {catName ? ` · ${catName}` : ""}
                              </span>
                              <p className="mt-1 text-xs font-medium text-surface-variant-text">
                                {banner.is_active ? "Active" : "En pause"}
                              </p>
                            </td>
                            <td className="px-4 py-4 text-sm font-semibold text-[#111111] tabular-nums">
                              {banner.clicks_count} clic
                              {banner.clicks_count > 1 ? "s" : ""}
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() =>
                                    runAction(() =>
                                      toggleAdBannerActiveAction(
                                        banner.id,
                                        !banner.is_active,
                                      ),
                                    )
                                  }
                                  className={cn(
                                    "min-h-12 rounded-full px-4 text-xs font-semibold",
                                    banner.is_active
                                      ? "border border-outline-variant bg-white text-[#111111]"
                                      : "bg-sun-gold text-charcoal-deep",
                                  )}
                                >
                                  {banner.is_active
                                    ? "Mettre en pause"
                                    : "Activer"}
                                </button>
                                <button
                                  type="button"
                                  disabled={isPending}
                                  aria-label="Supprimer la bannière"
                                  onClick={() =>
                                    runAction(() =>
                                      deleteAdBannerAction(banner.id),
                                    )
                                  }
                                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-flag-red bg-white text-flag-red hover:bg-flag-red hover:text-white"
                                >
                                  <MaterialIcon
                                    name="delete"
                                    className="text-[18px]"
                                  />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : null}

          {tab === "seed" ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-white md:text-2xl">
                  Saisie rapide (Pré-remplissage)
                </h1>
                <span className="rounded-full bg-sun-gold-soft px-3 py-1 text-xs font-semibold text-charcoal-deep">
                  Mode série
                </span>
              </div>

              <form
                onSubmit={handleQuickSeed}
                className="grid grid-cols-1 gap-4 rounded-[24px] bg-white p-5 text-[#111111] md:grid-cols-2 md:p-6"
              >
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-type" className="text-sm font-medium">
                    Type
                  </label>
                  <select
                    id="seed-type"
                    value={seedType}
                    onChange={(e) => setSeedType(e.target.value as ListingType)}
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  >
                    <option value="pro">Professionnel</option>
                    <option value="annonce">Petite annonce</option>
                    <option value="entraide">Entraide</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="seed-category"
                    className="text-sm font-medium"
                  >
                    Catégorie
                  </label>
                  <select
                    id="seed-category"
                    value={seedCategoryId}
                    onChange={(e) => setSeedCategoryId(Number(e.target.value))}
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name_fr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-island" className="text-sm font-medium">
                    Île
                  </label>
                  <select
                    id="seed-island"
                    value={seedIsland}
                    onChange={(e) =>
                      handleIslandChange(e.target.value as IslandCode)
                    }
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  >
                    {ISLANDS.map((i) => (
                      <option key={i.code} value={i.code}>
                        {i.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-city" className="text-sm font-medium">
                    Ville
                  </label>
                  <select
                    id="seed-city"
                    value={seedLocationId}
                    onChange={(e) => setSeedLocationId(Number(e.target.value))}
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  >
                    {islandLocations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-title" className="text-sm font-medium">
                    Titre *
                  </label>
                  <input
                    id="seed-title"
                    type="text"
                    required
                    value={seedTitle}
                    onChange={(e) => setSeedTitle(e.target.value)}
                    placeholder="Ex : Pharmacie Volo-Volo"
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-phone" className="text-sm font-medium">
                    Téléphone *
                  </label>
                  <input
                    id="seed-phone"
                    type="tel"
                    required
                    value={seedPhone}
                    onChange={(e) => setSeedPhone(e.target.value)}
                    placeholder="Ex : 331 23 45"
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="seed-landmark"
                    className="text-sm font-medium"
                  >
                    Repère local
                  </label>
                  <input
                    id="seed-landmark"
                    type="text"
                    value={seedLandmark}
                    onChange={(e) => setSeedLandmark(e.target.value)}
                    placeholder="Ex : Face au marché"
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-price" className="text-sm font-medium">
                    Prix ({seedCurrency === "EUR" ? "€" : "KMF"}) (optionnel)
                  </label>
                  <div className="flex overflow-hidden rounded-2xl border border-outline-variant bg-surface-canvas">
                    <input
                      id="seed-price"
                      type="text"
                      inputMode={seedCurrency === "EUR" ? "decimal" : "numeric"}
                      value={seedPrice}
                      onChange={(e) => setSeedPrice(e.target.value)}
                      className="min-h-12 w-full flex-1 border-0 bg-transparent px-4 text-base tabular-nums"
                    />
                    <div className="flex shrink-0 items-center gap-1 bg-surface-variant/60 p-1">
                      {(["KMF", "EUR"] as const).map((curr) => (
                        <button
                          key={curr}
                          type="button"
                          onClick={() => setSeedCurrency(curr)}
                          className={cn(
                            "min-h-10 rounded-xl px-2.5 text-xs font-semibold",
                            seedCurrency === curr
                              ? "bg-deep-charcoal text-sun-gold"
                              : "text-[#111111]",
                          )}
                        >
                          {curr === "EUR" ? "€" : "KMF"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label
                    htmlFor="seed-description"
                    className="text-sm font-medium"
                  >
                    Description
                  </label>
                  <input
                    id="seed-description"
                    type="text"
                    value={seedDescription}
                    onChange={(e) => setSeedDescription(e.target.value)}
                    placeholder="Courte description utile..."
                    className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 md:col-span-2">
                  <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-surface-canvas px-4">
                    <input
                      type="checkbox"
                      checked={seedWhatsApp}
                      onChange={(e) => setSeedWhatsApp(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-sm font-medium">WhatsApp</span>
                  </label>

                  <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-flag-blue/40 px-4">
                    <input
                      type="checkbox"
                      checked={seedCurrency === "EUR" || seedAcceptsEur}
                      disabled={seedCurrency === "EUR"}
                      onChange={(e) => setSeedAcceptsEur(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-sm font-medium">€ accepté</span>
                  </label>

                  <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-sun-gold-soft px-4">
                    <input
                      type="checkbox"
                      checked={seedVerified}
                      onChange={(e) => setSeedVerified(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="inline-flex items-center gap-1 text-sm font-semibold">
                      <MaterialIcon
                        name="verified"
                        className="text-[16px] text-comoros-green"
                      />
                      <span>Marquer Vérifié</span>
                    </span>
                  </label>

                  <label
                    htmlFor="seed-unclaimed"
                    className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-outline-variant bg-surface-canvas px-4"
                  >
                    <input
                      id="seed-unclaimed"
                      type="checkbox"
                      checked={seedUnclaimed}
                      onChange={(e) => setSeedUnclaimed(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-sm font-medium">
                      Fiche créée par l&apos;équipe / à revendiquer
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="ml-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sun-gold px-7 text-base font-semibold text-charcoal-deep"
                  >
                    <MaterialIcon name="add" className="text-[20px]" />
                    <span>Ajouter cette fiche</span>
                  </button>
                </div>
              </form>
            </>
          ) : null}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
