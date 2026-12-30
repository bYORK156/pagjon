"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminCalculator } from "@/components/admin/AdminCalculator";
import { AdminCollaborationPanel } from "@/components/admin/AdminCollaborationPanel";
import { AdminDocumentsOffice } from "@/components/admin/AdminDocumentsOffice";
import { AdminGalleryPanel } from "@/components/admin/AdminGalleryPanel";
import { AdminPresentationStudio } from "@/components/admin/AdminPresentationStudio";
import { AdminPrintDirectory } from "@/components/admin/AdminPrintDirectory";
import { AdminReportingView } from "@/components/admin/AdminReportingView";
import { AdminSpreadsheet } from "@/components/admin/AdminSpreadsheet";
import { ListingInspectorModal } from "@/components/admin/ListingInspectorModal";
import { LiveWorldClocks } from "@/components/admin/LiveWorldClocks";
import type {
  AdminListingItem,
  AdminReportItem,
  AdminTab,
} from "@/components/admin/types";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  adminBulkUpdateListingsStatusAction,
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
  AdminAssetRow,
  AdminDocumentRow,
  AdminNoteRow,
  BannerPlacement,
  CategoryRow,
  IslandCode,
  ListingStatus,
  ListingType,
  LocationRow,
  PrintDirectoryEntryRow,
  ReportReason,
} from "@/types/database";

export type { AdminListingItem, AdminReportItem };

