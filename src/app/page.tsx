import Link from "next/link";
import { CategoryIcon, shortCategoryLabel } from "@/components/CategoryIcon";
import { SponsoredBanner } from "@/components/ads/SponsoredBanner";
import {
  RevealContactButton,
  SupportWhatsAppButton,
} from "@/components/listing/RevealContactActions";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { ISLANDS } from "@/lib/constants";
import { getActiveBanner } from "@/lib/queries/banners";
import { getHomeData } from "@/lib/queries/listings";
import { cn, isActivelyFeatured } from "@/lib/utils";

export const dynamic = "force-dynamic";

const GOLD_HIGHLIGHT_CATEGORIES = new Set([
  "transports-taxi",
  "entraide-coups-de-main",
]);

const ARTISAN_HIGHLIGHT_CATEGORIES = new Set(["artisans-batiment"]);

export default async function HomePage() {
  const [{ categories, recentListings, activityListings, stats, error }, homeBanner] =
    await Promise.all([getHomeData(), getActiveBanner("home_top")]);

  const totalByIsland =
    stats.byIsland.ngazidja +
    stats.byIsland.ndzuwani +
    stats.byIsland.mwali +
    stats.byIsland.diaspora;

  const rawSupportPhone = (
    process.env.ADMIN_WHATSAPP ??
    process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ??
    ""
  ).trim();
  const hasSupportWhatsApp =
    Boolean(rawSupportPhone) && !rawSupportPhone.includes("X");

  return (
    <div className="hero-wash flex min-h-screen flex-col">
      <SiteHeader activeTab="explorer" />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-4 md:gap-8 md:px-6 md:py-6"
      >
        {/* Hero & Search (Stitch Mobile + Desktop Parity) */}
        <section className="grid grid-cols-1 items-end gap-4 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <h1 className="text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#111111] text-balance md:text-[52px] md:font-medium md:leading-[1.1]">
              Trouvez un pro ou un service aux Comores
            </h1>
          </div>

          <div className="lg:col-span-7">
            <form
              action="/explorer"
              method="get"
              className="grid grid-cols-1 gap-2 rounded-[28px] border border-outline-variant bg-white p-2 shadow-[var(--shadow-card)] md:grid-cols-12 md:rounded-full"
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
                  className="w-full rounded-xl border-0 bg-transparent px-1 py-1 text-base text-[#111111] placeholder:text-muted-gray"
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
                  className="w-full cursor-pointer rounded-lg border-0 bg-transparent px-1 py-1 text-sm font-semibold text-[#111111]"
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
          </div>
        </section>

        {/* Direct-Sold Home Banner (Zero 3rd-party scripts, shown only when active) */}
        {homeBanner ? <SponsoredBanner banner={homeBanner} /> : null}

        {/* KPI Cards + Segmented Island Distribution Bar */}
        <section
          className="flex flex-col gap-3 md:gap-4"
          aria-label="Aperçu de l'annuaire"
        >
          <div className="grid grid-cols-2 items-stretch gap-3 lg:grid-cols-4 lg:gap-4">
            <Link
              href="/explorer?type=pro"
              className="flex h-full flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-4 transition-colors duration-150 hover:bg-sun-gold-soft md:p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[32px] font-medium leading-none tracking-[-0.02em] text-[#111111] tabular-nums md:text-[44px]">
                  {stats.totalPros}
                </span>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep-charcoal text-white md:h-12 md:w-12">
                  <MaterialIcon name="storefront" className="text-[20px]" />
                </span>
              </div>
              <div>
                <p className="text-base font-medium text-[#111111]">
                  Pros inscrits
                </p>
                <p className="hidden text-sm text-surface-variant-text md:block">
                  Artisans, santé, commerces
                </p>
              </div>
            </Link>

            <Link
              href="/explorer?type=annonce"
              className="flex h-full flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-4 transition-colors duration-150 hover:bg-sun-gold-soft md:p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[32px] font-medium leading-none tracking-[-0.02em] text-[#111111] tabular-nums md:text-[44px]">
                  {stats.totalAds}
                </span>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep-charcoal text-white md:h-12 md:w-12">
                  <MaterialIcon name="campaign" className="text-[20px]" />
                </span>
              </div>
              <div>
                <p className="text-base font-medium text-[#111111]">
                  Annonces actives
                </p>
                <p className="hidden text-sm text-surface-variant-text md:block">
                  Ventes, locations, emploi
                </p>
              </div>
            </Link>

            <Link
              href="/explorer?verified=1"
              className="flex h-full flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-4 transition-colors duration-150 hover:bg-sun-gold-soft md:p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[32px] font-medium leading-none tracking-[-0.02em] text-[#111111] tabular-nums md:text-[44px]">
                  {stats.totalVerified}
                </span>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-comoros-green text-white md:h-12 md:w-12">
                  <MaterialIcon name="verified" className="text-[20px]" />
                </span>
              </div>
              <div>
                <p className="text-base font-medium text-[#111111]">
                  Pros vérifiés
                </p>
                <p className="hidden text-sm text-surface-variant-text md:block">
                  Numéros contrôlés
                </p>
              </div>
            </Link>

            <Link
              href="/explorer?type=entraide"
              className="flex h-full flex-col justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-4 transition-colors duration-150 hover:bg-sun-gold-soft md:p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[32px] font-medium leading-none tracking-[-0.02em] text-[#111111] tabular-nums md:text-[44px]">
                  {stats.totalMutualAid}
                </span>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep-charcoal text-whatsapp md:h-12 md:w-12">
                  <MaterialIcon
                    name="volunteer_activism"
                    className="text-[20px]"
                  />
                </span>
              </div>
              <div>
                <p className="text-base font-medium text-[#111111]">Entraide</p>
                <p className="hidden text-sm text-surface-variant-text md:block">
                  Coups de main &amp; trajets
                </p>
              </div>
            </Link>
          </div>

          {/* Signature Segmented Island Distribution Bar (Comoros Flag Accents) */}
          <div className="flex flex-col gap-2 rounded-[28px] border border-outline-variant bg-white p-2.5 md:flex-row md:items-center md:gap-4 md:rounded-full md:p-2 md:pl-5">
            <span className="shrink-0 px-2 text-sm font-medium text-surface-variant-text md:px-0">
              {totalByIsland > 0 ? "Fiches par île" : "Explorer par île"}
            </span>
            <div className="grid flex-1 grid-cols-2 gap-1.5 sm:grid-cols-4 md:gap-2">
              {ISLANDS.map((island) => {
                const count = stats.byIsland[island.code];
                const barClass =
                  island.code === "ngazidja"
                    ? "bg-sun-gold text-charcoal-deep"
                    : island.code === "ndzuwani"
                      ? "bg-flag-blue text-flag-blue-ink"
                      : island.code === "mwali"
                        ? "bg-deep-charcoal text-white"
                        : "bg-surface-variant text-surface-variant-text";

                return (
                  <Link
                    key={island.code}
                    href={`/explorer?island=${island.code}`}
                    className={cn(
                      "inline-flex min-h-12 items-center justify-center rounded-full px-3 py-1.5 text-center text-xs font-semibold tabular-nums transition-opacity duration-150 hover:opacity-90 md:text-sm",
                      barClass,
                    )}
                  >
                    {island.shortLabel}
                    {totalByIsland > 0 ? ` ${count}` : ""}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Category Bento Grid (All 12 Supabase categories) */}
        <section
          aria-labelledby="categories-heading"
          className="flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="categories-heading"
              className="text-xl font-semibold tracking-[-0.01em] text-[#111111]"
            >
              Catégories
            </h2>
            <Link
              href="/explorer"
              className="inline-flex min-h-12 items-center px-2 text-sm font-semibold text-surface-variant-text underline-offset-4 hover:text-[#111111] hover:underline"
            >
              Tout voir
            </Link>
          </div>

          {categories.length > 0 ? (
            <div className="grid grid-cols-3 items-stretch gap-2.5 sm:grid-cols-4 lg:grid-cols-6 lg:gap-3">
              {categories.map((cat) => {
                const isGold = GOLD_HIGHLIGHT_CATEGORIES.has(cat.slug);
                const isArtisan = ARTISAN_HIGHLIGHT_CATEGORIES.has(cat.slug);
                return (
                  <Link
                    key={cat.id}
                    href={`/explorer?category=${cat.slug}`}
                    className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-[20px] border border-outline-variant bg-white p-3 text-center transition-colors duration-150 hover:bg-sun-gold-soft md:p-4"
                  >
                    <span
                      className={cn(
                        "inline-flex h-11 w-11 items-center justify-center rounded-full",
                        isGold
                          ? "bg-sun-gold text-charcoal-deep"
                          : isArtisan
                            ? "bg-deep-charcoal text-sun-gold"
                            : "bg-deep-charcoal text-white",
                      )}
                    >
                      <CategoryIcon name={cat.icon_name} />
                    </span>
                    <span className="text-xs font-semibold text-[#111111] md:text-sm">
                      {shortCategoryLabel(cat.slug, cat.name_fr)}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[24px] border border-outline-variant bg-white p-5 text-center text-base text-surface-variant-text">
              {error ?? "Aucune catégorie disponible pour le moment."}
            </div>
          )}
        </section>

        {/* Main Dark Charcoal Bento Section (Derniers ajouts + Steel Blue Activity) */}
        <section className="grid grid-cols-1 gap-6 rounded-[32px] bg-deep-charcoal p-4 text-white md:p-7 lg:grid-cols-12">
          {/* Left: Latest published listings */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-white">
                Derniers ajouts &amp; Besoins du jour
              </h2>
              <span className="rounded-full bg-sun-gold px-3.5 py-1 text-xs font-semibold text-charcoal-deep">
                En direct
              </span>
            </div>

            {error ? (
              <div className="rounded-[24px] bg-charcoal-surface p-5 text-base text-dark-surface-variant-text">
                {error}
              </div>
            ) : recentListings.length === 0 ? (
              <div className="flex flex-col items-start gap-4 rounded-[24px] bg-charcoal-surface p-6">
                <p className="text-base text-dark-surface-variant-text">
                  Aucune fiche publiée pour le moment. Soyez le premier à
                  référencer votre activité ou besoin aux Comores !
                </p>
                <Link
                  href="/publier"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sun-gold px-5 text-base font-semibold text-charcoal-deep"
                >
                  <MaterialIcon name="add" className="text-[20px]" />
                  <span>Publier une fiche gratuite</span>
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {recentListings.map((listing, idx) => {
                  const isFirst = idx === 0;
                  return (
                    <div
                      key={listing.id}
                      className="flex flex-col justify-between gap-3 rounded-[24px] bg-charcoal-surface p-3 pl-4 transition-colors duration-150 hover:bg-[#383838] sm:flex-row sm:items-center md:rounded-full md:p-2.5 md:pl-4"
                    >
                      <Link
                        href={`/fiche/${listing.slug}`}
                        className="flex min-w-0 flex-1 items-center gap-3"
                      >
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-deep-charcoal text-sm font-semibold text-white tabular-nums">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-base font-medium text-white">
                              {listing.title}
                            </p>
                            {isActivelyFeatured(listing) ? (
                              <span className="shrink-0 rounded-full bg-sun-gold px-2 py-0.5 text-[11px] font-semibold text-charcoal-deep">
                                Sponsorisé
                              </span>
                            ) : null}
                            {listing.is_verified ? (
                              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-comoros-green px-2 py-0.5 text-[11px] font-semibold text-white">
                                <MaterialIcon
                                  name="verified"
                                  className="text-[13px]"
                                />
                                <span className="sr-only">Vérifié</span>
                              </span>
                            ) : null}
                          </div>
                          <p className="truncate text-sm text-dark-surface-variant-text">
                            {listing.location.city}
                            {listing.landmark ? ` · ${listing.landmark}` : ""}
                          </p>
                        </div>
                      </Link>

                      <div className="flex shrink-0 items-center gap-2">
                        {listing.has_whatsapp ? (
                          <RevealContactButton
                            listingId={listing.id}
                            channel="whatsapp"
                            label="WhatsApp"
                            className={cn(
                              "inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold sm:flex-none",
                              isFirst
                                ? "bg-sun-gold text-charcoal-deep"
                                : "bg-white text-charcoal-deep hover:bg-sun-gold-soft",
                            )}
                          />
                        ) : (
                          <RevealContactButton
                            listingId={listing.id}
                            channel="phone"
                            label="Appeler"
                            className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-charcoal-deep hover:bg-sun-gold-soft sm:flex-none"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}

                <div className="pt-1">
                  <Link
                    href="/explorer"
                    className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:border-sun-gold hover:text-sun-gold"
                  >
                    Voir tout l&apos;annuaire
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right: Muted Steel Blue (#6B8499) Inset Activity Card */}
          <div className="flex flex-col gap-4 rounded-[24px] bg-steel-blue p-5 text-[#111111] lg:col-span-5 lg:p-6">
            <h3 className="text-xl font-semibold tracking-[-0.01em] text-[#111111] md:text-2xl">
              Activité &amp; Entraide
            </h3>

            {activityListings.length > 0 ? (
              <ul className="flex flex-col gap-3.5">
                {activityListings.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/fiche/${item.slug}`}
                      className="flex min-h-12 items-start gap-3 rounded-2xl p-1.5 transition-colors hover:bg-white/15"
                    >
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111] text-[#111111]">
                        {item.listing_type === "entraide" ? (
                          <MaterialIcon
                            name="volunteer_activism"
                            className="text-[18px]"
                          />
                        ) : item.is_verified ? (
                          <MaterialIcon name="verified" className="text-[18px]" />
                        ) : (
                          <MaterialIcon
                            name="directions_car"
                            className="text-[18px]"
                          />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-medium leading-snug text-[#111111]">
                          {item.title}
                        </p>
                        <p className="text-sm font-medium text-[#111111]/80">
                          {item.location.city} ·{" "}
                          {item.is_verified
                            ? "Vérifié"
                            : item.listing_type === "entraide"
                              ? "Entraide"
                              : item.category.name_fr}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="flex flex-col gap-3.5">
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]">
                    <MaterialIcon name="verified" className="text-[18px]" />
                  </span>
                  <p className="text-base font-medium leading-snug text-[#111111]">
                    Les pros vérifiés de Ngazidja, Ndzuwani et Mwali apparaissent
                    ici.
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]">
                    <MaterialIcon
                      name="directions_car"
                      className="text-[18px]"
                    />
                  </span>
                  <p className="text-base font-medium leading-snug text-[#111111]">
                    Partagez vos coups de main, trajets et colis diaspora.
                  </p>
                </li>
              </ul>
            )}
          </div>
        </section>

        {/* Accessibility Help Strip (Stitch signature) */}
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
              href="/publier"
              className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-deep-charcoal px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
            >
              <MaterialIcon name="add" className="text-[18px] text-sun-gold" />
              <span>Publier en 3 étapes</span>
            </Link>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
