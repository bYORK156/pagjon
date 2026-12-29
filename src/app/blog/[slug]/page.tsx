import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ShareListingButton } from "@/components/listing/ShareListingButton";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { BLOG_ARTICLES, getBlogArticleBySlug } from "@/lib/blog-data";
import { getSiteUrl } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getBlogArticleBySlug(slug);
  if (!article) {
    return { title: "Article introuvable" };
  }
  return {
    title: article.title,
    description: article.tldr,
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      type: "article",
      title: `${article.title} | Pajkom`,
      description: article.tldr,
      publishedTime: article.datetime,
    },
  };
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const article = getBlogArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}/blog/${article.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Accueil Pajkom",
            item: `${siteUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${siteUrl}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: articleUrl,
          },
        ],
      },
      {
        "@type": "BlogPosting",
        headline: article.title,
        description: article.tldr,
        datePublished: article.datetime,
        dateModified: article.datetime,
        inLanguage: "fr",
        author: { "@type": "Organization", name: "Pajkom Comores" },
        publisher: {
          "@type": "Organization",
          name: "Pajkom Comores",
          url: siteUrl,
        },
        mainEntityOfPage: articleUrl,
      },
    ],
  };

  return (
    <div className="hero-wash flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader activeTab="blog" />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-5 md:gap-7 md:px-6 md:py-8"
      >
        {/* Breadcrumb & Clean URL Slug */}
        <nav
          aria-label="Fil d'Ariane"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-1.5 text-sm text-surface-variant-text">
            <Link
              href="/"
              className="font-medium hover:text-[#111111]"
            >
              Accueil
            </Link>
            <MaterialIcon name="chevron_right" className="text-[16px]" />
            <Link
              href="/blog"
              className="font-medium hover:text-[#111111]"
            >
              Blog
            </Link>
            <MaterialIcon name="chevron_right" className="text-[16px]" />
            <span className="font-semibold text-[#111111]">
              {article.categoryLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-outline-variant bg-white px-3.5 py-1.5 text-xs font-medium text-surface-variant-text md:inline-flex">
              pajkom.km/blog/{article.slug}
            </span>
            <ShareListingButton
              title={article.title}
              text={`${article.title} — Le Journal Pajkom Comores`}
              url={articleUrl}
              label="Partager"
            />
          </div>
        </nav>

        {/* 12-Col Editorial Split */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Main Article Column (8 cols) */}
          <article className="flex flex-col gap-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-deep-charcoal px-4 py-1.5 text-xs font-semibold text-sun-gold">
                {article.articleBadge}
              </span>
              <time
                dateTime={article.datetime}
                className="text-sm font-medium text-surface-variant-text tabular-nums"
              >
                {article.dateLong}
              </time>
            </div>

            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] text-balance md:text-[38px]">
              {article.title}
            </h1>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.image}
              alt={article.imageAlt}
              className="h-56 w-full rounded-[24px] border border-outline-variant object-cover md:h-72"
            />

            {/* GEO Direct Answer Box */}
            <section
              aria-label="Réponse directe"
              className="flex flex-col gap-1.5 rounded-[24px] border border-outline-variant bg-sun-gold-soft p-5 md:p-6"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-charcoal-deep">
                En bref · Réponse directe
              </span>
              <p className="text-base font-medium leading-relaxed text-charcoal-deep text-pretty md:text-lg">
                {article.tldr}
              </p>
            </section>

            {/* Key Facts */}
            <section className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5 md:p-6">
              <h2 className="text-xl font-semibold text-[#111111]">
                Points clés à retenir
              </h2>
              <ul className="flex list-disc flex-col gap-2 pl-5 text-base text-surface-variant-text">
                {article.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </section>

            {/* Full Editorial Body */}
            <section className="flex flex-col gap-4 rounded-[24px] border border-outline-variant bg-white p-5 text-base leading-relaxed text-[#111111] text-pretty md:p-6 md:text-lg">
              {article.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}

              <div className="flex flex-wrap gap-2 border-t border-outline-variant pt-4">
                {article.entities.map((entity) => (
                  <span
                    key={entity}
                    className="rounded-full bg-sun-gold-soft px-3 py-1 text-xs font-semibold text-charcoal-deep"
                  >
                    {entity}
                  </span>
                ))}
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/blog"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-outline-variant bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-sun-gold-soft"
              >
                <MaterialIcon name="arrow_back" className="text-[18px]" />
                <span>Retour au Blog</span>
              </Link>
              <Link
                href="/publier"
                className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-sun-gold px-5 text-sm font-semibold text-charcoal-deep"
              >
                <MaterialIcon name="add" className="text-[18px]" />
                <span>Publier votre fiche pro</span>
              </Link>
            </div>
          </article>

          {/* Sidebar: Internal Linking & Other Articles (4 cols) */}
          <aside className="flex flex-col gap-5 lg:col-span-4">
            <section
              aria-labelledby="pros-heading"
              className="flex flex-col gap-4 rounded-[24px] border border-outline-variant bg-white p-5 md:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="pros-heading"
                  className="text-lg font-semibold text-[#111111]"
                >
                  Pros Pajkom associés
                </h2>
                <Link
                  href="/explorer"
                  className="text-xs font-semibold text-surface-variant-text hover:text-[#111111]"
                >
                  Annuaire →
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                {article.relatedPros.map((pro) => (
                  <Link
                    key={pro.name}
                    href={pro.href}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-[20px] p-4 transition-opacity hover:opacity-95",
                      pro.featured
                        ? "bg-deep-charcoal text-white"
                        : "border border-outline-variant bg-surface-canvas text-[#111111]",
                    )}
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <span
                        className={cn(
                          "w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          pro.featured
                            ? "bg-sun-gold text-charcoal-deep"
                            : "bg-sun-gold-soft text-charcoal-deep",
                        )}
                      >
                        {pro.badge}
                      </span>
                      <span className="truncate text-base font-semibold">
                        {pro.name}
                      </span>
                      <span
                        className={cn(
                          "truncate text-sm",
                          pro.featured
                            ? "text-dark-surface-variant-text"
                            : "text-surface-variant-text",
                        )}
                      >
                        {pro.desc}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full",
                        pro.featured
                          ? "bg-sun-gold text-charcoal-deep"
                          : "bg-deep-charcoal text-white",
                      )}
                    >
                      <MaterialIcon
                        name="arrow_forward"
                        className="text-[20px]"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            <section
              aria-label="Autres articles"
              className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5 md:p-6"
            >
              <h2 className="text-lg font-semibold text-[#111111]">
                Autres articles
              </h2>
              <div className="flex flex-col gap-2">
                {BLOG_ARTICLES.map((item, idx) => {
                  const isCurrent = item.slug === article.slug;
                  return (
                    <Link
                      key={item.slug}
                      href={`/blog/${item.slug}`}
                      aria-current={isCurrent ? "page" : undefined}
                      className={cn(
                        "inline-flex min-h-12 items-center rounded-full px-4 text-sm font-medium transition-colors",
                        isCurrent
                          ? "bg-deep-charcoal font-semibold text-sun-gold"
                          : "border border-outline-variant bg-surface-canvas text-[#111111] hover:bg-sun-gold-soft",
                      )}
                    >
                      {idx + 1}. {(item.cardTitle.split(":")[0] ?? item.cardTitle).trim()}
                    </Link>
                  );
                })}
              </div>
            </section>
          </aside>
        </div>
      </main>

      <SiteFooter activeLink="blog" />
    </div>
  );
}
