"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  FAQ_SECTIONS,
  type FaqSectionId,
} from "@/lib/faq-data";
import { cn } from "@/lib/utils";

type FilterId = "all" | FaqSectionId;

export function FaqArticle() {
  const [selectedSection, setSelectedSection] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [openSections, setOpenSections] = useState<Record<FaqSectionId, boolean>>({
    decouvrir: true,
    rechercher: false,
    publier: false,
    "confiance-hors-ligne": false,
  });
  const [openQuestions, setOpenQuestions] = useState<Record<string, boolean>>({
    "quest-ce-que-pajkom": true,
  });

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    return FAQ_SECTIONS.filter(
      (section) => selectedSection === "all" || section.id === selectedSection,
    )
      .map((section) => ({
        ...section,
        items: normalizedQuery
          ? section.items.filter(
              (item) =>
                item.question.toLowerCase().includes(normalizedQuery) ||
                item.directAnswer.toLowerCase().includes(normalizedQuery) ||
                item.answer.toLowerCase().includes(normalizedQuery) ||
                section.keywords.some((k) =>
                  k.toLowerCase().includes(normalizedQuery),
                ),
            )
          : section.items,
      }))
      .filter((section) => section.items.length > 0);
  }, [selectedSection, normalizedQuery]);

  const totalVisible = filteredSections.reduce(
    (sum, s) => sum + s.items.length,
    0,
  );

  const allSectionsOpen = filteredSections.every(
    (section) => openSections[section.id],
  );

  function toggleSection(id: FaqSectionId) {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleQuestion(id: string) {
    setOpenQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleSelectFilter(filter: FilterId) {
    setSelectedSection(filter);
    if (filter !== "all") {
      setOpenSections((prev) => ({ ...prev, [filter]: true }));
    }
  }

  function handleToggleAll() {
    const nextState = !allSectionsOpen;
    const nextSections: Record<FaqSectionId, boolean> = {
      decouvrir: nextState,
      rechercher: nextState,
      publier: nextState,
      "confiance-hors-ligne": nextState,
    };
    const nextQuestions: Record<string, boolean> = {};
    for (const section of FAQ_SECTIONS) {
      for (const item of section.items) {
        nextQuestions[item.id] = nextState;
      }
    }
    setOpenSections(nextSections);
    setOpenQuestions(nextQuestions);
  }

  function handleJumpToSection(id: FaqSectionId) {
    setSelectedSection("all");
    setOpenSections((prev) => ({ ...prev, [id]: true }));
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Main Editorial Article Column (8 cols) */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        {/* Search + Thematic Filter Bar + Expand/Collapse All */}
        <section
          aria-label="Filtrer les questions fréquentes"
          className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-4 md:p-5"
        >
          <div className="flex min-h-12 items-center gap-2.5 rounded-full border border-outline-variant bg-surface-canvas px-4">
            <MaterialIcon
              name="search"
              className="text-[20px] text-surface-variant-text"
            />
            <label htmlFor="faq-search-input" className="sr-only">
              Rechercher une question dans la FAQ Pajkom
            </label>
            <input
              id="faq-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex : gratuit, vocal shikomori, Moroni, vérifier, papier..."
              className="w-full border-0 bg-transparent py-2 text-base text-[#111111] placeholder:text-muted-gray focus:ring-0"
            />
            {query ? (
              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => setQuery("")}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-charcoal-deep hover:bg-sun-gold-soft"
              >
                <MaterialIcon name="close" className="text-[18px]" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Thèmes de la FAQ"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                aria-pressed={selectedSection === "all"}
                onClick={() => handleSelectFilter("all")}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold transition-colors md:text-sm",
                  selectedSection === "all"
                    ? "bg-deep-charcoal text-sun-gold"
                    : "border border-outline-variant bg-surface-canvas text-[#111111] hover:bg-sun-gold-soft",
                )}
              >
                Toutes ({FAQ_SECTIONS.reduce((n, s) => n + s.items.length, 0)})
              </button>

              {FAQ_SECTIONS.map((section) => {
                const isActive = selectedSection === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectFilter(section.id)}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold transition-colors md:text-sm",
                      isActive
                        ? "bg-deep-charcoal text-sun-gold"
                        : "border border-outline-variant bg-surface-canvas text-[#111111] hover:bg-sun-gold-soft",
                    )}
                  >
                    {section.shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleToggleAll}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-surface-variant-text transition-colors hover:bg-sun-gold-soft hover:text-[#111111]"
            >
              <MaterialIcon
                name={allSectionsOpen ? "expand_less" : "expand_more"}
                className="text-[18px]"
              />
              <span>{allSectionsOpen ? "Tout replier" : "Tout déplier"}</span>
            </button>
          </div>
        </section>

        {/* Collapsible Thematic Sections (Onglets ouvrants / fermants) */}
        {totalVisible === 0 ? (
          <section className="flex flex-col items-center gap-3 rounded-[28px] border border-outline-variant bg-white p-8 text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-surface-canvas text-[#111111]">
              <MaterialIcon name="search_off" className="text-[28px]" />
            </span>
            <h2 className="text-xl font-semibold text-[#111111]">
              Aucune question ne correspond à « {query} »
            </h2>
            <p className="max-w-md text-sm text-surface-variant-text md:text-base">
              Essayez un autre mot-clé (ex. Moroni, KMF, WhatsApp, hors-ligne)
              ou posez directement votre question à l&apos;équipe Pajkom.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedSection("all");
                }}
                className="inline-flex min-h-12 items-center rounded-full border border-outline-variant bg-surface-canvas px-5 text-sm font-semibold text-[#111111] hover:bg-sun-gold-soft"
              >
                Afficher toutes les questions
              </button>
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center rounded-full bg-sun-gold px-5 text-sm font-semibold text-charcoal-deep"
              >
                Nous contacter
              </Link>
            </div>
          </section>
        ) : (
          filteredSections.map((section, sectionIndex) => {
            // Auto-expand when user is actively searching
            const isSectionOpen =
              Boolean(normalizedQuery) || Boolean(openSections[section.id]);

            return (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`heading-${section.id}`}
                className="overflow-hidden rounded-[28px] border border-outline-variant bg-white"
              >
                {/* Section Toggle Header */}
                <button
                  type="button"
                  aria-expanded={isSectionOpen}
                  aria-controls={`panel-${section.id}`}
                  onClick={() => toggleSection(section.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 p-5 text-left transition-colors duration-150 md:p-6",
                    isSectionOpen
                      ? "border-b border-outline-variant bg-surface-canvas/70"
                      : "bg-white hover:bg-sun-gold-soft/60",
                  )}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep-charcoal text-sun-gold">
                      <MaterialIcon name={section.icon} className="text-[20px]" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-surface-variant-text tabular-nums">
                          Partie {sectionIndex + 1}
                        </span>
                        <span className="rounded-full bg-sun-gold-soft px-2.5 py-0.5 text-[11px] font-semibold text-charcoal-deep tabular-nums">
                          {section.items.length} question
                          {section.items.length > 1 ? "s" : ""}
                        </span>
                      </div>
                      <h2
                        id={`heading-${section.id}`}
                        className="mt-0.5 text-lg font-semibold leading-snug text-[#111111] md:text-xl"
                      >
                        {section.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-surface-variant-text md:text-sm">
                        {section.summary}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-white text-[#111111]">
                    <MaterialIcon
                      name={
                        isSectionOpen
                          ? "keyboard_arrow_up"
                          : "keyboard_arrow_down"
                      }
                      className="text-[22px]"
                    />
                  </span>
                </button>

                {/* Collapsible Section Content (kept in DOM with hidden for full SEO/GEO crawlability) */}
                <div
                  id={`panel-${section.id}`}
                  hidden={!isSectionOpen}
                  className="flex flex-col divide-y divide-outline-variant px-5 py-2 md:px-6"
                >
                  {section.items.map((item) => {
                    const isQuestionOpen =
                      Boolean(normalizedQuery) || Boolean(openQuestions[item.id]);

                    return (
                      <article
                        key={item.id}
                        id={item.id}
                        className="py-1"
                      >
                        <button
                          type="button"
                          aria-expanded={isQuestionOpen}
                          aria-controls={`answer-${item.id}`}
                          onClick={() => toggleQuestion(item.id)}
                          className="flex min-h-12 w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:text-comoros-green"
                        >
                          <h3 className="text-base font-semibold leading-snug text-[#111111] md:text-lg">
                            {item.question}
                          </h3>
                          <MaterialIcon
                            name={
                              isQuestionOpen
                                ? "keyboard_arrow_up"
                                : "keyboard_arrow_down"
                            }
                            className="text-[22px] text-surface-variant-text"
                          />
                        </button>

                        <div
                          id={`answer-${item.id}`}
                          hidden={!isQuestionOpen}
                          className="flex flex-col gap-2.5 pb-4"
                        >
                          {/* GEO Direct Answer Lead */}
                          <p className="rounded-2xl bg-sun-gold-soft/75 px-4 py-3 text-sm font-medium leading-relaxed text-charcoal-deep text-pretty md:text-base">
                            {item.directAnswer}
                          </p>

                          <p className="text-sm leading-relaxed text-surface-variant-text text-pretty md:text-base">
                            {item.answer}
                          </p>

                          {item.cta ? (
                            <div className="pt-0.5">
                              <Link
                                href={item.cta.href}
                                className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#111111] underline decoration-sun-gold decoration-2 underline-offset-4 transition-colors hover:text-comoros-green"
                              >
                                <span>{item.cta.label}</span>
                                <MaterialIcon
                                  name="arrow_forward"
                                  className="text-[16px]"
                                />
                              </Link>
                            </div>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}

                  {/* Semantic Topic Tags (SEO/GEO entities) */}
                  <div className="flex flex-wrap gap-1.5 py-3">
                    {section.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full bg-surface-canvas px-3 py-1 text-xs font-medium text-surface-variant-text"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
            );
          })
        )}
      </div>

      {/* Sidebar: Sommaire + Direct Support CTA (4 cols) */}
      <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:col-span-4">
        <section
          aria-label="Sommaire de la FAQ"
          className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5 md:p-6"
        >
          <h2 className="text-lg font-semibold text-[#111111]">Sommaire</h2>
          <nav className="flex flex-col gap-2">
            {FAQ_SECTIONS.map((section, idx) => {
              const isOpen = Boolean(openSections[section.id]);
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={() => handleJumpToSection(section.id)}
                  className={cn(
                    "flex min-h-11 items-center justify-between gap-2.5 rounded-full border px-4 text-sm font-medium transition-colors",
                    isOpen
                      ? "border-deep-charcoal bg-sun-gold-soft font-semibold text-charcoal-deep"
                      : "border-outline-variant bg-surface-canvas text-[#111111] hover:bg-sun-gold-soft",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-deep-charcoal text-xs font-semibold text-sun-gold tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="truncate">{section.shortLabel}</span>
                  </span>
                  <span className="text-xs text-surface-variant-text tabular-nums">
                    {section.items.length}
                  </span>
                </a>
              );
            })}
          </nav>
        </section>

        <section className="flex flex-col gap-4 rounded-[28px] bg-deep-charcoal p-5 text-white md:p-6">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sun-gold text-charcoal-deep">
            <MaterialIcon name="mic" className="text-[22px]" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 className="text-xl font-semibold text-white">
              Une autre question ?
            </h2>
            <p className="text-sm leading-relaxed text-dark-surface-variant-text">
              Notre équipe basée pour les Comores vous répond sous 2h ouvrées
              par message ou par vocal WhatsApp.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <Link
              href="/contact#canal-vocal"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sun-gold px-5 text-sm font-semibold text-charcoal-deep transition-transform hover:scale-[1.01]"
            >
              <MaterialIcon name="chat" className="text-[18px] text-whatsapp" />
              <span>Envoyer un vocal WhatsApp</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:border-sun-gold hover:text-sun-gold"
            >
              <MaterialIcon name="mail" className="text-[18px]" />
              <span>Écrire à l&apos;équipe Pajkom</span>
            </Link>
          </div>
        </section>

        <section className="flex flex-col gap-2.5 rounded-[24px] border border-outline-variant bg-sun-gold-soft p-5">
          <p className="text-sm font-semibold text-charcoal-deep">
            Prêt à référencer votre activité aux Comores ?
          </p>
          <p className="text-sm text-charcoal-deep/85">
            Inscription gratuite en moins de 2 minutes, sans mot de passe, pour
            être trouvé sur Google et WhatsApp.
          </p>
          <Link
            href="/publier"
            className="mt-1 inline-flex min-h-12 w-fit items-center gap-1.5 rounded-full bg-deep-charcoal px-5 text-sm font-semibold text-white transition-colors hover:text-sun-gold"
          >
            <MaterialIcon name="add" className="text-[18px] text-sun-gold" />
            <span>Publier ma fiche</span>
          </Link>
        </section>
      </aside>
    </div>
  );
}
