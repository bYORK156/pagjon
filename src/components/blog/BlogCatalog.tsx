"use client";

import { useState } from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  BLOG_ARTICLES,
  type BlogCategory,
} from "@/lib/blog-data";
import { cn } from "@/lib/utils";

type FilterValue = "all" | BlogCategory;

const FILTER_CHIPS: ReadonlyArray<{ value: FilterValue; label: string }> = [
  { value: "all", label: "Tous (4)" },
  { value: "culture", label: "Culture" },
  { value: "artisans", label: "Artisans" },
  { value: "pros", label: "Pros" },
  { value: "entreprises", label: "Entreprises" },
];

export function BlogCatalog() {
  const [selectedCategory, setSelectedCategory] = useState<FilterValue>("all");

  const featuredArticle = BLOG_ARTICLES[0];
  const gridArticles = BLOG_ARTICLES.slice(1);

  const showFeatured =
    Boolean(featuredArticle) &&
    (selectedCategory === "all" ||
      featuredArticle?.category === selectedCategory);

  const visibleGridArticles = gridArticles.filter(
    (article) =>
      selectedCategory === "all" || article.category === selectedCategory,
  );

  return (
    <>
      {/* Header & Category Filter Row */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="w-fit rounded-full bg-deep-charcoal px-4 py-1.5 text-xs font-semibold text-sun-gold">
            Actualités des 4 îles
          </span>
          <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] md:text-[42px]">
            Le Journal Pajkom
          </h1>
          <p className="text-base text-surface-variant-text md:text-lg">
            Cultures, artisans, entreprises et professionnels qui font vivre les
            Comores.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrer par rubrique"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTER_CHIPS.map((chip) => {
            const isActive = selectedCategory === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedCategory(chip.value)}
                className={cn(
                  "inline-flex min-h-12 items-center justify-center rounded-full px-4 text-sm font-medium transition-colors duration-150",
                  isActive
                    ? "bg-deep-charcoal font-semibold text-sun-gold"
                    : "border border-outline-variant bg-white text-[#111111] hover:bg-sun-gold-soft",
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Article 1 (12-col Split Bento) */}
      {showFeatured && featuredArticle ? (
        <article className="grid grid-cols-1 items-stretch overflow-hidden rounded-[28px] bg-deep-charcoal text-white lg:grid-cols-12">
          <div className="lg:col-span-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={featuredArticle.image}
              alt={featuredArticle.imageAlt}
              className="h-56 w-full object-cover lg:h-full lg:min-h-72"
            />
          </div>
          <div className="flex flex-col justify-between gap-5 p-5 md:p-8 lg:col-span-6">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-sun-gold px-3.5 py-1 text-xs font-semibold text-charcoal-deep">
                  {featuredArticle.cardTag}
                </span>
                <time
                  dateTime={featuredArticle.datetime}
                  className="text-xs font-medium text-dark-surface-variant-text tabular-nums md:text-sm"
                >
                  {featuredArticle.dateLong}
                </time>
              </div>

              <h2 className="text-2xl font-semibold leading-snug tracking-[-0.01em] text-white text-balance md:text-[28px]">
                {featuredArticle.cardTitle}
              </h2>

              <p className="text-base leading-relaxed text-dark-surface-variant-text text-pretty">
                {featuredArticle.excerpt}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-charcoal-surface pt-4">
              <span className="text-sm font-semibold text-sun-gold">
                {featuredArticle.locationLabel}
              </span>
              <Link
                href={`/blog/${featuredArticle.slug}`}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-sun-gold px-5 text-sm font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.02]"
              >
                <span>Lire l&apos;article</span>
                <MaterialIcon name="arrow_forward" className="text-[20px]" />
              </Link>
            </div>
          </div>
        </article>
      ) : null}

      {/* Articles 2, 3, 4 (3-Column Grid) */}
      {visibleGridArticles.length > 0 ? (
        <section
          aria-label="Autres articles"
          className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3 lg:gap-6"
        >
          {visibleGridArticles.map((article) => (
            <article
              key={article.slug}
              className="flex flex-col justify-between overflow-hidden rounded-[24px] border border-outline-variant bg-white"
            >
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.image}
                  alt={article.imageAlt}
                  className="h-48 w-full object-cover"
                />
                <div className="flex flex-col gap-3 p-5 md:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold",
                        article.cardTagClass,
                      )}
                    >
                      {article.cardTag}
                    </span>
                    <time
                      dateTime={article.datetime}
                      className="text-xs font-medium text-surface-variant-text tabular-nums"
                    >
                      {article.dateShort}
                    </time>
                  </div>

                  <h2 className="text-lg font-semibold leading-snug text-[#111111] text-balance md:text-xl">
                    {article.cardTitle}
                  </h2>

                  <p className="text-sm leading-relaxed text-surface-variant-text text-pretty md:text-base">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 px-5 pb-5 md:px-6 md:pb-6">
                <span className="text-sm font-medium text-surface-variant-text">
                  {article.locationLabel}
                </span>
                <Link
                  href={`/blog/${article.slug}`}
                  className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-sm font-semibold text-white transition-colors hover:text-sun-gold"
                >
                  <span>Lire</span>
                  <MaterialIcon name="arrow_forward" className="text-[18px]" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      ) : null}
    </>
  );
}
