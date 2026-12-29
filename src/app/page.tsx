import type { Metadata } from "next";
import Link from "next/link";
import { SponsoredBanner } from "@/components/ads/SponsoredBanner";
import { AuthRecoveryRedirect } from "@/components/auth/AuthRecoveryRedirect";
import { CollapsibleCategories } from "@/components/home/CollapsibleCategories";
import { PartnersLogoCloud } from "@/components/home/PartnersLogoCloud";
import {
  RevealContactButton,
  SupportWhatsAppButton,
} from "@/components/listing/RevealContactActions";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getSiteUrl, ISLANDS, SITE_DESCRIPTION, SITE_NAME } from "@/lib/constants";
import { getActiveBanner } from "@/lib/queries/banners";
import { getHomeData } from "@/lib/queries/listings";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const FEATURED_ANNOUNCEMENTS = [
  {
    island: "Ngazidja",
    title: "Villa F4 à louer · Moroni",
    meta: "180 000 KMF / mois",
    href: "/annonces?island=ngazidja",
  },
  {
    island: "Ndzuwani",
    title: "Toyota Hilux 4x4 · Mutsamudu",
    meta: "6 500 000 KMF",
    href: "/annonces?island=ndzuwani",
  },
  {
    island: "Mwali",
    title: "Terrain 450 m² · Fomboni",
    meta: "Titre foncier vérifié",
    href: "/annonces?island=mwali",
  },
  {
    island: "Diaspora",
    title: "Colis Marseille → Moroni",
    meta: "Départ vendredi · 4 €/kg",
    href: "/entraide?island=diaspora",
  },
] as const;

const ISLAND_SEGMENTS = [
  {
    code: "ngazidja",
    desktopLabel: "Ngazidja (Grande Comores)",
    mobileLabel: "Ngazidja",
    washClass: "ngazidja-yellow-wash text-[#111111]",
    colSpanClass: "md:col-span-5",
  },
  {
    code: "ndzuwani",
    desktopLabel: "Ndzuwani (Anjouan)",
    mobileLabel: "Ndzuwani",
    washClass: "ndzuwani-red-wash text-[#111111]",
    colSpanClass: "md:col-span-3",
  },
  {
    code: "mwali",
    desktopLabel: "Mwali (Mohéli)",
    mobileLabel: "Mwali",
    washClass: "mwali-blue-wash text-[#111111]",
    colSpanClass: "md:col-span-2",
  },
  {
    code: "diaspora",
    desktopLabel: "Diaspora",
    mobileLabel: "Diaspora",
    washClass: "bg-surface-variant text-surface-variant-text",
    colSpanClass: "md:col-span-2",
  },
] as const;

const SHOWCASE_RECENT_LISTINGS = [
  {
    index: 1,
    title: "Moussa Plomberie · Moroni",
    subtitle: "En face de la mosquée de Volo-Volo",
    matchQuery: "moussa",
    actionType: "whatsapp" as const,
    fallbackHref: "/iles/ngazidja?q=plombier",
  },
  {
    index: 2,
    title: "Garage Salim Auto · Mutsamudu",
    subtitle: "Près de la station Total",
    matchQuery: "salim",
    actionType: "phone" as const,
    fallbackHref: "/iles/ndzuwani?q=garage",
  },
  {
    index: 3,
    title: "Cabinet Dr. Amina · Fomboni",
    subtitle: "À côté du lycée",
    matchQuery: "amina",
    actionType: "phone" as const,
    fallbackHref: "/categorie/sante-pharmacies?island=mwali",
  },
] as const;

const ACTIVITY_ITEMS = [
  {
    icon: "verified",
    text: "Nouveau plombier vérifié à Moroni (Volo-Volo)",
    href: "/iles/ngazidja?verified=1",
  },
  {
    icon: "directions_car",
    text: "Trajet Moroni → Mitsamiouli dispo à 14h (2 places)",
    href: "/entraide?island=ngazidja",
  },
  {
    icon: "inventory_2",
    text: "Colis Marseille → Moroni départ vendredi",
    href: "/entraide?island=diaspora",
  },
] as const;

