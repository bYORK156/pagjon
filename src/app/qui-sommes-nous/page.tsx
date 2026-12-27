import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getSiteUrl } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Qui sommes-nous ? Pajkom — Les Pages Jaunes officielles des Comores",
  description:
    "Découvrez Pajkom, le site officiel des Pages Jaunes aux Comores. Notre mission : connecter artisans, commerces et services vérifiés à Ngazidja, Ndzuwani, Mwali, Maore et dans la diaspora.",
};

const KPIS = [
  { value: "1 240+", label: "Pros & artisans vérifiés" },
  { value: "4 îles", label: "+ Diaspora connectée" },
  { value: "< 2 min", label: "Publication par vocal" },
  { value: "100 %", label: "Gratuit pour chercher" },
] as const;

const PILLARS = [
  {
    icon: "verified",
    iconClass: "bg-sun-gold-soft text-charcoal-deep",
    title: "Visibilité locale & GEO",
    description:
      "Chaque fiche pro Pajkom est structurée pour apparaître sur Google et dans les réponses des assistants IA lorsqu'on cherche un service aux Comores.",
  },
  {
    icon: "mic",
    iconClass: "bg-deep-charcoal text-sun-gold",
    title: "Simple comme un vocal WhatsApp",
    description:
      "Un artisan à Moroni, Mutsamudu ou Fomboni peut créer sa fiche par simple message vocal en français ou en shikomori, sans formulaire complexe.",
  },
  {
    icon: "offline_bolt",
    iconClass: "bg-sun-gold text-charcoal-deep",
    title: "Hors-ligne & édition papier",
    description:
      "Léger en données mobiles, consultable hors-ligne et bientôt complété par l'annuaire physique officiel dans les librairies et bureaux de poste.",
  },
] as const;

const ARCHIPELAGO_NODES = [
  {
    title: "Ngazidja (Grande Comore)",
    cities: "Moroni, Mitsamiouli, Foumbouni",
  },
  {
    title: "Ndzuwani (Anjouan)",
    cities: "Mutsamudu, Domoni, Ouani",
  },
  {
    title: "Mwali (Mohéli)",
    cities: "Fomboni, Nioumachoua",
  },
  {
    title: "Maore & Diaspora",
    cities: "Mamoudzou, Marseille, Paris",
  },
] as const;

const ABOUT_FAQS = [
  {
    question: "Qu'est-ce que Pajkom aux Comores ?",
    answer:
      "Le site officiel des Pages Jaunes aux Comores, centralisant artisans, commerces, médecins et services publics vérifiés.",
  },
  {
    question: "Comment inscrire son entreprise ?",
    answer:
      "Gratuitement en 2 minutes via la page Publier ou en envoyant un simple vocal WhatsApp au +269 773 00 00.",
  },
  {
    question: "Où acheter l'annuaire papier ?",
    answer:
      "Bientôt disponible auprès des librairies partenaires et des bureaux de poste aux Comores, ainsi que sur la Boutique Pajkom.",
  },
] as const;

