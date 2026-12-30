import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { BLOG_ARTICLES } from "@/lib/blog-data";
import { getSiteUrl, ISLANDS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { CategoryRow } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Plan du site",
  description:
    "Plan complet du site Pajkom : accédez rapidement à l'annuaire des pros, petites annonces, entraide, îles des Comores, catégories, blog, FAQ et informations légales.",
  alternates: { canonical: "/plan-du-site" },
};

export default async function SitemapHtmlPage() {
  let categories: CategoryRow[] = [];
  let recentListings: Array<{ slug: string; title: string }> = [];

  try {
    const supabase = await createClient();
    const [catRes, listRes] = await Promise.all([
      supabase
        .from("categories")
        .select(
          "id, slug, name_fr, name_km, listing_type, icon_name, color_hex, display_order",
        )
        .order("display_order", { ascending: true }),
      supabase
        .from("public_listings")
        .select("slug, title")
        .order("created_at", { ascending: false })
        .limit(30),
    ]);
    categories = (catRes.data ?? []) as CategoryRow[];
    recentListings = (listRes.data ?? []) as Array<{
      slug: string;
      title: string;
    }>;
  } catch {
    // Graceful empty fallback
  }

  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: `${siteUrl}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Plan du site",
        item: `${siteUrl}/plan-du-site`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader activeTab="none" />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:px-6 md:py-8"
      >
        <nav
          aria-label="Fil d'Ariane"
          className="flex items-center gap-1.5 text-sm text-surface-variant-text"
        >
          <Link href="/" className="font-medium hover:text-[#111111] hover:underline">
            Accueil
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-[#111111]">
            Plan du site
          </span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] md:text-[36px]">
              Plan du site Pajkom
            </h1>
            <p className="mt-1 text-base text-surface-variant-text">
              Retrouvez en un coup d&apos;œil toutes les rubriques, îles,
              catégories et ressources de l&apos;annuaire des Comores.
            </p>
          </div>
          <a
            href="/sitemap.xml"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111] hover:bg-sun-gold-soft"
          >
            <MaterialIcon name="code" className="text-[18px]" />
            <span>Sitemap XML</span>
          </a>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Univers principaux */}
          <section className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5">
            <h2 className="text-lg font-semibold text-[#111111]">
              Navigation principale
            </h2>
            <ul className="flex flex-col gap-2 text-sm">
              <li>
                <Link href="/" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Accueil Pajkom
                </Link>
              </li>
              <li>
                <Link href="/pros" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Professionnels &amp; Services (/pros)
                </Link>
              </li>
              <li>
                <Link href="/annonces" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Petites annonces (/annonces)
                </Link>
              </li>
              <li>
                <Link href="/entraide" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Entraide &amp; Coups de main (/entraide)
                </Link>
              </li>
              <li>
                <Link href="/explorer" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Recherche libre (/explorer)
                </Link>
              </li>
              <li>
                <Link href="/publier" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Publier une fiche gratuite (/publier)
                </Link>
              </li>
            </ul>
          </section>

          {/* Îles & Diaspora */}
          <section className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5">
            <h2 className="text-lg font-semibold text-[#111111]">
              Îles &amp; Diaspora
            </h2>
            <ul className="flex flex-col gap-2 text-sm">
              {ISLANDS.map((island) => (
                <li key={island.code}>
                  <Link
                    href={`/iles/${island.code}`}
                    className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline"
                  >
                    {island.label} (/iles/{island.code})
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Pages d'information & légales */}
          <section className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5">
            <h2 className="text-lg font-semibold text-[#111111]">
              À propos &amp; Informations
            </h2>
            <ul className="flex flex-col gap-2 text-sm">
              <li>
                <Link href="/qui-sommes-nous" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Qui sommes-nous
                </Link>
              </li>
              <li>
                <Link href="/faq" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Foire aux questions (FAQ)
                </Link>
              </li>
              <li>
                <Link href="/boutique" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Boutique officielle Pajkom
                </Link>
              </li>
              <li>
                <Link href="/contact" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Contact &amp; Support WhatsApp
                </Link>
              </li>
              <li>
                <Link href="/mentions-legales" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link href="/cgu" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Conditions générales d&apos;utilisation (CGU)
                </Link>
              </li>
              <li>
                <Link href="/confidentialite" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Politique de confidentialité
                </Link>
              </li>
              <li>
                <Link href="/accessibilite" className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline">
                  Accessibilité numérique : notre engagement
                </Link>
              </li>
            </ul>
          </section>

          {/* Catégories */}
          <section className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5 md:col-span-2">
            <h2 className="text-lg font-semibold text-[#111111]">
              Toutes les catégories ({categories.length})
            </h2>
            <ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categorie/${cat.slug}`}
                    className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline"
                  >
                    {cat.name_fr}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Blog */}
          <section className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5">
            <h2 className="text-lg font-semibold text-[#111111]">
              Journal &amp; Blog
            </h2>
            <ul className="flex flex-col gap-2 text-sm">
              <li>
                <Link href="/blog" className="font-semibold text-[#111111] hover:underline">
                  Tous les articles du Blog
                </Link>
              </li>
              {BLOG_ARTICLES.map((article) => (
                <li key={article.slug}>
                  <Link
                    href={`/blog/${article.slug}`}
                    className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline"
                  >
                    {article.cardTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Dernières fiches publiées */}
          {recentListings.length > 0 ? (
            <section className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5 md:col-span-2 lg:col-span-3">
              <h2 className="text-lg font-semibold text-[#111111]">
                Dernières fiches publiées
              </h2>
              <ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                {recentListings.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/fiche/${item.slug}`}
                      className="font-medium text-surface-variant-text hover:text-[#111111] hover:underline"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </main>

      <SiteFooter activeLink="plan-du-site" />
    </div>
  );
}