const COMMUNITY_TESTIMONIALS = [
  {
    quote:
      "« Depuis que ma fiche est sur Pajkom, les clients de Moroni et de la diaspora m'appellent directement sur WhatsApp pour des dépannages urgents. »",
    author: "Moussa Abdou · Artisan plombier, Ngazidja",
    icon: "plumbing",
    brand: "Moussa Plomberie",
    social: {
      name: "WhatsApp",
      badgeClass: "bg-whatsapp text-white",
      svgPath:
        "M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.93-4.36-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.82 2.02.89 2.17.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.15.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z",
    },
  },
  {
    quote:
      "« J'ai envoyé un simple vocal de 30 secondes en shikomori et mon atelier était en ligne le jour même, sans formulaire compliqué. »",
    author: "Fatima Soilihi · Commerçante, Ndzuwani",
    icon: "storefront",
    brand: "Atelier Volo-Volo",
    social: {
      name: "Facebook",
      badgeClass: "bg-[#1877F2] text-white",
      svgPath:
        "M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2V11H7.5v3h2.7v8h3.3z",
    },
  },
  {
    quote:
      "« Pour aider mes parents à Fomboni à distance, je trouve en deux clics un professionnel vérifié avec des tarifs transparents en KMF. »",
    author: "Kassim Mohamed · Diaspora, Marseille",
    icon: "public",
    brand: "Entraide Diaspora",
    social: {
      name: "Instagram",
      badgeClass:
        "bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white",
      svgPath:
        "M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm0 2A3.8 3.8 0 0 0 4 7.8v8.4A3.8 3.8 0 0 0 7.8 20h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8zm4.2 3.2A4.8 4.8 0 1 1 7.2 12 4.8 4.8 0 0 1 12 7.2zm0 2A2.8 2.8 0 1 0 14.8 12 2.8 2.8 0 0 0 12 9.2zm5.25-3.4a1.15 1.15 0 1 1-1.15 1.15 1.15 1.15 0 0 1 1.15-1.15z",
    },
  },
] as const;