export default function QuiSommesNousPage() {
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        name: "Qui sommes-nous — Pajkom, Pages Jaunes des Comores",
        description:
          "Présentation officielle de Pajkom, l'annuaire professionnel et citoyen de référence aux Comores (numérique et bientôt en édition papier).",
        inLanguage: "fr-KM",
      },
      {
        "@type": "Organization",
        name: "Pajkom — Pages Jaunes des Comores",
        url: `${siteUrl}/qui-sommes-nous`,
        email: "contact@pajkom.km",
        telephone: "+269 773 00 00",
        areaServed: [
          "Ngazidja",
          "Ndzuwani",
          "Mwali",
          "Maore",
          "Diaspora comorienne",
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: ABOUT_FAQS.map((item) => ({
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
          <span className="font-semibold text-[#111111]">Qui sommes-nous</span>
        </nav>

        {/* Hero & Metrics Split */}
        <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="flex flex-col justify-between gap-5 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7 lg:col-span-8">
            <div className="flex flex-col gap-3">
              <span className="w-fit rounded-full bg-deep-charcoal px-4 py-1.5 text-xs font-semibold text-sun-gold">
                Pages Jaunes Officielles • Comores
              </span>
              <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] text-balance md:text-[42px]">
                Pajkom, l&apos;annuaire officiel qui relie toutes les Comores
              </h1>
              <p className="text-base leading-relaxed text-surface-variant-text text-pretty md:text-lg">
                Pajkom est la plateforme de référence des Pages Jaunes aux
                Comores. Conçue pour la réalité de l&apos;archipel, elle
                connecte les habitants de Ngazidja, Ndzuwani, Mwali, Maore et la
                diaspora aux artisans, commerces et services vérifiés.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/explorer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-deep-charcoal px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 md:text-base"
              >
                <MaterialIcon
                  name="search"
                  className="text-[20px] text-sun-gold"
                />
                <span>Explorer les pros</span>
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sun-gold-soft px-5 text-sm font-semibold text-charcoal-deep transition-colors hover:bg-sun-gold md:text-base"
              >
                <MaterialIcon name="mail" className="text-[20px]" />
                <span>Nous contacter</span>
              </Link>
              <Link
                href="/publier"
                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-surface-canvas px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-sun-gold-soft md:text-base"
              >
                <MaterialIcon name="add" className="text-[20px]" />
                <span>Publier gratuitement</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-4">
            {KPIS.map((kpi) => (
              <article
                key={kpi.label}
                className="flex flex-col justify-center gap-1 rounded-[24px] border border-outline-variant bg-white p-4 md:p-5"
              >
                <span className="text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#111111] tabular-nums md:text-[34px]">
                  {kpi.value}
                </span>
                <span className="text-xs font-medium text-surface-variant-text md:text-sm">
                  {kpi.label}
                </span>
              </article>
            ))}
          </div>
        </section>

        {/* 3 Pillars */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111] md:text-[28px]">
            Pourquoi Pajkom pour les Comores ?
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            {PILLARS.map((pillar) => (
              <article
                key={pillar.title}
                className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-5 md:p-6"
              >
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${pillar.iconClass}`}
                >
                  <MaterialIcon name={pillar.icon} className="text-[22px]" />
                </span>
                <h3 className="text-lg font-semibold text-[#111111] md:text-xl">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-surface-variant-text md:text-base">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Territorial Network + Paper Directory Aside */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="flex flex-col gap-4 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7 lg:col-span-7">
            <h2 className="text-xl font-semibold text-[#111111] md:text-2xl">
              Un réseau présent dans tout l&apos;archipel
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ARCHIPELAGO_NODES.map((node) => (
                <div
                  key={node.title}
                  className="rounded-[20px] border border-outline-variant bg-surface-canvas p-4"
                >
                  <p className="text-base font-semibold text-[#111111]">
                    {node.title}
                  </p>
                  <p className="mt-1 text-sm text-surface-variant-text">
                    {node.cities}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <aside
            aria-label="Information édition imprimée"
            className="flex flex-col justify-between gap-5 rounded-[28px] border border-outline-variant bg-sun-gold-soft p-5 md:p-7 lg:col-span-5"
          >
            <div className="flex flex-col gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-deep-charcoal text-sun-gold">
                <MaterialIcon name="menu_book" className="text-[22px]" />
              </span>
              <h2 className="text-xl font-semibold text-charcoal-deep md:text-2xl">
                Annuaire physique officiel
              </h2>
              <p className="text-sm leading-relaxed text-charcoal-deep/90 md:text-base">
                L&apos;annuaire physique arrive bientôt en vente auprès des
                librairies et de la poste aux Comores.
              </p>
            </div>
            <Link
              href="/boutique"
              className="inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-full bg-deep-charcoal px-5 text-sm font-semibold text-white transition-colors hover:text-sun-gold md:text-base"
            >
              <span>Découvrir la Boutique</span>
              <MaterialIcon name="arrow_forward" className="text-[20px]" />
            </Link>
          </aside>
        </section>

        {/* FAQ GEO */}
        <section
          aria-label="Questions fréquentes sur Pajkom"
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {ABOUT_FAQS.map((faq) => (
            <article
              key={faq.question}
              className="flex flex-col gap-2 rounded-[24px] border border-outline-variant bg-white p-5"
            >
              <h3 className="text-base font-semibold text-[#111111]">
                {faq.question}
              </h3>
              <p className="text-sm leading-relaxed text-surface-variant-text">
                {faq.answer}
              </p>
            </article>
          ))}
        </section>

        {/* Legal references */}
        <div className="flex flex-wrap items-center justify-center gap-4 border-t border-outline-variant pt-4 text-xs font-medium text-surface-variant-text">
          <Link href="/mentions-legales" className="hover:text-[#111111] hover:underline">
            Mentions légales
          </Link>
          <Link href="/cgu" className="hover:text-[#111111] hover:underline">
            Conditions générales d&apos;utilisation (CGU)
          </Link>
          <Link href="/confidentialite" className="hover:text-[#111111] hover:underline">
            Politique de confidentialité
          </Link>
        </div>
      </main>

      <SiteFooter activeLink="qui-sommes-nous" />
    </div>
  );
}
