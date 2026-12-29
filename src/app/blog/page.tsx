import type { Metadata } from "next";
import { BlogCatalog } from "@/components/blog/BlogCatalog";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BLOG_ARTICLES, BLOG_FAQ_ITEMS } from "@/lib/blog-data";
import { getSiteUrl } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Blog & Actualités des Comores",
  description:
    "Actualités, guides et portraits d'artisans, professionnels et entreprises aux Comores (Ngazidja, Ndzuwani, Mwali) : ylang-ylang d'Anjouan, menuisiers de Moroni, énergie solaire à Mohéli et annuaire vocal de Volo-Volo.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${siteUrl}/blog#blog`,
        name: "Le Journal Pajkom",
        description:
          "Média local et guides pratiques sur les artisans, entreprises, cultures et services aux Comores.",
        inLanguage: "fr",
        publisher: {
          "@type": "Organization",
          name: "Pajkom Comores",
          url: siteUrl,
        },
        blogPost: BLOG_ARTICLES.map((article) => ({
          "@type": "BlogPosting",
          headline: article.title,
          description: article.tldr,
          articleSection: article.categoryLabel,
          datePublished: article.datetime,
          dateModified: article.datetime,
          inLanguage: "fr",
          url: `${siteUrl}/blog/${article.slug}`,
          spatialCoverage: {
            "@type": "Place",
            name: article.spatialCoverage,
          },
          keywords: [...article.keywords],
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/blog#faq`,
        mainEntity: BLOG_FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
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
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-5 md:gap-8 md:px-6 md:py-8"
      >
        <BlogCatalog />

        {/* Questions fréquentes (SEO & GEO) */}
        <section
          aria-labelledby="faq-heading"
          className="flex flex-col gap-4 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="faq-heading"
              className="text-xl font-semibold tracking-[-0.01em] text-[#111111] md:text-2xl"
            >
              Questions fréquentes sur l&apos;économie locale
            </h2>
            <span className="rounded-full bg-sun-gold-soft px-3.5 py-1 text-xs font-semibold text-charcoal-deep">
              Repères Comores
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {BLOG_FAQ_ITEMS.map((item) => (
              <div
                key={item.question}
                className="flex flex-col gap-2 rounded-[20px] border border-outline-variant bg-surface-canvas p-4 md:p-5"
              >
                <h3 className="text-base font-semibold text-[#111111] md:text-lg">
                  {item.question}
                </h3>
                <p className="text-sm leading-relaxed text-surface-variant-text text-pretty md:text-base">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter activeLink="blog" />
    </div>
  );
}
