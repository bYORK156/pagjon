"use client";

import { useMemo, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { ISLANDS } from "@/lib/constants";
import { cn, getIslandBadgeWashClass, isActivelyFeatured } from "@/lib/utils";
import type { AdBannerRow, CategoryRow } from "@/types/database";
import type { AdminListingItem, AdminReportItem, AdminTab } from "./types";

interface AdminReportingViewProps {
  listings: AdminListingItem[];
  reports: AdminReportItem[];
  banners: AdBannerRow[];
  categories: CategoryRow[];
  onInspectListing: (listing: AdminListingItem) => void;
  onNavigateTab: (tab: AdminTab) => void;
}

type PeriodKey = "7d" | "30d" | "90d" | "all";

const KMF_PER_EUR = 491.97;

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(";"),
    )
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminReportingView({
  listings,
  reports,
  banners,
  categories,
  onInspectListing,
  onNavigateTab,
}: AdminReportingViewProps) {
  const [period, setPeriod] = useState<PeriodKey>("30d");
  const [sponsorMonthlyKmf, setSponsorMonthlyKmf] = useState(15000);
  const [bannerMonthlyKmf, setBannerMonthlyKmf] = useState(50000);
  const [referenceNow] = useState(() => Date.now());

  const metrics = useMemo(() => {
    const now = referenceNow;
    const dayMs = 24 * 60 * 60 * 1000;
    const periodDays =
      period === "7d" ? 7 : period === "30d" ? 30 : period === "90d" ? 90 : 3650;
    const periodStart = now - periodDays * dayMs;
    const prevStart = now - periodDays * 2 * dayMs;

    const currentListings = listings.filter(
      (l) => new Date(l.created_at).getTime() >= periodStart,
    );
    const prevListings = listings.filter((l) => {
      const t = new Date(l.created_at).getTime();
      return t >= prevStart && t < periodStart;
    });

    const published = listings.filter((l) => l.status === "published");
    const pending = listings.filter((l) => l.status === "pending");
    const archivedOrRejected = listings.filter(
      (l) => l.status === "archived" || l.status === "rejected",
    );

    const paidListings = listings.filter((l) => isActivelyFeatured(l));
    const freeListings = listings.filter((l) => !isActivelyFeatured(l));

    const activeBanners = banners.filter((b) => b.is_active);
    const totalBannerClicks = banners.reduce((s, b) => s + b.clicks_count, 0);

    const totalViews = listings.reduce((s, l) => s + l.views_count, 0);
    const totalClicks = listings.reduce((s, l) => s + l.contact_clicks_count, 0);
    const avgCtr = totalViews > 0 ? (totalClicks / totalViews) * 100 : 0;

    const verifiedCount = listings.filter((l) => l.is_verified).length;
    const unclaimedCount = listings.filter((l) => !l.is_claimed).length;
    const expiringSoon = listings.filter((l) => {
      if (!l.expires_at || l.status !== "published") return false;
      const diff = new Date(l.expires_at).getTime() - now;
      return diff > 0 && diff <= 7 * dayMs;
    });

    const deltaNew = currentListings.length - prevListings.length;
    const deltaPct =
      prevListings.length > 0
        ? Math.round((deltaNew / prevListings.length) * 100)
        : currentListings.length > 0
          ? 100
          : 0;

    // Revenue estimate
    const estSponsorRevenueKmf = paidListings.length * sponsorMonthlyKmf;
    const estBannerRevenueKmf = activeBanners.length * bannerMonthlyKmf;
    const estTotalRevenueKmf = estSponsorRevenueKmf + estBannerRevenueKmf;
    const estTotalRevenueEur = estTotalRevenueKmf / KMF_PER_EUR;

    // Time-series buckets (8 buckets for clean visual chart)
    const bucketCount = period === "7d" ? 7 : 8;
    const spanMs = (period === "all" ? 90 : periodDays) * dayMs;
    const bucketMs = spanMs / bucketCount;
    const chartStart = now - spanMs;

    const buckets = Array.from({ length: bucketCount }, (_, i) => {
      const start = chartStart + i * bucketMs;
      const end = start + bucketMs;
      const inBucket = listings.filter((l) => {
        const t = new Date(l.created_at).getTime();
        return t >= start && (i === bucketCount - 1 ? t <= end + 1000 : t < end);
      });
      const paidInBucket = inBucket.filter((l) => isActivelyFeatured(l)).length;
      const label = new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "short",
      }).format(new Date(start));
      return {
        label,
        total: inBucket.length,
        free: inBucket.length - paidInBucket,
        paid: paidInBucket,
      };
    });

    // By type
    const byType = (["pro", "annonce", "entraide"] as const).map((type) => {
      const items = listings.filter((l) => l.listing_type === type);
      return {
        type,
        label:
          type === "pro"
            ? "Professionnels"
            : type === "annonce"
              ? "Petites annonces"
              : "Entraide",
        count: items.length,
        views: items.reduce((s, l) => s + l.views_count, 0),
        clicks: items.reduce((s, l) => s + l.contact_clicks_count, 0),
      };
    });

    // By island
    const byIsland = ISLANDS.map((isl) => {
      const items = listings.filter((l) => l.island === isl.code);
      return {
        code: isl.code,
        label: isl.shortLabel,
        count: items.length,
        verified: items.filter((l) => l.is_verified).length,
        clicks: items.reduce((s, l) => s + l.contact_clicks_count, 0),
      };
    }).sort((a, b) => b.count - a.count);

    // By category
    const byCategory = categories
      .map((cat) => {
        const items = listings.filter((l) => l.category_id === cat.id);
        const hasBanner = activeBanners.some((b) => b.category_id === cat.id);
        return {
          id: cat.id,
          name: cat.name_fr,
          count: items.length,
          paid: items.filter((l) => isActivelyFeatured(l)).length,
          clicks: items.reduce((s, l) => s + l.contact_clicks_count, 0),
          hasBanner,
        };
      })
      .sort((a, b) => b.count - a.count);

    // Top performing listings
    const topListings = [...listings]
      .sort(
        (a, b) =>
          b.contact_clicks_count * 3 +
          b.views_count -
          (a.contact_clicks_count * 3 + a.views_count),
      )
      .slice(0, 6);

    // Commercial opportunities: popular non-sponsored pros
    const upsellProspects = listings.filter(
      (l) =>
        l.status === "published" &&
        l.listing_type === "pro" &&
        !isActivelyFeatured(l),
    );

    return {
      currentCount: currentListings.length,
      deltaNew,
      deltaPct,
      publishedCount: published.length,
      pendingCount: pending.length,
      archivedOrRejectedCount: archivedOrRejected.length,
      paidCount: paidListings.length,
      freeCount: freeListings.length,
      activeBannersCount: activeBanners.length,
      totalBannerClicks,
      totalViews,
      totalClicks,
      avgCtr,
      verifiedCount,
      unclaimedCount,
      expiringSoonCount: expiringSoon.length,
      estSponsorRevenueKmf,
      estBannerRevenueKmf,
      estTotalRevenueKmf,
      estTotalRevenueEur,
      buckets,
      byType,
      byIsland,
      byCategory,
      topListings,
      upsellProspectsCount: upsellProspects.length,
      categoriesWithoutBanner: byCategory.filter(
        (c) => c.count > 0 && !c.hasBanner,
      ).length,
    };
  }, [
    listings,
    banners,
    categories,
    period,
    sponsorMonthlyKmf,
    bannerMonthlyKmf,
    referenceNow,
  ]);

  const maxBucket = Math.max(1, ...metrics.buckets.map((b) => b.total));

  function handleExportBusinessCsv() {
    const header = [
      "ID",
      "Titre",
      "Type",
      "Statut",
      "Modèle",
      "Vérifié",
      "Île",
      "Ville",
      "Catégorie",
      "Téléphone",
      "Prix KMF",
      "Prix EUR",
      "Vues",
      "Clics contact",
      "Date création",
    ];
    const rows = listings.map((l) => [
      l.id,
      l.title,
      l.listing_type,
      l.status,
      isActivelyFeatured(l) ? "Payant (Sponsorisé)" : "Gratuit",
      l.is_verified ? "Oui" : "Non",
      l.islandShort,
      l.city,
      l.categoryName,
      l.phone_number,
      l.price_kmf !== null ? String(l.price_kmf) : "",
      l.price_eur !== null ? String(l.price_eur) : "",
      String(l.views_count),
      String(l.contact_clicks_count),
      l.created_at,
    ]);
    downloadCsv(
      `pajkom-reporting-${new Date().toISOString().slice(0, 10)}.csv`,
      [header, ...rows],
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header + Period Selector + Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
            Pilotage &amp; Reporting Business
          </h1>
          <p className="text-sm text-surface-variant-text">
            Suivi temps réel des annonces gratuites/payantes, publicités et
            opportunités commerciales Pajkom.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full bg-deep-charcoal p-1 text-xs font-semibold">
            {(
              [
                { key: "7d", label: "7j" },
                { key: "30d", label: "30j" },
                { key: "90d", label: "90j" },
                { key: "all", label: "Tout" },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setPeriod(item.key)}
                className={cn(
                  "min-h-9 rounded-full px-3.5 transition-colors",
                  period === item.key
                    ? "bg-sun-gold text-charcoal-deep"
                    : "text-white hover:text-sun-gold",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportBusinessCsv}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-[#111111] bg-white px-4 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
          >
            <MaterialIcon name="download" className="text-[18px]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Top 6 Decision KPIs */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {/* KPI 1: Volume & Trend */}
        <article className="flex flex-col justify-between gap-3 rounded-[24px] border-2 border-[#111111] bg-white p-5 shadow-[0_6px_20px_rgba(17,17,17,0.06)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-surface-variant-text">
                Annonces totales &amp; tendance
              </p>
              <p className="mt-1 text-3xl font-bold text-[#111111] tabular-nums">
                {listings.length}
              </p>
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums",
                metrics.deltaNew >= 0
                  ? "bg-comoros-green/12 text-comoros-green"
                  : "bg-flag-red/12 text-flag-red",
              )}
            >
              <MaterialIcon
                name={metrics.deltaNew >= 0 ? "trending_up" : "trending_down"}
                className="text-[16px]"
              />
              {metrics.deltaNew >= 0 ? "+" : ""}
              {metrics.deltaPct}%
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-surface-variant-text tabular-nums">
            <span className="font-semibold text-comoros-green">
              {metrics.publishedCount} en ligne
            </span>
            <span>·</span>
            <span className="font-semibold text-[#111111]">
              {metrics.pendingCount} à valider
            </span>
            <span>·</span>
            <span>{metrics.archivedOrRejectedCount} hors ligne</span>
          </div>
        </article>

        {/* KPI 2: Free vs Paid + Revenue */}
        <article className="flex flex-col justify-between gap-3 rounded-[24px] border-2 border-[#111111] bg-deep-charcoal p-5 text-white shadow-[0_6px_20px_rgba(17,17,17,0.1)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-dark-surface-variant-text">
                CA Mensuel Estimé (Sponsor + Pubs)
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-sun-gold tabular-nums md:text-3xl">
                {metrics.estTotalRevenueKmf.toLocaleString("fr-FR")} KMF
              </p>
            </div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sun-gold text-charcoal-deep">
              <MaterialIcon name="payments" className="text-[20px]" />
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-dark-surface-variant-text tabular-nums">
            <span>≈ {metrics.estTotalRevenueEur.toFixed(0)} € / mois</span>
            <span className="font-semibold text-white">
              {metrics.paidCount} payantes · {metrics.freeCount} gratuites
            </span>
          </div>
        </article>

        {/* KPI 3: Views -> Contact Clicks CTR */}
        <article className="flex flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-surface-variant-text">
                Engagement &amp; Clics Contact
              </p>
              <p className="mt-1 text-3xl font-bold text-[#111111] tabular-nums">
                {metrics.totalClicks.toLocaleString("fr-FR")}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-sun-gold-soft px-2.5 py-1 text-xs font-bold text-charcoal-deep tabular-nums">
              CTR {metrics.avgCtr.toFixed(1)}%
            </span>
          </div>
          <p className="text-xs text-surface-variant-text tabular-nums">
            Sur{" "}
            <strong className="text-[#111111]">
              {metrics.totalViews.toLocaleString("fr-FR")} vues
            </strong>{" "}
            de fiches au total
          </p>
        </article>

        {/* KPI 4: Direct Ad Banners */}
        <article className="flex flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-surface-variant-text">
                Régie Publicitaire Directe
              </p>
              <p className="mt-1 text-3xl font-bold text-[#111111] tabular-nums">
                {metrics.activeBannersCount} / {banners.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("banners")}
              className="rounded-full bg-flag-blue px-3 py-1 text-xs font-semibold text-flag-blue-ink hover:opacity-90"
            >
              Gérer pubs
            </button>
          </div>
          <p className="text-xs text-surface-variant-text tabular-nums">
            <strong className="text-[#111111]">
              {metrics.totalBannerClicks} clics
            </strong>{" "}
            générés · {metrics.categoriesWithoutBanner} cat. disponibles à la
            vente
          </p>
        </article>

        {/* KPI 5: Moderation & Alerts */}
        <article className="flex flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-surface-variant-text">
                Modération &amp; Risques
              </p>
              <p className="mt-1 text-3xl font-bold text-[#111111] tabular-nums">
                {metrics.pendingCount + reports.length}
              </p>
            </div>
            <span
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-full",
                reports.length > 0
                  ? "bg-flag-red text-white"
                  : metrics.pendingCount > 0
                    ? "bg-sun-gold text-charcoal-deep"
                    : "bg-comoros-green text-white",
              )}
            >
              <MaterialIcon name="shield" className="text-[20px]" />
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-surface-variant-text tabular-nums">
            <button
              type="button"
              onClick={() => onNavigateTab("pending")}
              className="font-semibold text-[#111111] hover:underline"
            >
              {metrics.pendingCount} à valider
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => onNavigateTab("reports")}
              className="font-semibold text-flag-red hover:underline"
            >
              {reports.length} signalements
            </button>
            <span>·</span>
            <span>{metrics.expiringSoonCount} exp. &lt;7j</span>
          </div>
        </article>

        {/* KPI 6: Verified & Claim Pipeline */}
        <article className="flex flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-surface-variant-text">
                Qualité &amp; Pipeline Pro
              </p>
              <p className="mt-1 text-3xl font-bold text-[#111111] tabular-nums">
                {metrics.verifiedCount}
                <span className="ml-1 text-base font-medium text-muted-gray">
                  vérifiés
                </span>
              </p>
            </div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-comoros-green text-white">
              <MaterialIcon name="verified" className="text-[20px]" />
            </span>
          </div>
          <p className="text-xs text-surface-variant-text tabular-nums">
            {metrics.unclaimedCount} fiche(s) à faire revendiquer ·{" "}
            {metrics.upsellProspectsCount} pro(s) éligibles au sponsoring
          </p>
        </article>
      </section>

      {/* Main Analytics Grid: Evolution Chart + Free/Paid Simulator */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Evolution Bar + Trend Chart */}
        <div className="flex flex-col gap-4 rounded-[24px] border-2 border-[#111111] bg-white p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#111111]">
                Évolution des publications (Gratuit vs Payant)
              </h2>
              <p className="text-xs text-surface-variant-text">
                {metrics.currentCount} nouvelle(s) fiche(s) sur la période
                sélectionnée
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#111111]">
                <span className="h-3 w-3 rounded-sm bg-comoros-green" />
                Gratuit
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#111111]">
                <span className="h-3 w-3 rounded-sm bg-sun-gold" />
                Payant / Sponsor
              </span>
            </div>
          </div>

          <div className="flex h-52 items-end gap-2 rounded-2xl bg-surface-canvas/60 px-3 pt-6 pb-3 sm:gap-3 sm:px-5">
            {metrics.buckets.map((bucket) => {
              const totalHeight = Math.max(
                6,
                Math.round((bucket.total / maxBucket) * 100),
              );
              const paidPct =
                bucket.total > 0
                  ? Math.round((bucket.paid / bucket.total) * 100)
                  : 0;
              return (
                <div
                  key={bucket.label}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[11px] font-bold text-[#111111] tabular-nums">
                    {bucket.total}
                  </span>
                  <div
                    className="flex w-full max-w-[44px] flex-col justify-end overflow-hidden rounded-t-xl bg-comoros-green/85 transition-all"
                    style={{ height: `${totalHeight}%` }}
                    title={`${bucket.label} : ${bucket.free} gratuites, ${bucket.paid} payantes`}
                  >
                    {paidPct > 0 ? (
                      <div
                        className="w-full bg-sun-gold"
                        style={{ height: `${paidPct}%` }}
                      />
                    ) : null}
                  </div>
                  <span className="truncate text-[10px] font-medium text-surface-variant-text">
                    {bucket.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Mix by listing type */}
          <div className="grid grid-cols-3 gap-2.5">
            {metrics.byType.map((t) => (
              <div
                key={t.type}
                className="rounded-2xl border border-outline-variant bg-surface-canvas/50 p-3 tabular-nums"
              >
                <p className="text-xs font-semibold text-surface-variant-text">
                  {t.label}
                </p>
                <p className="mt-0.5 text-xl font-bold text-[#111111]">
                  {t.count}
                </p>
                <p className="text-[11px] text-muted-gray">
                  {t.views} vues · {t.clicks} clics
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Simulator & Commercial Opportunities */}
        <div className="flex flex-col gap-4 rounded-[24px] border border-outline-variant bg-white p-5 lg:col-span-4">
          <div>
            <h2 className="text-base font-semibold text-[#111111]">
              Simulateur Revenus &amp; Décisions
            </h2>
            <p className="text-xs text-surface-variant-text">
              Ajustez vos tarifs mensuels pour projeter le CA Pajkom
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-surface-variant-text">
                Sponsor / mois (KMF)
              </span>
              <input
                type="number"
                step={1000}
                value={sponsorMonthlyKmf}
                onChange={(e) =>
                  setSponsorMonthlyKmf(Math.max(0, Number(e.target.value) || 0))
                }
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 font-mono text-sm font-semibold"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-surface-variant-text">
                Bannière / mois (KMF)
              </span>
              <input
                type="number"
                step={5000}
                value={bannerMonthlyKmf}
                onChange={(e) =>
                  setBannerMonthlyKmf(Math.max(0, Number(e.target.value) || 0))
                }
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 font-mono text-sm font-semibold"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2 rounded-2xl bg-sun-gold-soft p-3.5 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="font-medium text-charcoal-deep">
                Fiches sponsorisées ({metrics.paidCount})
              </span>
              <span className="font-bold text-[#111111]">
                {metrics.estSponsorRevenueKmf.toLocaleString("fr-FR")} KMF
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-charcoal-deep">
                Bannières actives ({metrics.activeBannersCount})
              </span>
              <span className="font-bold text-[#111111]">
                {metrics.estBannerRevenueKmf.toLocaleString("fr-FR")} KMF
              </span>
            </div>
            <div className="flex justify-between border-t border-charcoal-deep/15 pt-2 text-sm font-bold text-[#111111]">
              <span>Potentiel si +5 sponsors</span>
              <span>
                {(
                  metrics.estTotalRevenueKmf +
                  5 * sponsorMonthlyKmf
                ).toLocaleString("fr-FR")}{" "}
                KMF
              </span>
            </div>
          </div>

          {/* Actionable Commercial Signals */}
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-[#111111]">
              Actions prioritaires recommandées
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab("pending")}
              className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-canvas px-3 py-2 text-left text-xs font-medium text-[#111111] hover:bg-sun-gold-soft"
            >
              <span>Modérer les fiches en attente</span>
              <span className="rounded-full bg-deep-charcoal px-2 py-0.5 font-bold text-sun-gold tabular-nums">
                {metrics.pendingCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("listings")}
              className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-canvas px-3 py-2 text-left text-xs font-medium text-[#111111] hover:bg-sun-gold-soft"
            >
              <span>Pros gratuits à démarcher (Sponsor)</span>
              <span className="rounded-full bg-comoros-green px-2 py-0.5 font-bold text-white tabular-nums">
                {metrics.upsellProspectsCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("banners")}
              className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-canvas px-3 py-2 text-left text-xs font-medium text-[#111111] hover:bg-sun-gold-soft"
            >
              <span>Emplacements pub catégorie libres</span>
              <span className="rounded-full bg-flag-blue px-2 py-0.5 font-bold text-flag-blue-ink tabular-nums">
                {metrics.categoriesWithoutBanner}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Grid: By Island + Top Categories + Top Performing Listings */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Coverage by Island */}
        <div className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5 lg:col-span-4">
          <h2 className="text-base font-semibold text-[#111111]">
            Couverture par île
          </h2>
          <div className="flex flex-col gap-2.5">
            {metrics.byIsland.map((isl) => {
              const share =
                listings.length > 0
                  ? Math.round((isl.count / listings.length) * 100)
                  : 0;
              return (
                <div key={isl.code} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-semibold",
                        getIslandBadgeWashClass(isl.code),
                      )}
                    >
                      {isl.label}
                    </span>
                    <span className="font-semibold text-[#111111] tabular-nums">
                      {isl.count} fiches ({share}%) · {isl.clicks} clics
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-canvas">
                    <div
                      className="h-full rounded-full bg-deep-charcoal"
                      style={{ width: `${Math.max(4, share)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Categories */}
        <div className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5 lg:col-span-4">
          <h2 className="text-base font-semibold text-[#111111]">
            Top Catégories &amp; Monétisation
          </h2>
          <div className="flex flex-col divide-y divide-outline-variant">
            {metrics.byCategory.slice(0, 6).map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#111111]">
                    {cat.name}
                  </p>
                  <p className="text-[11px] text-surface-variant-text tabular-nums">
                    {cat.count} fiche(s) · {cat.clicks} clics
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {cat.paid > 0 ? (
                    <span className="rounded-full bg-sun-gold px-2 py-0.5 text-[10px] font-bold text-charcoal-deep tabular-nums">
                      {cat.paid} sponsor
                    </span>
                  ) : null}
                  {cat.hasBanner ? (
                    <span className="rounded-full bg-comoros-green px-2 py-0.5 text-[10px] font-bold text-white">
                      Pub OK
                    </span>
                  ) : (
                    <span className="rounded-full border border-outline-variant px-2 py-0.5 text-[10px] font-medium text-muted-gray">
                      Sans pub
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Listings (Clickable -> Opens Full Inspector) */}
        <div className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5 lg:col-span-4">
          <h2 className="text-base font-semibold text-[#111111]">
            Fiches les plus consultées
          </h2>
          <div className="flex flex-col divide-y divide-outline-variant">
            {metrics.topListings.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onInspectListing(item)}
                className="flex items-center justify-between gap-2 py-2.5 text-left transition-colors hover:bg-surface-canvas/70"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#111111]">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-surface-variant-text">
                    {item.islandShort} · {item.categoryName}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-surface-canvas px-2.5 py-1 text-[11px] font-semibold text-[#111111] tabular-nums">
                  {item.views_count}v / {item.contact_clicks_count}c
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
