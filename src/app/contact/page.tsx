import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact/ContactForm";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getAdminWhatsApp } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact Pajkom — Pages Jaunes des Comores",
  description:
    "Contactez l'équipe Pajkom aux Comores par e-mail (bonjour@pajkom.com) ou via le formulaire : support fiches pros, partenariats librairies et poste, commandes boutique et réseaux sociaux.",
  alternates: { canonical: "/contact" },
};

const RELAYS = [
  { name: "Moroni (Quartier Oasis)", hours: "Lun–Sam • 8h–17h" },
  { name: "Mutsamudu (Centre)", hours: "Lun–Sam • 8h–16h" },
  { name: "Fomboni (Port)", hours: "Lun–Ven • 8h–16h" },
] as const;

const CONTACT_SOCIALS = [
  {
    name: "Facebook",
    badge: "f",
    isIcon: false,
    href: "https://facebook.com/pajkom.km",
    badgeClass: "bg-deep-charcoal text-sun-gold",
  },
  {
    name: "Instagram",
    badge: "IG",
    isIcon: false,
    href: "https://instagram.com/pajkom.km",
    badgeClass: "bg-deep-charcoal text-sun-gold",
  },
  {
    name: "TikTok",
    badge: "TT",
    isIcon: false,
    href: "https://tiktok.com/@pajkom.km",
    badgeClass: "bg-deep-charcoal text-sun-gold",
  },
  {
    name: "YouTube",
    badge: "YT",
    isIcon: false,
    href: "https://youtube.com/@pajkomkm",
    badgeClass: "bg-deep-charcoal text-sun-gold",
  },
  {
    name: "LinkedIn",
    badge: "in",
    isIcon: false,
    href: "https://linkedin.com/company/pajkom",
    badgeClass: "bg-deep-charcoal text-sun-gold",
  },
] as const;

export default function ContactPage() {
  const adminWhatsApp = getAdminWhatsApp();
  const displayWhatsApp = adminWhatsApp ? `+${adminWhatsApp}` : null;

  const socials = adminWhatsApp
    ? [
        {
          name: "WhatsApp",
          badge: "chat",
          isIcon: true,
          href: `https://wa.me/${adminWhatsApp}?text=Bonjour%20Pajkom%20Comores`,
          badgeClass: "bg-whatsapp text-white",
        },
        ...CONTACT_SOCIALS,
      ]
    : CONTACT_SOCIALS;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        name: "Contact — Pajkom, Pages Jaunes des Comores",
        description:
          "Page de contact officielle de Pajkom pour les professionnels, artisans, librairies et usagers aux Comores.",
        inLanguage: "fr-KM",
      },
      {
        "@type": "Organization",
        name: "Pajkom — Pages Jaunes des Comores",
        email: "bonjour@pajkom.com",
        ...(displayWhatsApp ? { telephone: displayWhatsApp } : {}),
        contactPoint: [
          {
            "@type": "ContactPoint",
            email: "bonjour@pajkom.com",
            ...(displayWhatsApp ? { telephone: displayWhatsApp } : {}),
            contactType: "customer service",
            areaServed: ["KM", "YT"],
            availableLanguage: ["French", "Comorian"],
          },
        ],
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
          <span className="font-semibold text-[#111111]">Contact</span>
        </nav>

        {/* Hero */}
        <section className="flex flex-col gap-3">
          <span className="w-fit rounded-full bg-deep-charcoal px-4 py-1.5 text-xs font-semibold text-sun-gold">
            Support &amp; Proximité • Comores
          </span>
          <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] text-balance md:text-[44px]">
            L&apos;équipe Pajkom est à votre écoute
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-surface-variant-text text-pretty md:text-lg">
            Une question sur votre fiche professionnelle, un partenariat
            librairie ou poste pour l&apos;annuaire papier, ou une commande sur
            la Boutique officielle ? Écrivez-nous directement via le formulaire
            ou par e-mail à bonjour@pajkom.com.
          </p>
        </section>

        {/* Main 2-column Layout */}
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left 7 cols: Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          {/* Right 5 cols: Email, Optional WhatsApp, Relays, Socials */}
          <div id="canal-vocal" className="flex flex-col gap-4 lg:col-span-5">
            {adminWhatsApp ? (
              <a
                href={`https://wa.me/${adminWhatsApp}?text=Bonjour%20Pajkom%2C%20je%20souhaite%20envoyer%20un%20vocal.`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-4 transition-colors hover:bg-sun-gold-soft md:p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-whatsapp text-white">
                    <MaterialIcon name="mic" className="text-[22px]" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-base font-semibold text-[#111111]">
                      Vocal WhatsApp
                    </span>
                    <span className="text-sm text-surface-variant-text tabular-nums">
                      {displayWhatsApp} • Réponse &lt; 2h
                    </span>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-deep-charcoal px-3 py-1 text-xs font-semibold text-sun-gold">
                  Prioritaire
                </span>
              </a>
            ) : null}

            <a
              href="mailto:bonjour@pajkom.com"
              className="flex items-center justify-between gap-3 rounded-[24px] border border-outline-variant bg-white p-4 transition-colors hover:bg-sun-gold-soft md:p-5"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sun-gold-soft text-charcoal-deep">
                  <MaterialIcon name="mail" className="text-[22px]" />
                </span>
                <div className="flex flex-col">
                  <span className="text-base font-semibold text-[#111111]">
                    Email officiel
                  </span>
                  <span className="text-sm text-surface-variant-text">
                    bonjour@pajkom.com
                  </span>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-surface-canvas px-3 py-1 text-xs font-semibold text-surface-variant-text">
                24h/24
              </span>
            </a>

            <article className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-4 md:p-5">
              <h2 className="text-base font-semibold text-[#111111]">
                Points relais &amp; horaires
              </h2>
              <div className="flex flex-col divide-y divide-outline-variant">
                {RELAYS.map((relay) => (
                  <div
                    key={relay.name}
                    className="flex items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <span className="font-medium text-[#111111]">
                      {relay.name}
                    </span>
                    <span className="text-surface-variant-text tabular-nums">
                      {relay.hours}
                    </span>
                  </div>
                ))}
              </div>
            </article>

            <article className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-4 md:p-5">
              <h2 className="text-base font-semibold text-[#111111]">
                Réseaux sociaux officiels
              </h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold text-[#111111] transition-colors hover:bg-sun-gold-soft"
                  >
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${social.badgeClass}`}
                    >
                      {social.isIcon ? (
                        <MaterialIcon name={social.badge} className="text-[14px]" />
                      ) : (
                        social.badge
                      )}
                    </span>
                    <span className="truncate">{social.name}</span>
                  </a>
                ))}
              </div>
            </article>
          </div>
        </section>
      </main>

      <SiteFooter activeLink="contact" />
    </div>
  );
}
