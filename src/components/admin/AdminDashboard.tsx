"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CalendarClock,
  Check,
  Clock,
  Flag,
  LogOut,
  MessageCircle,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  adminSignOutAction,
  approveListingAction,
  deleteListingByAdminAction,
  extendListingExpirationAction,
  quickSeedListingAction,
  setListingStatusAction,
  toggleVerifyListingAction,
  updateReportStatusAction,
} from "@/lib/actions/admin";
import { ISLANDS } from "@/lib/constants";
import { cn, displayPhoneNumber } from "@/lib/utils";
import type {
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
  categories: CategoryRow[];
  locations: LocationRow[];
  adminEmail: string;
}

type AdminTab = "pending" | "reports" | "listings" | "seed";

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
  const [seedWhatsApp, setSeedWhatsApp] = useState(true);
  const [seedVerified, setSeedVerified] = useState(true);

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
    formData.set("price_kmf", seedPrice);
    formData.set("is_verified", seedVerified ? "true" : "false");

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
        router.refresh();
      }
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-ice-blue">
      {/* Header matching Stitch AdminModeration */}
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-2 md:px-6 md:pt-6 md:pb-4">
        <Link href="/" className="inline-flex shrink-0 items-center gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-electric-lime text-xl font-bold tracking-tight text-charcoal-deep">
            P
          </span>
          <span className="text-xl font-semibold tracking-[-0.02em] text-[#111111]">
            Pajkom Admin
          </span>
        </Link>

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
                "min-h-12 rounded-full px-5 text-sm font-medium transition-colors",
                tab === "pending"
                  ? "bg-electric-lime font-semibold text-charcoal-deep"
                  : "text-white hover:text-electric-lime",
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
                "min-h-12 rounded-full px-5 text-sm font-medium transition-colors",
                tab === "reports"
                  ? "bg-electric-lime font-semibold text-charcoal-deep"
                  : "text-white hover:text-electric-lime",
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
                "min-h-12 rounded-full px-5 text-sm font-medium transition-colors",
                tab === "listings"
                  ? "bg-electric-lime font-semibold text-charcoal-deep"
                  : "text-white hover:text-electric-lime",
              )}
            >
              Fiches ({listings.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "seed"}
              onClick={() => setTab("seed")}
              className={cn(
                "min-h-12 rounded-full px-5 text-sm font-medium transition-colors",
                tab === "seed"
                  ? "bg-electric-lime font-semibold text-charcoal-deep"
                  : "text-white hover:text-electric-lime",
              )}
            >
              Saisie rapide
            </button>
          </div>
        </div>

        <div className="order-2 flex items-center gap-2 md:order-3">
          <span
            title={adminEmail}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-electric-lime text-sm font-bold text-charcoal-deep"
          >
            AD
          </span>
          <form action={adminSignOutAction}>
            <button
              type="submit"
              aria-label="Se déconnecter"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-outline-variant bg-white text-[#111111] transition-colors hover:bg-soft-lime"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </header>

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
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-deep-charcoal text-electric-lime">
                <Clock className="h-5 w-5" aria-hidden="true" />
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
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-warning text-charcoal-deep">
                <Flag className="h-5 w-5" aria-hidden="true" />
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
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-electric-lime text-charcoal-deep">
                <BadgeCheck className="h-5 w-5" aria-hidden="true" />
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
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-deep-charcoal text-whatsapp">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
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
                ? "bg-soft-lime text-charcoal-deep"
                : "border border-error-red/30 bg-white text-error-red",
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
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-white md:text-2xl">
                  Fiches en attente de validation ({pendingListings.length})
                </h1>
                {pendingListings.length > 0 ? (
                  <span className="rounded-full bg-electric-lime px-3.5 py-1 text-xs font-semibold text-charcoal-deep">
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
                    <thead className="border-b border-outline-variant bg-ice-blue">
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
                        <tr key={item.id} className="bg-soft-lime/60">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-[#111111]">
                              {item.title}
                            </p>
                            <p className="text-xs font-medium text-surface-variant-text tabular-nums">
                              {displayPhoneNumber(item.phone_number)}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-medium">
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
                                className="inline-flex min-h-11 items-center gap-1 rounded-full bg-electric-lime px-4 text-xs font-semibold text-charcoal-deep"
                              >
                                <Check className="h-4 w-4" aria-hidden="true" />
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
                                className="inline-flex min-h-11 items-center gap-1 rounded-full bg-deep-charcoal px-4 text-xs font-semibold text-white"
                              >
                                <BadgeCheck
                                  className="h-4 w-4 text-electric-lime"
                                  aria-hidden="true"
                                />
                                <span>Approuver + ✓</span>
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    setListingStatusAction(item.id, "rejected"),
                                  )
                                }
                                className="inline-flex min-h-11 items-center gap-1 rounded-full border border-error-red bg-white px-4 text-xs font-semibold text-error-red"
                              >
                                <X className="h-4 w-4" aria-hidden="true" />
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
                  <span className="rounded-full bg-warning px-3.5 py-1 text-xs font-semibold text-charcoal-deep">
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
                    <thead className="border-b border-outline-variant bg-ice-blue">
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
                            <span className="rounded-full bg-sky-wash px-3 py-1 text-xs font-medium">
                              {report.islandShort}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span className="inline-flex rounded-full bg-ice-blue px-3 py-1 text-xs font-semibold text-error-red">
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
                                className="min-h-11 rounded-full bg-electric-lime px-4 text-xs font-semibold text-charcoal-deep"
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
                                className="min-h-11 rounded-full border border-outline-variant bg-white px-4 text-xs font-semibold text-[#111111]"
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
                                className="min-h-11 rounded-full border border-error-red bg-white px-4 text-xs font-semibold text-error-red"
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
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-white md:text-2xl">
                  Toutes les fiches ({listings.length})
                </h1>
                <button
                  type="button"
                  onClick={() => setTab("seed")}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-electric-lime px-4 text-sm font-semibold text-charcoal-deep"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Saisie rapide</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-[24px] bg-white text-[#111111]">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead className="border-b border-outline-variant bg-ice-blue">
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
                    {listings.map((item) => (
                      <tr
                        key={item.id}
                        className={cn(
                          !item.is_verified && item.status === "published"
                            ? "bg-soft-lime"
                            : "bg-white",
                        )}
                      >
                        <td className="px-5 py-4">
                          <Link
                            href={`/fiche/${item.slug}`}
                            className="flex items-center gap-1.5 font-semibold text-[#111111] hover:underline"
                          >
                            <span>{item.title}</span>
                            {item.is_verified ? (
                              <BadgeCheck
                                className="h-4 w-4 shrink-0 text-whatsapp"
                                aria-label="Vérifié"
                              />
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
                            {item.expires_at
                              ? ` · Exp. ${new Intl.DateTimeFormat("fr-FR", {
                                  day: "numeric",
                                  month: "short",
                                }).format(new Date(item.expires_at))}`
                              : ""}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex rounded-full bg-sky-wash px-2.5 py-0.5 text-xs font-medium">
                            {item.islandShort} · {item.city}
                          </span>
                          <p className="mt-1 text-xs text-surface-variant-text">
                            {item.categoryName}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-xs font-medium text-surface-variant-text tabular-nums">
                          {item.views_count} vues · {item.contact_clicks_count} clics
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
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
                                "min-h-11 rounded-full px-4 text-xs font-semibold",
                                item.is_verified
                                  ? "border border-outline-variant bg-white text-[#111111]"
                                  : "bg-electric-lime text-charcoal-deep",
                              )}
                            >
                              {item.is_verified ? "Retirer ✓" : "Vérifier ✓"}
                            </button>

                            {item.listing_type === "annonce" ? (
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    extendListingExpirationAction(item.id),
                                  )
                                }
                                title="Prolonger de 30 jours"
                                className="inline-flex min-h-11 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111]"
                              >
                                <CalendarClock
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>+30j</span>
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
                              className="min-h-11 rounded-full border border-outline-variant bg-white px-4 text-xs font-semibold text-[#111111]"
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
                              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-error-red bg-white text-error-red"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}

          {tab === "seed" ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-white md:text-2xl">
                  Saisie rapide (Pré-remplissage)
                </h1>
                <span className="rounded-full bg-soft-lime px-3 py-1 text-xs font-semibold text-charcoal-deep">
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
                    className="min-h-12 rounded-2xl border border-outline-variant bg-ice-blue px-4 text-base"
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
                    className="min-h-12 rounded-2xl border border-outline-variant bg-ice-blue px-4 text-base"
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
                    className="min-h-12 rounded-2xl border border-outline-variant bg-ice-blue px-4 text-base"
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
                    className="min-h-12 rounded-2xl border border-outline-variant bg-ice-blue px-4 text-base"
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
                    className="min-h-12 rounded-2xl border border-outline-variant bg-ice-blue px-4 text-base"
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
                    className="min-h-12 rounded-2xl border border-outline-variant bg-ice-blue px-4 text-base tabular-nums"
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
                    className="min-h-12 rounded-2xl border border-outline-variant bg-ice-blue px-4 text-base"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-price" className="text-sm font-medium">
                    Prix KMF (optionnel)
                  </label>
                  <input
                    id="seed-price"
                    type="text"
                    inputMode="numeric"
                    value={seedPrice}
                    onChange={(e) => setSeedPrice(e.target.value)}
                    className="min-h-12 rounded-2xl border border-outline-variant bg-ice-blue px-4 text-base tabular-nums"
                  />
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
                    className="min-h-12 rounded-2xl border border-outline-variant bg-ice-blue px-4 text-base"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 md:col-span-2">
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-ice-blue px-4">
                    <input
                      type="checkbox"
                      checked={seedWhatsApp}
                      onChange={(e) => setSeedWhatsApp(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-sm font-medium">WhatsApp</span>
                  </label>

                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-soft-lime px-4">
                    <input
                      type="checkbox"
                      checked={seedVerified}
                      onChange={(e) => setSeedVerified(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-sm font-semibold">
                      Marquer Vérifié ✓
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="ml-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-electric-lime px-7 text-base font-semibold text-charcoal-deep"
                  >
                    <Plus className="h-5 w-5" aria-hidden="true" />
                    <span>Ajouter cette fiche</span>
                  </button>
                </div>
              </form>
            </>
          ) : null}
        </section>
      </main>
    </div>
  );
}