interface AdminDashboardProps {
  listings: AdminListingItem[];
  reports: AdminReportItem[];
  banners: AdBannerRow[];
  documents: AdminDocumentRow[];
  notes: AdminNoteRow[];
  assets: AdminAssetRow[];
  printEntries: PrintDirectoryEntryRow[];
  categories: CategoryRow[];
  locations: LocationRow[];
  adminEmail: string;
}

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
  documents,
  notes,
  assets,
  printEntries,
  categories,
  locations,
  adminEmail,
}: AdminDashboardProps) {
  const router = useRouter();
  const pendingListings = useMemo(
    () => listings.filter((l) => l.status === "pending"),
    [listings],
  );
  const openTasksCount = useMemo(
    () => notes.filter((n) => n.status !== "done").length,
    [notes],
  );

  const [tab, setTab] = useState<AdminTab>("overview");
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [inspectedListingId, setInspectedListingId] = useState<string | null>(
    null,
  );
  const [pendingDocLogoUrl, setPendingDocLogoUrl] = useState<string | null>(
    null,
  );

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  // Directory filters + search + bulk selection
  const [listQuery, setListQuery] = useState("");
  const [listStatusFilter, setListStatusFilter] = useState<
    ListingStatus | "all"
  >("all");
  const [listTypeFilter, setListTypeFilter] = useState<ListingType | "all">(
    "all",
  );
  const [listIslandFilter, setListIslandFilter] = useState<IslandCode | "all">(
    "all",
  );
  const [listPlanFilter, setListPlanFilter] = useState<
    "all" | "paid" | "free" | "unclaimed"
  >("all");
  const [listSort, setListSort] = useState<"recent" | "views" | "clicks">(
    "recent",
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Quick Seed state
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

  const inspectedListing = useMemo(
    () => listings.find((l) => l.id === inspectedListingId) ?? null,
    [listings, inspectedListingId],
  );

  const inspectedReports = useMemo(
    () =>
      inspectedListing
        ? reports.filter((r) => r.listing_id === inspectedListing.id)
        : [],
    [reports, inspectedListing],
  );

  const filteredListings = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    const filtered = listings.filter((item) => {
      if (listStatusFilter !== "all" && item.status !== listStatusFilter)
        return false;
      if (listTypeFilter !== "all" && item.listing_type !== listTypeFilter)
        return false;
      if (listIslandFilter !== "all" && item.island !== listIslandFilter)
        return false;
      if (listPlanFilter === "paid" && !isActivelyFeatured(item)) return false;
      if (listPlanFilter === "free" && isActivelyFeatured(item)) return false;
      if (listPlanFilter === "unclaimed" && item.is_claimed) return false;
      if (
        q &&
        !`${item.title} ${item.description ?? ""} ${item.city} ${item.categoryName} ${item.phone_number}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (listSort === "views") return b.views_count - a.views_count;
      if (listSort === "clicks")
        return b.contact_clicks_count - a.contact_clicks_count;
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });
  }, [
    listings,
    listQuery,
    listStatusFilter,
    listTypeFilter,
    listIslandFilter,
    listPlanFilter,
    listSort,
  ]);

  function notify(type: "success" | "error", text: string) {
    setFeedback({ type, text });
  }

  function runAction(
    fn: () => Promise<{ success: boolean; message: string }>,
    closeInspectorAfter = false,
  ) {
    setFeedback(null);
    startTransition(async () => {
      const result = await fn();
      setFeedback({
        type: result.success ? "success" : "error",
        text: result.message,
      });
      if (result.success) {
        if (closeInspectorAfter) setInspectedListingId(null);
        router.refresh();
      }
    });
  }

  function toggleRowSelection(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAllFiltered() {
    if (
      filteredListings.length > 0 &&
      filteredListings.every((l) => selectedIds.has(l.id))
    ) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredListings.map((l) => l.id)));
    }
  }

  function handleBulkStatus(nextStatus: ListingStatus) {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    runAction(async () => {
      const res = await adminBulkUpdateListingsStatusAction(ids, nextStatus);
      if (res.success) setSelectedIds(new Set());
      return res;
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

  const navGroups: Array<{
    group: string;
    items: Array<{
      key: AdminTab;
      label: string;
      icon: string;
      badge?: number;
      alertBadge?: boolean;
    }>;
  }> = [
    {
      group: "Business & Annuaire",
      items: [
        { key: "overview", label: "Reporting & KPIs", icon: "analytics" },
        {
          key: "pending",
          label: "À valider",
          icon: "pending_actions",
          badge: pendingListings.length,
          alertBadge: pendingListings.length > 0,
        },
        {
          key: "reports",
          label: "Signalements",
          icon: "flag",
          badge: reports.length,
          alertBadge: reports.length > 0,
        },
        {
          key: "listings",
          label: "Fiches & Annonces",
          icon: "list_alt",
          badge: listings.length,
        },
        {
          key: "banners",
          label: "Régie Publicités",
          icon: "campaign",
          badge: banners.length,
        },
        { key: "seed", label: "Saisie rapide", icon: "add_business" },
      ],
    },
    {
      group: "Édition Papier",
      items: [
        {
          key: "print-directory",
          label: "Annuaire Papier 2027",
          icon: "menu_book",
          badge: printEntries.length,
        },
      ],
    },
    {
      group: "Pajkom Office",
      items: [
        {
          key: "documents",
          label: "Word & Markdown",
          icon: "description",
          badge: documents.filter(
            (d) => d.doc_type !== "spreadsheet" && d.doc_type !== "presentation",
          ).length,
        },
        {
          key: "spreadsheet",
          label: "Excel & Tableur",
          icon: "table_chart",
          badge: documents.filter((d) => d.doc_type === "spreadsheet").length,
        },
        {
          key: "presentations",
          label: "PowerPoint",
          icon: "slideshow",
          badge: documents.filter((d) => d.doc_type === "presentation").length,
        },
        {
          key: "gallery",
          label: "Galerie & Logos",
          icon: "photo_library",
          badge: assets.length,
        },
        {
          key: "collaboration",
          label: "Collaboration",
          icon: "forum",
          badge: openTasksCount,
        },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      <SiteHeader activeTab="none" />

      {/* Top Executive Utility Bar (Clocks, Calculator, Refresh, Admin Account) */}
      <div className="border-b border-outline-variant bg-surface-canvas/90">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-deep-charcoal px-3 py-1 text-xs font-bold text-sun-gold">
              <MaterialIcon name="dashboard" className="text-[16px]" />
              <span>Cockpit Admin</span>
            </span>
            <LiveWorldClocks />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCalculatorOpen((v) => !v)}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors",
                calculatorOpen
                  ? "bg-deep-charcoal text-sun-gold"
                  : "border border-[#111111]/25 bg-white text-[#111111] hover:bg-sun-gold-soft",
              )}
            >
              <MaterialIcon name="calculate" className="text-[18px]" />
              <span>Calculatrice / KMF-€</span>
            </button>

            <button
              type="button"
              onClick={() => router.refresh()}
              title="Actualiser les données en direct"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-white text-[#111111] hover:bg-sun-gold-soft"
            >
              <MaterialIcon name="refresh" className="text-[18px]" />
            </button>

            <span
              title={adminEmail}
              className="hidden h-10 items-center gap-2 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] sm:inline-flex"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sun-gold text-[10px] font-bold text-charcoal-deep">
                AD
              </span>
              <span className="max-w-[140px] truncate">{adminEmail}</span>
            </span>

            <form action={adminSignOutAction}>
              <button
                type="submit"
                aria-label="Se déconnecter"
                title="Se déconnecter"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-white text-[#111111] hover:bg-flag-red hover:text-white"
              >
                <MaterialIcon name="logout" className="text-[18px]" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Mobile Horizontal Navigation Strip */}
      <div className="overflow-x-auto border-b border-outline-variant bg-deep-charcoal px-3 py-2 lg:hidden">
        <div className="inline-flex min-w-max items-center gap-1.5">
          {allNavItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors",
                tab === item.key
                  ? "bg-sun-gold text-charcoal-deep"
                  : "text-white hover:text-sun-gold",
              )}
            >
              <MaterialIcon name={item.icon} className="text-[17px]" />
              <span>{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                    tab === item.key
                      ? "bg-deep-charcoal text-sun-gold"
                      : item.alertBadge
                        ? "bg-flag-red text-white"
                        : "bg-white/15 text-white",
                  )}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {/* Main Executive Shell: Left Sidebar (Desktop) + Active Workspace */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-6 px-4 py-5 md:px-6 lg:grid-cols-12">
        {/* Desktop Sidebar Command Rail */}
        <aside className="hidden lg:col-span-3 lg:block xl:col-span-2">
          <nav
            aria-label="Navigation Cockpit Admin"
            className="sticky top-20 flex flex-col gap-5 rounded-[28px] bg-deep-charcoal p-3.5 text-white shadow-lg"
          >
            {navGroups.map((grp) => (
              <div key={grp.group} className="flex flex-col gap-1">
                <p className="px-3 pb-1 text-[11px] font-semibold text-dark-surface-variant-text">
                  {grp.group}
                </p>
                {grp.items.map((item) => {
                  const active = tab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTab(item.key)}
                      className={cn(
                        "flex min-h-11 w-full items-center justify-between gap-2 rounded-2xl px-3 text-left text-xs font-semibold transition-colors",
                        active
                          ? "bg-sun-gold text-charcoal-deep"
                          : "text-white hover:bg-charcoal-surface hover:text-sun-gold",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <MaterialIcon
                          name={item.icon}
                          className="shrink-0 text-[19px]"
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badge === "number" && item.badge > 0 ? (
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums",
                            active
                              ? "bg-deep-charcoal text-sun-gold"
                              : item.alertBadge
                                ? "bg-flag-red text-white"
                                : "bg-white/15 text-white",
                          )}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}

            <div className="border-t border-white/10 pt-3">
              <Link
                href="/"
                className="flex min-h-10 items-center gap-2 rounded-2xl px-3 text-xs font-medium text-dark-surface-variant-text hover:bg-charcoal-surface hover:text-white"
              >
                <MaterialIcon name="open_in_new" className="text-[16px]" />
                <span>Voir le site public</span>
              </Link>
            </div>
          </nav>
        </aside>

        {/* Main Workspace Column */}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex flex-col gap-5 pb-12 lg:col-span-9 xl:col-span-10"
        >
          {feedback ? (
            <div
              role="status"
              className={cn(
                "flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-medium",
                feedback.type === "success"
                  ? "border border-[#111111]/20 bg-sun-gold-soft text-charcoal-deep"
                  : "border border-flag-red bg-white text-flag-red",
              )}
            >
              <span>{feedback.text}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                aria-label="Fermer la notification"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/10"
              >
                <MaterialIcon name="close" className="text-[16px]" />
              </button>
            </div>
          ) : null}

          {/* TAB 1: REPORTING & EXECUTIVE OVERVIEW */}
          {tab === "overview" ? (
            <AdminReportingView
              listings={listings}
              reports={reports}
              banners={banners}
              categories={categories}
              onInspectListing={(item) => setInspectedListingId(item.id)}
              onNavigateTab={setTab}
            />
          ) : null}

          {/* TAB 2: PENDING MODERATION QUEUE (WITH CLICK-TO-INSPECT) */}
          {tab === "pending" ? (
            <section className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111] tabular-nums">
                    Fiches à valider ({pendingListings.length})
                  </h1>
                  <p className="text-sm text-surface-variant-text">
                    Cliquez sur une annonce ou sur « Inspecter » pour voir
                    photos, audio, texte complet et diagnostic de sécurité avant
                    validation.
                  </p>
                </div>
              </div>

              {pendingListings.length === 0 ? (
                <div className="rounded-[24px] border border-outline-variant bg-white p-10 text-center">
                  <MaterialIcon
                    name="check_circle"
                    className="mx-auto text-[40px] text-comoros-green"
                  />
                  <p className="mt-2 text-base font-semibold text-[#111111]">
                    Aucune fiche en attente de modération
                  </p>
                  <p className="mt-1 text-sm text-surface-variant-text">
                    Toutes les soumissions ont déjà été traitées.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-[24px] border-2 border-[#111111] bg-white">
                  <table className="w-full min-w-[780px] border-collapse text-left">
                    <thead className="border-b border-outline-variant bg-surface-canvas">
                      <tr>
                        <th className="px-5 py-3.5 text-xs font-semibold text-surface-variant-text">
                          Fiche soumise (cliquez pour inspecter)
                        </th>
                        <th className="px-4 py-3.5 text-xs font-semibold text-surface-variant-text">
                          Médias &amp; Zone
                        </th>
                        <th className="px-4 py-3.5 text-xs font-semibold text-surface-variant-text">
                          Type
                        </th>
                        <th className="px-5 py-3.5 text-right text-xs font-semibold text-surface-variant-text">
                          Décision rapide
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {pendingListings.map((item) => (
                        <tr
                          key={item.id}
                          className="bg-sun-gold-soft/45 transition-colors hover:bg-sun-gold-soft/80"
                        >
                          <td className="px-5 py-4">
                            <button
                              type="button"
                              onClick={() => setInspectedListingId(item.id)}
                              className="text-left group"
                            >
                              <p className="font-semibold text-[#111111] group-hover:underline">
                                {item.title}
                              </p>
                              <p className="line-clamp-1 max-w-md text-xs text-surface-variant-text">
                                {item.description ||
                                  "Aucune description saisie"}
                              </p>
                              <p className="mt-0.5 text-xs font-medium text-muted-gray tabular-nums">
                                {displayPhoneNumber(item.phone_number)} ·{" "}
                                {new Date(item.created_at).toLocaleDateString(
                                  "fr-FR",
                                )}
                              </p>
                            </button>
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
                            <div className="mt-1.5 flex items-center gap-2 text-[11px] font-medium text-surface-variant-text">
                              <span>{item.categoryName}</span>
                              {item.image_urls.length > 0 ? (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 font-semibold text-[#111111]">
                                  <MaterialIcon
                                    name="photo"
                                    className="text-[13px]"
                                  />
                                  {item.image_urls.length}
                                </span>
                              ) : null}
                              {item.audio_url ? (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-deep-charcoal px-2 py-0.5 font-semibold text-sun-gold">
                                  <MaterialIcon
                                    name="mic"
                                    className="text-[13px]"
                                  />
                                  Audio
                                </span>
                              ) : null}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-xs font-bold uppercase text-surface-variant-text">
                            {item.listing_type}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setInspectedListingId(item.id)}
                                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[#111111] bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-surface-canvas"
                              >
                                <MaterialIcon
                                  name="visibility"
                                  className="text-[16px]"
                                />
                                <span>Inspecter</span>
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  runAction(() =>
                                    approveListingAction(item.id, false),
                                  )
                                }
                                className="inline-flex min-h-10 items-center gap-1 rounded-full bg-sun-gold px-3.5 text-xs font-semibold text-charcoal-deep"
                              >
                                <MaterialIcon
                                  name="check"
                                  className="text-[16px]"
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
                                className="inline-flex min-h-10 items-center gap-1 rounded-full bg-comoros-green px-3.5 text-xs font-semibold text-white"
                              >
                                <MaterialIcon
                                  name="verified"
                                  className="text-[16px]"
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
                                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-flag-red bg-white px-3.5 text-xs font-semibold text-flag-red hover:bg-flag-red hover:text-white"
                              >
                                <MaterialIcon
                                  name="close"
                                  className="text-[16px]"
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
            </section>
          ) : null}

          {/* TAB 3: REPORTS */}
          {tab === "reports" ? (
            <section className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                    Signalements ouverts ({reports.length})
                  </h1>
                  <p className="text-sm text-surface-variant-text">
                    Inspectez chaque fiche signalée avant de classer, masquer ou
                    supprimer.
                  </p>
                </div>
              </div>

              {reports.length === 0 ? (
                <div className="rounded-[24px] border border-outline-variant bg-white p-10 text-center text-sm text-surface-variant-text">
                  Aucun signalement ouvert pour le moment. Tout est propre !
                </div>
              ) : (
                <div className="overflow-x-auto rounded-[24px] border-2 border-[#111111] bg-white">
                  <table className="w-full min-w-[700px] border-collapse text-left">
                    <thead className="border-b border-outline-variant bg-surface-canvas">
                      <tr>
                        <th className="px-5 py-3.5 text-xs font-semibold text-surface-variant-text">
                          Fiche signalée
                        </th>
                        <th className="px-4 py-3.5 text-xs font-semibold text-surface-variant-text">
                          Île
                        </th>
                        <th className="px-4 py-3.5 text-xs font-semibold text-surface-variant-text">
                          Motif
                        </th>
                        <th className="px-5 py-3.5 text-right text-xs font-semibold text-surface-variant-text">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {reports.map((report) => (
                        <tr key={report.id}>
                          <td className="px-5 py-4">
                            <button
                              type="button"
                              onClick={() =>
                                setInspectedListingId(report.listing_id)
                              }
                              className="text-left font-semibold text-[#111111] hover:underline"
                            >
                              {report.listingTitle}
                            </button>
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
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setInspectedListingId(report.listing_id)
                                }
                                className="min-h-10 rounded-full border border-[#111111] bg-white px-3.5 text-xs font-semibold text-[#111111]"
                              >
                                Inspecter
                              </button>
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
                                className="min-h-10 rounded-full bg-sun-gold px-3.5 text-xs font-semibold text-charcoal-deep"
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
                                className="min-h-10 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-[#111111]"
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
                                className="min-h-10 rounded-full border border-flag-red bg-white px-3.5 text-xs font-semibold text-flag-red hover:bg-flag-red hover:text-white"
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
            </section>
          ) : null}

          {/* TAB 4: ALL LISTINGS (SEARCH + FILTERS + BULK ACTIONS + FULL INSPECTOR) */}
          {tab === "listings" ? (
            <section className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111] tabular-nums">
                    Fiches &amp; Annonces ({filteredListings.length} /{" "}
                    {listings.length})
                  </h1>
                  <p className="text-sm text-surface-variant-text">
                    Cliquez sur une fiche pour inspecter son contenu complet, la
                    modifier, la sponsoriser ou la modérer.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("seed")}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sun-gold px-5 text-xs font-semibold text-charcoal-deep"
                >
                  <MaterialIcon name="add" className="text-[18px]" />
                  <span>Nouvelle fiche</span>
                </button>
              </div>

              {/* Search & Multi-Filter Bar */}
              <div className="grid grid-cols-1 gap-2.5 rounded-[22px] border border-outline-variant bg-white p-3.5 md:grid-cols-12">
                <div className="flex items-center gap-2 rounded-full border border-outline-variant bg-surface-canvas px-3.5 md:col-span-4">
                  <MaterialIcon
                    name="search"
                    className="text-[18px] text-surface-variant-text"
                  />
                  <input
                    type="search"
                    value={listQuery}
                    onChange={(e) => setListQuery(e.target.value)}
                    placeholder="Titre, ville, téléphone, mot-clé..."
                    className="min-h-10 w-full border-0 bg-transparent text-xs text-[#111111] focus:ring-0"
                  />
                </div>

                <select
                  value={listStatusFilter}
                  onChange={(e) =>
                    setListStatusFilter(e.target.value as ListingStatus | "all")
                  }
                  className="min-h-10 rounded-full border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold md:col-span-2"
                >
                  <option value="all">Tous statuts</option>
                  <option value="published">En ligne</option>
                  <option value="pending">En attente</option>
                  <option value="archived">Archivées</option>
                  <option value="rejected">Refusées</option>
                </select>

                <select
                  value={listTypeFilter}
                  onChange={(e) =>
                    setListTypeFilter(e.target.value as ListingType | "all")
                  }
                  className="min-h-10 rounded-full border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold md:col-span-2"
                >
                  <option value="all">Tous types</option>
                  <option value="pro">Pros</option>
                  <option value="annonce">Annonces</option>
                  <option value="entraide">Entraide</option>
                </select>

                <select
                  value={listIslandFilter}
                  onChange={(e) =>
                    setListIslandFilter(e.target.value as IslandCode | "all")
                  }
                  className="min-h-10 rounded-full border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold md:col-span-2"
                >
                  <option value="all">Toutes îles</option>
                  {ISLANDS.map((i) => (
                    <option key={i.code} value={i.code}>
                      {i.shortLabel}
                    </option>
                  ))}
                </select>

                <select
                  value={listPlanFilter}
                  onChange={(e) =>
                    setListPlanFilter(
                      e.target.value as "all" | "paid" | "free" | "unclaimed",
                    )
                  }
                  className="min-h-10 rounded-full border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold md:col-span-1"
                >
                  <option value="all">Offre</option>
                  <option value="paid">Payant</option>
                  <option value="free">Gratuit</option>
                  <option value="unclaimed">Non rev.</option>
                </select>

                <select
                  value={listSort}
                  onChange={(e) =>
                    setListSort(e.target.value as "recent" | "views" | "clicks")
                  }
                  className="min-h-10 rounded-full border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold md:col-span-1"
                >
                  <option value="recent">Récent</option>
                  <option value="views">Vues</option>
                  <option value="clicks">Clics</option>
                </select>
              </div>

              {/* Bulk Actions Bar */}
              {selectedIds.size > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-deep-charcoal px-4 py-3 text-xs text-white">
                  <span className="font-semibold text-sun-gold tabular-nums">
                    {selectedIds.size} fiche(s) sélectionnée(s)
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleBulkStatus("published")}
                      className="min-h-9 rounded-full bg-comoros-green px-3.5 font-semibold text-white"
                    >
                      Publier la sélection
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleBulkStatus("archived")}
                      className="min-h-9 rounded-full bg-white/15 px-3.5 font-semibold text-white hover:bg-white/25"
                    >
                      Archiver
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleBulkStatus("rejected")}
                      className="min-h-9 rounded-full bg-flag-red px-3.5 font-semibold text-white"
                    >
                      Rejeter
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIds(new Set())}
                      className="min-h-9 rounded-full px-3 text-dark-surface-variant-text hover:text-white"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="overflow-x-auto rounded-[24px] border-2 border-[#111111] bg-white">
                <table className="w-full min-w-[840px] border-collapse text-left">
                  <thead className="border-b border-outline-variant bg-surface-canvas">
                    <tr>
                      <th className="w-10 px-4 py-3.5">
                        <input
                          type="checkbox"
                          aria-label="Tout sélectionner"
                          checked={
                            filteredListings.length > 0 &&
                            filteredListings.every((l) => selectedIds.has(l.id))
                          }
                          onChange={toggleSelectAllFiltered}
                          className="h-4 w-4 accent-deep-charcoal"
                        />
                      </th>
                      <th className="px-4 py-3.5 text-xs font-semibold text-surface-variant-text">
                        Fiche (cliquez pour inspecter)
                      </th>
                      <th className="px-4 py-3.5 text-xs font-semibold text-surface-variant-text">
                        Zone &amp; Catégorie
                      </th>
                      <th className="px-4 py-3.5 text-xs font-semibold text-surface-variant-text">
                        Perf.
                      </th>
                      <th className="px-5 py-3.5 text-right text-xs font-semibold text-surface-variant-text">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {filteredListings.map((item) => {
                      const isSponsored = isActivelyFeatured(item);
                      return (
                        <tr
                          key={item.id}
                          className={cn(
                            "transition-colors hover:bg-surface-canvas/50",
                            isSponsored && "bg-sun-gold-soft/40",
                          )}
                        >
                          <td className="px-4 py-4">
                            <input
                              type="checkbox"
                              aria-label={`Sélectionner ${item.title}`}
                              checked={selectedIds.has(item.id)}
                              onChange={() => toggleRowSelection(item.id)}
                              className="h-4 w-4 accent-deep-charcoal"
                            />
                          </td>
                          <td className="px-4 py-4">
                            <button
                              type="button"
                              onClick={() => setInspectedListingId(item.id)}
                              className="flex flex-col gap-1 text-left group"
                            >
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold text-[#111111] group-hover:underline">
                                  {item.title}
                                </span>
                                {item.is_verified ? (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-comoros-green px-2 py-0.5 text-[10px] font-semibold text-white">
                                    <MaterialIcon
                                      name="verified"
                                      className="text-[12px]"
                                    />
                                    Vérifié
                                  </span>
                                ) : null}
                                {isSponsored ? (
                                  <span className="rounded-full bg-deep-charcoal px-2 py-0.5 text-[10px] font-semibold text-sun-gold">
                                    Payant · Sponsor
                                  </span>
                                ) : null}
                                {!item.is_claimed ? (
                                  <span className="rounded-full bg-warning px-2 py-0.5 text-[10px] font-semibold text-charcoal-deep">
                                    À revendiquer
                                  </span>
                                ) : null}
                              </div>
                              <p className="text-xs font-medium text-surface-variant-text tabular-nums">
                                {displayPhoneNumber(item.phone_number)} ·{" "}
                                {item.status === "pending"
                                  ? "En attente"
                                  : item.status === "rejected"
                                    ? "Refusée"
                                    : item.status === "archived"
                                      ? "Archivée"
                                      : "En ligne"}
                                {item.image_urls.length > 0
                                  ? ` · ${item.image_urls.length} photo(s)`
                                  : ""}
                                {item.audio_url ? " · Vocal" : ""}
                              </p>
                            </button>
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
                            <p className="font-semibold text-[#111111]">
                              {item.views_count} vues
                            </p>
                            <p>{item.contact_clicks_count} clics</p>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setInspectedListingId(item.id)}
                                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[#111111] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
                              >
                                <MaterialIcon
                                  name="visibility"
                                  className="text-[16px]"
                                />
                                <span>Ouvrir</span>
                              </button>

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
                                  "inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-xs font-semibold",
                                  item.is_verified
                                    ? "border border-outline-variant bg-white text-[#111111]"
                                    : "bg-comoros-green text-white",
                                )}
                              >
                                <MaterialIcon
                                  name="verified"
                                  className="text-[15px]"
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
                                  className="inline-flex min-h-10 items-center gap-1 rounded-full bg-deep-charcoal px-3 text-xs font-semibold text-sun-gold"
                                >
                                  <span>Stop sponsor</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() =>
                                    runAction(() =>
                                      setListingFeaturedAction(item.id, 30),
                                    )
                                  }
                                  className="inline-flex min-h-10 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
                                >
                                  <MaterialIcon
                                    name="auto_awesome"
                                    className="text-[15px]"
                                  />
                                  <span>+30j</span>
                                </button>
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
                                  className="min-h-10 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111]"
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
                                  title="Prolonger de 30 jours"
                                  className="min-h-10 rounded-full border border-outline-variant bg-white px-2.5 text-xs font-semibold text-[#111111]"
                                >
                                  Exp +30j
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
                                className="min-h-10 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111]"
                              >
                                {item.status === "published"
                                  ? "Masquer"
                                  : "Publier"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {/* TAB 5: DIRECT AD BANNERS */}
          {tab === "banners" ? (
            <section className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111] tabular-nums">
                    Régie Publicitaire Directe ({banners.length})
                  </h1>
                  <p className="text-sm text-surface-variant-text">
                    Vendez vos emplacements Accueil et Catégories en direct avec
                    suivi des clics natif.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleCreateBanner}
                className="grid grid-cols-1 gap-4 rounded-[24px] border-2 border-[#111111] bg-white p-5 text-[#111111] md:grid-cols-2 md:p-6"
              >
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="banner-title" className="text-xs font-semibold">
                    Titre annonceur *
                  </label>
                  <input
                    id="banner-title"
                    type="text"
                    required
                    value={bannerTitle}
                    onChange={(e) => setBannerTitle(e.target.value)}
                    placeholder="Ex : Partenaire Fondateur — Transit Comores"
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-target-url"
                    className="text-xs font-semibold"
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
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-placement"
                    className="text-xs font-semibold"
                  >
                    Emplacement *
                  </label>
                  <select
                    id="banner-placement"
                    value={bannerPlacement}
                    onChange={(e) =>
                      setBannerPlacement(e.target.value as BannerPlacement)
                    }
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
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
                    className="text-xs font-semibold"
                  >
                    Catégorie ciblée (si category_top)
                  </label>
                  <select
                    id="banner-category"
                    value={bannerCategoryId}
                    disabled={bannerPlacement !== "category_top"}
                    onChange={(e) => setBannerCategoryId(e.target.value)}
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm disabled:opacity-50"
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
                    className="text-xs font-semibold"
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
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 py-2 text-xs"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-image-url"
                    className="text-xs font-semibold"
                  >
                    Ou URL d&apos;image directe
                  </label>
                  <input
                    id="banner-image-url"
                    type="text"
                    value={bannerImageUrl}
                    onChange={(e) => setBannerImageUrl(e.target.value)}
                    placeholder="https://... ou /images/..."
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-starts-at"
                    className="text-xs font-semibold"
                  >
                    Début d&apos;affichage
                  </label>
                  <input
                    id="banner-starts-at"
                    type="date"
                    value={bannerStartsAt}
                    onChange={(e) => setBannerStartsAt(e.target.value)}
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="banner-ends-at"
                    className="text-xs font-semibold"
                  >
                    Fin d&apos;affichage
                  </label>
                  <input
                    id="banner-ends-at"
                    type="date"
                    value={bannerEndsAt}
                    onChange={(e) => setBannerEndsAt(e.target.value)}
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 md:col-span-2">
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-sun-gold-soft px-4">
                    <input
                      type="checkbox"
                      checked={bannerActive}
                      onChange={(e) => setBannerActive(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-xs font-semibold">
                      Active immédiatement
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-sun-gold px-6 text-sm font-semibold text-charcoal-deep"
                  >
                    <MaterialIcon name="campaign" className="text-[19px]" />
                    <span>Ajouter la bannière</span>
                  </button>
                </div>
              </form>

              {banners.length === 0 ? (
                <div className="rounded-[24px] border border-outline-variant bg-white p-8 text-center text-sm text-surface-variant-text">
                  Aucune bannière configurée pour le moment.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-[24px] border border-outline-variant bg-white">
                  <table className="w-full min-w-[700px] border-collapse text-left">
                    <thead className="border-b border-outline-variant bg-surface-canvas">
                      <tr>
                        <th className="px-5 py-3.5 text-xs font-semibold text-surface-variant-text">
                          Bannière
                        </th>
                        <th className="px-4 py-3.5 text-xs font-semibold text-surface-variant-text">
                          Emplacement
                        </th>
                        <th className="px-4 py-3.5 text-xs font-semibold text-surface-variant-text">
                          Clics
                        </th>
                        <th className="px-5 py-3.5 text-right text-xs font-semibold text-surface-variant-text">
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
                            <td className="px-4 py-4 text-sm font-bold text-[#111111] tabular-nums">
                              {banner.clicks_count}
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
                                    "min-h-10 rounded-full px-4 text-xs font-semibold",
                                    banner.is_active
                                      ? "border border-outline-variant bg-white text-[#111111]"
                                      : "bg-sun-gold text-charcoal-deep",
                                  )}
                                >
                                  {banner.is_active ? "Pause" : "Activer"}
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
                                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-flag-red bg-white text-flag-red hover:bg-flag-red hover:text-white"
                                >
                                  <MaterialIcon
                                    name="delete"
                                    className="text-[17px]"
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
            </section>
          ) : null}

          {/* TAB 6: PRINT YELLOW PAGES DIRECTORY BUILDER */}
          {tab === "print-directory" ? (
            <AdminPrintDirectory
              entries={printEntries}
              categories={categories}
              assets={assets}
              onRefresh={() => router.refresh()}
              onNotify={notify}
            />
          ) : null}

          {/* TAB 7: WORD, LETTERS, CONTRACTS & MARKDOWN */}
          {tab === "documents" ? (
            <AdminDocumentsOffice
              documents={documents}
              assets={assets}
              adminEmail={adminEmail}
              pendingLogoUrl={pendingDocLogoUrl}
              onConsumePendingLogo={() => setPendingDocLogoUrl(null)}
              onRefresh={() => router.refresh()}
              onNotify={notify}
            />
          ) : null}

          {/* TAB 8: POWERPOINT STUDIO */}
          {tab === "presentations" ? (
            <AdminPresentationStudio
              documents={documents}
              assets={assets}
              onRefresh={() => router.refresh()}
              onNotify={notify}
            />
          ) : null}

          {/* TAB 9: SPREADSHEET / EXCEL */}
          {tab === "spreadsheet" ? (
            <AdminSpreadsheet
              documents={documents}
              listings={listings}
              onRefresh={() => router.refresh()}
              onNotify={notify}
            />
          ) : null}

          {/* TAB 10: ADMIN GALLERY (LOGOS, PHOTOS, TEMPLATES) */}
          {tab === "gallery" ? (
            <AdminGalleryPanel
              assets={assets}
              onUseAssetInDocument={(url, name) => {
                setPendingDocLogoUrl(url);
                setTab("documents");
                notify(
                  "success",
                  `« ${name} » chargé en en-tête de votre document Word/Lettre !`,
                );
              }}
              onRefresh={() => router.refresh()}
              onNotify={notify}
            />
          ) : null}

          {/* TAB 11: COLLABORATION & DECISIONS */}
          {tab === "collaboration" ? (
            <AdminCollaborationPanel
              notes={notes}
              documents={documents}
              onRefresh={() => router.refresh()}
              onNotify={notify}
            />
          ) : null}

          {/* TAB 9: QUICK SEED BATCH ENTRY */}
          {tab === "seed" ? (
            <section className="flex flex-col gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                  Saisie rapide (Pré-remplissage annuaire)
                </h1>
                <p className="text-sm text-surface-variant-text">
                  Ajoutez rapidement des fiches pros ou annonces en série (la
                  zone et la catégorie restent conservées entre chaque ajout).
                </p>
              </div>

              <form
                onSubmit={handleQuickSeed}
                className="grid grid-cols-1 gap-4 rounded-[24px] border-2 border-[#111111] bg-white p-5 text-[#111111] md:grid-cols-2 md:p-6"
              >
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-type" className="text-xs font-semibold">
                    Type
                  </label>
                  <select
                    id="seed-type"
                    value={seedType}
                    onChange={(e) => setSeedType(e.target.value as ListingType)}
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  >
                    <option value="pro">Professionnel</option>
                    <option value="annonce">Petite annonce</option>
                    <option value="entraide">Entraide</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="seed-category"
                    className="text-xs font-semibold"
                  >
                    Catégorie
                  </label>
                  <select
                    id="seed-category"
                    value={seedCategoryId}
                    onChange={(e) => setSeedCategoryId(Number(e.target.value))}
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name_fr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="seed-island"
                    className="text-xs font-semibold"
                  >
                    Île
                  </label>
                  <select
                    id="seed-island"
                    value={seedIsland}
                    onChange={(e) =>
                      handleIslandChange(e.target.value as IslandCode)
                    }
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  >
                    {ISLANDS.map((i) => (
                      <option key={i.code} value={i.code}>
                        {i.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-city" className="text-xs font-semibold">
                    Ville
                  </label>
                  <select
                    id="seed-city"
                    value={seedLocationId}
                    onChange={(e) => setSeedLocationId(Number(e.target.value))}
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  >
                    {islandLocations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-title" className="text-xs font-semibold">
                    Titre *
                  </label>
                  <input
                    id="seed-title"
                    type="text"
                    required
                    value={seedTitle}
                    onChange={(e) => setSeedTitle(e.target.value)}
                    placeholder="Ex : Pharmacie Volo-Volo"
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-phone" className="text-xs font-semibold">
                    Téléphone *
                  </label>
                  <input
                    id="seed-phone"
                    type="tel"
                    required
                    value={seedPhone}
                    onChange={(e) => setSeedPhone(e.target.value)}
                    placeholder="Ex : 331 23 45"
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="seed-landmark"
                    className="text-xs font-semibold"
                  >
                    Repère local
                  </label>
                  <input
                    id="seed-landmark"
                    type="text"
                    value={seedLandmark}
                    onChange={(e) => setSeedLandmark(e.target.value)}
                    placeholder="Ex : Face au marché"
                    className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seed-price" className="text-xs font-semibold">
                    Prix ({seedCurrency === "EUR" ? "€" : "KMF"}) (optionnel)
                  </label>
                  <div className="flex overflow-hidden rounded-2xl border border-outline-variant bg-surface-canvas">
                    <input
                      id="seed-price"
                      type="text"
                      inputMode={seedCurrency === "EUR" ? "decimal" : "numeric"}
                      value={seedPrice}
                      onChange={(e) => setSeedPrice(e.target.value)}
                      className="min-h-11 w-full flex-1 border-0 bg-transparent px-4 text-sm tabular-nums"
                    />
                    <div className="flex shrink-0 items-center gap-1 bg-surface-variant/60 p-1">
                      {(["KMF", "EUR"] as const).map((curr) => (
                        <button
                          key={curr}
                          type="button"
                          onClick={() => setSeedCurrency(curr)}
                          className={cn(
                            "min-h-9 rounded-xl px-2.5 text-xs font-semibold",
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
                    className="text-xs font-semibold"
                  >
                    Description
                  </label>
                  <textarea
                    id="seed-description"
                    rows={3}
                    value={seedDescription}
                    onChange={(e) => setSeedDescription(e.target.value)}
                    placeholder="Courte description utile..."
                    className="rounded-2xl border border-outline-variant bg-surface-canvas p-3.5 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-surface-canvas px-4">
                    <input
                      type="checkbox"
                      checked={seedWhatsApp}
                      onChange={(e) => setSeedWhatsApp(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-xs font-semibold">WhatsApp</span>
                  </label>

                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-flag-blue/40 px-4">
                    <input
                      type="checkbox"
                      checked={seedCurrency === "EUR" || seedAcceptsEur}
                      disabled={seedCurrency === "EUR"}
                      onChange={(e) => setSeedAcceptsEur(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-xs font-semibold">€ accepté</span>
                  </label>

                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-sun-gold-soft px-4">
                    <input
                      type="checkbox"
                      checked={seedVerified}
                      onChange={(e) => setSeedVerified(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-xs font-semibold">
                      Marquer Vérifié
                    </span>
                  </label>

                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-outline-variant bg-surface-canvas px-4">
                    <input
                      type="checkbox"
                      checked={seedUnclaimed}
                      onChange={(e) => setSeedUnclaimed(e.target.checked)}
                      className="h-4 w-4 accent-deep-charcoal"
                    />
                    <span className="text-xs font-semibold">
                      À revendiquer par le gérant
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-sun-gold px-6 text-sm font-semibold text-charcoal-deep"
                  >
                    <MaterialIcon name="add" className="text-[19px]" />
                    <span>Ajouter cette fiche</span>
                  </button>
                </div>
              </form>
            </section>
          ) : null}
        </main>
      </div>

      {/* Full Listing Inspector Modal (Accessible from any tab!) */}
      <ListingInspectorModal
        listing={inspectedListing}
        linkedReports={inspectedReports}
        isPending={isPending}
        onClose={() => setInspectedListingId(null)}
        onRunAction={runAction}
      />

      {/* Floating Calculator / KMF-EUR Converter / Quote Tool */}
      <AdminCalculator
        open={calculatorOpen}
        onClose={() => setCalculatorOpen(false)}
      />
    </div>
  );
}