export default async function HomePage() {
  const [{ recentListings }, homeBanner] = await Promise.all([
    getHomeData(),
    getActiveBanner("home_top"),
  ]);

  const rawSupportPhone = (
    process.env.ADMIN_WHATSAPP ??
    process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ??
    ""
  ).trim();
  const hasSupportWhatsApp =
    Boolean(rawSupportPhone) && !rawSupportPhone.includes("X");

  const siteUrl = getSiteUrl();
  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: SITE_NAME,
        alternateName: ["Pages Jaunes des Comores", "Pajkom Comores"],
        url: siteUrl,
        logo: `${siteUrl}/icons/icon-512x512.png`,
        email: "bonjour@pajkom.com",
        description: SITE_DESCRIPTION,
        areaServed: [
          "Comores",
          "Grande Comore (Ngazidja)",
          "Anjouan (Ndzuwani)",
          "Mohéli (Mwali)",
          "Mayotte",
          "France",
          "La Réunion",
        ],
        sameAs: [
          "https://facebook.com/pajkom.km",
          "https://instagram.com/pajkom.km",
          "https://tiktok.com/@pajkom.km",
          "https://youtube.com/@pajkomkm",
          "https://linkedin.com/company/pajkom",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: `${SITE_NAME} — Pages Jaunes & Petites Annonces des Comores`,
        description: SITE_DESCRIPTION,
        inLanguage: "fr-KM",
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/explorer?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <div className="hero-wash flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <AuthRecoveryRedirect />
      <SiteHeader activeTab="explorer" />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-4 md:gap-8 md:px-6 md:py-6"
      >
        {/* Hero & Welcome Image + Full-Width Search Below */}
        <section className="flex flex-col gap-5 pt-1 md:gap-6">
          <div className="grid w-full grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
            <div className="flex flex-col items-start gap-2.5 text-left lg:col-span-5">
              <span className="w-fit rounded-full bg-deep-charcoal px-3 py-0.5 text-[11px] font-semibold text-sun-gold">
                Le site officiel des Pages Jaunes aux Comores
              </span>
              <h1 className="text-[32px] font-semibold leading-[1.12] tracking-[-0.02em] text-[#111111] text-balance md:text-[44px]">
                Pajkom est le site officiel des Pages Jaunes aux Comores
              </h1>
            </div>

            <div className="lg:col-span-7">
              <div className="h-48 w-full overflow-hidden rounded-[24px] border border-outline-variant bg-white sm:h-56 lg:h-72">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero_accueil_comores.webp"
                  srcSet="/images/hero_accueil_comores-sm.webp 480w, /images/hero_accueil_comores.webp 800w"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 92vw, 660px"
                  width={800}
                  height={447}
                  fetchPriority="high"
                  decoding="async"
                  alt="Comores — Artisans, commerces et services locaux sur Pajkom"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-Width Search Form */}
          <form
            action="/explorer"
            method="get"
            className="grid w-full grid-cols-1 gap-2 rounded-[28px] border border-outline-variant bg-white p-2 shadow-[var(--shadow-card)] md:grid-cols-12 md:rounded-full"
          >
            <div className="flex min-h-12 items-center gap-2.5 px-3 md:col-span-7">
              <MaterialIcon
                name="search"
                className="text-[22px] text-surface-variant-text"
              />
              <label htmlFor="home-search-input" className="sr-only">
                Rechercher un professionnel ou un service
              </label>
              <input
                id="home-search-input"
                name="q"
                type="search"
                placeholder="Plombier, taxi, médecin, téléphone..."
                className="w-full rounded-xl border-0 bg-transparent px-1 py-1 text-base text-[#111111] placeholder:text-muted-gray focus:ring-0"
              />
            </div>

            <div className="flex min-h-12 items-center gap-2 border-t border-outline-variant px-3 md:col-span-3 md:border-t-0 md:border-l">
              <MaterialIcon
                name="location_on"
                className="text-[22px] text-surface-variant-text"
              />
              <label htmlFor="home-island-select" className="sr-only">
                Choisir une île
              </label>
              <select
                id="home-island-select"
                name="island"
                defaultValue=""
                className="w-full cursor-pointer rounded-lg border-0 bg-transparent px-1 py-1 text-sm font-semibold text-[#111111] focus:ring-0"
              >
                <option value="">Toutes les îles</option>
                {ISLANDS.map((island) => (
                  <option key={island.code} value={island.code}>
                    {island.shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-deep-charcoal px-6 text-base font-semibold text-white transition-opacity duration-150 hover:opacity-90 md:col-span-2"
            >
              Chercher
            </button>
          </form>

          {/* Reassurance Banner: Annuaire physique */}
          <aside
            aria-label="Information édition imprimée"
            className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-outline-variant bg-sun-gold-soft px-4 py-2 md:rounded-full md:px-5"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-deep-charcoal text-sun-gold">
                <MaterialIcon name="menu_book" className="text-[18px]" />
              </span>
              <p className="text-sm font-medium text-charcoal-deep">
                L&apos;annuaire édition papier arrive bientôt, en vente auprès
                des librairies et de la Poste
              </p>
            </div>
            <Link
              href="/boutique"
              className="inline-flex shrink-0 items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:bg-sun-gold"
            >
              Tenez-moi au courant
            </Link>
          </aside>
        </section>

        {/* Direct-Sold Home Banner (Zero 3rd-party scripts, shown only when active) */}
        {homeBanner ? <SponsoredBanner banner={homeBanner} /> : null}

        {/* Annonces du moment + Segmented Island Bar */}
        <section
          id="annonces"
          aria-labelledby="annonces-moment-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2
                id="annonces-moment-heading"
                className="text-xl font-semibold tracking-[-0.01em] text-[#111111] md:text-2xl"
              >
                Annonces du moment
              </h2>
              <Link
                href="/explorer"
                className="inline-flex min-h-12 items-center gap-1.5 text-sm font-semibold text-surface-variant-text transition-colors hover:text-[#111111]"
              >
                <span>Voir tout</span>
                <MaterialIcon name="arrow_forward" className="text-[18px]" />
              </Link>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
              {FEATURED_ANNOUNCEMENTS.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="annonce-moment-card flex min-h-32 flex-col justify-between gap-4 rounded-[20px] p-4 transition-opacity duration-150 hover:opacity-95 md:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#111111]">
                      {item.island}
                    </span>
                    <MaterialIcon
                      name="arrow_outward"
                      className="text-[20px] text-charcoal-deep"
                    />
                  </div>
                  <div>
                    <p className="text-base font-semibold leading-snug text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-sun-gold-soft tabular-nums">
                      {item.meta}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Segmented Island Distribution Bar with Comoros Flag Radiant Washes */}
          <div className="flex flex-col gap-2 rounded-[28px] border border-outline-variant bg-white p-2.5 md:flex-row md:items-center md:gap-4 md:rounded-full md:p-2 md:pl-5">
            <span className="shrink-0 px-2 text-sm font-medium text-surface-variant-text md:px-0">
              <span className="md:hidden">Répartition par île</span>
              <span className="hidden md:inline">Fiches par île</span>
            </span>
            <div className="grid flex-1 grid-cols-2 items-center gap-1.5 md:grid-cols-12 md:gap-2">
              {ISLAND_SEGMENTS.map((segment) => (
                <Link
                  key={segment.code}
                  href={`/iles/${segment.code}`}
                  className={cn(
                    "inline-flex min-h-12 items-center justify-center rounded-full px-3 py-1.5 text-center text-xs font-semibold tabular-nums transition-opacity duration-150 hover:opacity-90 md:text-sm",
                    segment.washClass,
                    segment.colSpanClass,
                  )}
                >
                  <span className="md:hidden">{segment.mobileLabel}</span>
                  <span className="hidden md:inline">
                    {segment.desktopLabel}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Collapsible 8-Category Grid (collapsed by default) */}
        <CollapsibleCategories />

        {/* Main Dark Charcoal Bento Section */}
        <section
          id="entraide"
          className="grid grid-cols-1 gap-6 rounded-[32px] bg-deep-charcoal p-4 text-white md:p-7 lg:grid-cols-12"
        >
          {/* Left: Derniers ajouts & Besoins du jour */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-white">
                Derniers ajouts &amp; Besoins du jour
              </h2>
              <span className="rounded-full bg-flag-red px-3.5 py-1 text-xs font-semibold text-white">
                En direct
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {SHOWCASE_RECENT_LISTINGS.map((item) => {
                const matched = recentListings.find((listing) =>
                  listing.title.toLowerCase().includes(item.matchQuery),
                );
                const detailHref = matched
                  ? `/fiche/${matched.slug}`
                  : item.fallbackHref;

                return (
                  <div
                    key={item.index}
                    className="flex flex-col justify-between gap-3 rounded-[24px] bg-charcoal-surface p-3 pl-4 transition-colors duration-150 hover:bg-[#383838] sm:flex-row sm:items-center md:rounded-full md:p-2.5 md:pl-4"
                  >
                    <Link
                      href={detailHref}
                      className="flex min-w-0 flex-1 items-center gap-3"
                    >
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-deep-charcoal text-sm font-semibold text-white tabular-nums">
                        {item.index}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-base font-medium text-white">
                          {item.title}
                        </p>
                        <p className="truncate text-sm text-dark-surface-variant-text">
                          {item.subtitle}
                        </p>
                      </div>
                    </Link>

                    <div className="flex shrink-0 items-center gap-2">
                      {matched ? (
                        <RevealContactButton
                          listingId={matched.id}
                          channel={item.actionType}
                          label={
                            item.actionType === "whatsapp"
                              ? "WhatsApp"
                              : "Appeler"
                          }
                          className={cn(
                            "inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold sm:flex-none",
                            item.actionType === "whatsapp"
                              ? "bg-sun-gold text-charcoal-deep"
                              : "bg-white text-[#111111] hover:bg-sun-gold-soft",
                          )}
                        />
                      ) : (
                        <Link
                          href={detailHref}
                          className={cn(
                            "inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold sm:flex-none",
                            item.actionType === "whatsapp"
                              ? "bg-sun-gold text-charcoal-deep"
                              : "bg-white text-[#111111] hover:bg-sun-gold-soft",
                          )}
                        >
                          <MaterialIcon
                            name={
                              item.actionType === "whatsapp" ? "chat" : "call"
                            }
                            className={cn(
                              "text-[18px]",
                              item.actionType === "whatsapp"
                                ? "text-whatsapp"
                                : "text-[#111111]",
                            )}
                          />
                          <span>
                            {item.actionType === "whatsapp"
                              ? "WhatsApp"
                              : "Appeler"}
                          </span>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="pt-1">
                <Link
                  href="/explorer"
                  className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:border-sun-gold hover:text-sun-gold"
                >
                  <span>Voir tout l&apos;annuaire</span>
                  <MaterialIcon name="arrow_forward" className="text-[18px]" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Muted Steel Blue (#6B8499) Inset Activity Card */}
          <div className="flex flex-col gap-4 rounded-[24px] bg-steel-blue p-5 lg:col-span-5 lg:p-6">
            <h3 className="text-xl font-semibold tracking-[-0.01em] text-[#111111] md:text-2xl">
              Activité &amp; Entraide
            </h3>

            <ul className="flex flex-col gap-3.5">
              {ACTIVITY_ITEMS.map((item) => (
                <li key={item.text}>
                  <Link
                    href={item.href}
                    className="flex min-h-12 items-center gap-3 rounded-2xl p-1 transition-colors hover:bg-white/10"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white text-white">
                      <MaterialIcon name={item.icon} className="text-[18px]" />
                    </span>
                    <p className="text-base font-medium leading-snug text-white">
                      {item.text}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Témoignages de la communauté Pajkom (3 cartes sur fond blanc) */}
        <section
          aria-label="Témoignages de la communauté Pajkom"
          className="flex flex-col gap-3 rounded-[32px] border border-outline-variant bg-white p-4 text-[#111111] shadow-[0_8px_24px_rgba(17,17,17,0.04)] md:gap-4 md:p-7"
        >
          <div className="grid grid-cols-1 items-stretch gap-3 md:gap-4 lg:grid-cols-3">
            {COMMUNITY_TESTIMONIALS.map((item) => (
              <article
                key={item.brand}
                className="flex flex-col justify-between gap-4 rounded-[24px] border border-outline-variant bg-white p-4 shadow-[0_4px_16px_rgba(17,17,17,0.03)] md:gap-6 md:p-6"
              >
                <p className="text-base leading-relaxed text-pretty text-[#111111]">
                  {item.quote}
                </p>
                <div className="flex flex-col gap-2.5">
                  <p className="text-xs font-medium text-muted-gray md:text-sm">
                    {item.author}
                  </p>
                  <div className="inline-flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sun-gold text-charcoal-deep">
                      <MaterialIcon name={item.icon} className="text-[17px]" />
                    </span>
                    <span className="text-lg font-semibold tracking-[-0.01em] text-[#111111]">
                      {item.brand}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-2 pt-0.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                        item.social.badgeClass,
                      )}
                    >
                      <svg
                        className="h-3.5 w-3.5 fill-current"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d={item.social.svgPath} />
                      </svg>
                    </span>
                    <span className="text-xs font-medium text-muted-gray">
                      {item.social.name}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Partenaires & Acteurs locaux (LogoCloud damier 2 × 4 mobile / 4 × 2 bureau) */}
        <section
          aria-label="Partenaires et acteurs locaux"
          className="relative flex flex-col gap-5 overflow-hidden rounded-[32px] border border-outline-variant bg-white p-4 text-[#111111] shadow-[0_8px_24px_rgba(17,17,17,0.04)] md:gap-6 md:p-7"
        >
          <h2 className="text-center text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
            Nos partenaires &amp;{" "}
            <span className="text-comoros-green">acteurs locaux</span>
          </h2>
          <PartnersLogoCloud />
        </section>

        {/* Accessibility Voice Help Strip (Above Footer on Mobile & Desktop) */}
        <section className="flex flex-col items-start justify-between gap-3 rounded-[28px] border border-outline-variant bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:rounded-full">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sun-gold text-charcoal-deep">
              <MaterialIcon name="mic" className="text-[20px]" />
            </span>
            <p className="text-base font-medium text-[#111111]">
              Besoin d&apos;aide pour publier ? Envoyez un vocal WhatsApp à
              Pajkom
            </p>
          </div>

          {hasSupportWhatsApp ? (
            <SupportWhatsAppButton
              context="home"
              label="Envoyer un vocal"
              className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-deep-charcoal px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
            />
          ) : (
            <Link
              href="/contact#canal-vocal"
              className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-deep-charcoal px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
            >
              <MaterialIcon name="chat" className="text-[18px] text-whatsapp" />
              <span>Envoyer un vocal</span>
            </Link>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
