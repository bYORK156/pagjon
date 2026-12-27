import type { Metadata } from "next";
import Link from "next/link";
import { FaqArticle } from "@/components/faq/FaqArticle";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getSiteUrl } from "@/lib/constants";
import { ALL_FAQ_ITEMS } from "@/lib/faq-data";

export const metadata: Metadata = {
  title:
    "FAQ — Les questions régulièrement posées sur l'annuaire Pajkom Comores",
  description:
    "Réponses complètes sur Pajkom, les Pages Jaunes officielles des îles Comores (Ngazidja, Ndzuwani, Mwali, diaspora) : annuaire gratuit, publication par vocal WhatsApp en français ou shikomori, pros vérifiés, urgences 17/18 hors-ligne et édition papier.",
  keywords: [
    "FAQ Pajkom",
    "Pages Jaunes Comores",
    "annuaire Comores",
    "trouver un artisan Moroni",
    "publier annonce gratuite Comores",
    "annuaire vocal WhatsApp shikomori",
    "numéros urgence Comores 17 18",
    "annuaire papier Comores",
    "Ngazidja",
    "Ndzuwani",
    "Mwali",
  ],
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const siteUrl = getSiteUrl();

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
            name: "FAQ Pajkom Comores",
            item: `${siteUrl}/faq`,
          },
        ],
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "Pajkom — Les Pages Jaunes officielles des îles Comores",
        url: siteUrl,
        email: "bonjour@pajkom.com",
        areaServed: [
          "Ngazidja (Grande Comore)",
          "Ndzuwani (Anjouan)",
          "Mwali (Mohéli)",
          "Maore",
          "Diaspora comorienne",
        ],
        knowsLanguage: ["fr", "swb"],
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/faq#faq`,
        name: "Les questions régulièrement posées sur l'annuaire Pajkom Comores",
        description:
          "Guide officiel des questions fréquentes sur Pajkom, l'annuaire professionnel, petites annonces et réseau d'entraide des îles Comores et de la diaspora.",
        inLanguage: "fr-KM",
        dateModified: "2026-12-27",
        publisher: { "@id": `${siteUrl}/#organization` },
        mainEntity: ALL_FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: `${item.directAnswer} ${item.answer}`,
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

      <SiteHeader activeTab="none" />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-5 md:gap-8 md:px-6 md:py-8"
      >
        {/* Breadcrumb */}
        <nav
          aria-label="Fil d'Ariane"
          className="flex items-center gap-1.5 text-sm text-surface-variant-text"
        >
          <Link href="/" className="font-medium hover:text-[#111111]">
            Accueil
          </Link>
          <MaterialIcon name="chevron_right" className="text-[16px]" />
          <span className="font-semibold text-[#111111]">FAQ</span>
        </nav>

        {/* Editorial Article Hero (SEO & GEO direct answer lead) */}
        <header className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="w-fit rounded-full bg-deep-charcoal px-3.5 py-1 text-xs font-semibold text-sun-gold">
              Guide officiel · Foire aux questions Comores
            </span>
            <span className="text-xs font-medium text-surface-variant-text tabular-nums md:text-sm">
              {ALL_FAQ_ITEMS.length} questions essentielles · Ngazidja,
              Ndzuwani, Mwali &amp; Diaspora
            </span>
          </div>

          <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] text-balance md:text-[42px]">
            Les questions régulièrement posées sur l&apos;annuaire Pajkom
          </h1>

          <p className="max-w-3xl text-base leading-relaxed text-surface-variant-text text-pretty md:text-lg">
            <strong>Pajkom</strong> est le site officiel des{" "}
            <strong>Pages Jaunes aux Comores</strong>. Retrouvez ci-dessous
            toutes les réponses pour trouver un professionnel vérifié à Moroni,
            Mutsamudu ou Fomboni, référencer gratuitement votre entreprise (en
            ligne ou par vocal WhatsApp en français et shikomori), consulter les
            urgences 17/18 hors-ligne et suivre la sortie de l&apos;annuaire
            édition papier.
          </p>
        </header>

        {/* Interactive Collapsible FAQ Sections + Sidebar */}
        <FaqArticle />
      </main>

      <SiteFooter activeLink="faq" />
    </div>
  );
}
