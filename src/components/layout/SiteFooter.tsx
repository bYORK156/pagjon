import Link from "next/link";
import { CurrentYear } from "@/components/layout/CurrentYear";
import { SupportWhatsAppButton } from "@/components/listing/RevealContactActions";
import { PajkomLogo } from "@/components/ui/PajkomLogo";
import { getAdminWhatsApp } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type FooterActiveLink =
  | "qui-sommes-nous"
  | "contact"
  | "boutique"
  | "blog"
  | "faq"
  | "urgences"
  | "accessibilite"
  | "plan-du-site"
  | "none";

interface SiteFooterProps {
  activeLink?: FooterActiveLink;
}

const WHATSAPP_SVG_PATH =
  "M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.93-4.36-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.82 2.02.89 2.17.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.15.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    ariaLabel: "Facebook Pajkom",
    href: "https://facebook.com/pajkom.km",
    bgClass: "bg-deep-charcoal text-white hover:text-sun-gold",
    svgPath:
      "M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2V11H7.5v3h2.7v8h3.3z",
  },
  {
    name: "Instagram",
    ariaLabel: "Instagram Pajkom",
    href: "https://instagram.com/pajkom.km",
    bgClass: "bg-deep-charcoal text-white hover:text-sun-gold",
    svgPath:
      "M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm0 2A3.8 3.8 0 0 0 4 7.8v8.4A3.8 3.8 0 0 0 7.8 20h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8zm4.2 3.2A4.8 4.8 0 1 1 7.2 12 4.8 4.8 0 0 1 12 7.2zm0 2A2.8 2.8 0 1 0 14.8 12 2.8 2.8 0 0 0 12 9.2zm5.25-3.4a1.15 1.15 0 1 1-1.15 1.15 1.15 1.15 0 0 1 1.15-1.15z",
  },
  {
    name: "TikTok",
    ariaLabel: "TikTok Pajkom",
    href: "https://tiktok.com/@pajkom.km",
    bgClass: "bg-deep-charcoal text-white hover:text-sun-gold",
    svgPath:
      "M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z",
  },
  {
    name: "YouTube",
    ariaLabel: "YouTube Pajkom",
    href: "https://youtube.com/@pajkomkm",
    bgClass: "bg-deep-charcoal text-white hover:text-sun-gold",
    svgPath:
      "M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.44A2.75 2.75 0 0 0 2.42 7.2 28.6 28.6 0 0 0 2 12a28.6 28.6 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95C6.07 19.2 12 19.2 12 19.2s5.93 0 7.64-.44a2.75 2.75 0 0 0 1.94-1.95A28.6 28.6 0 0 0 22 12a28.6 28.6 0 0 0-.42-4.81zM10 15V9l5.2 3L10 15z",
  },
  {
    name: "LinkedIn",
    ariaLabel: "LinkedIn Pajkom",
    href: "https://linkedin.com/company/pajkom",
    bgClass: "bg-deep-charcoal text-white hover:text-sun-gold",
    svgPath:
      "M6.94 8.5H3.56V19.5h3.38V8.5zM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92zM20.44 13.02c0-3.09-1.65-4.77-4.08-4.77-1.88 0-2.72 1.03-3.19 1.76V8.5H9.8c.04.95 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.86-1.34 1.31 0 1.84 1 1.84 2.47v5.9h3.45v-6.48z",
  },
] as const;

export function SiteFooter({ activeLink = "none" }: SiteFooterProps) {
  const adminWhatsApp = getAdminWhatsApp() ?? "";
  const hasValidWhatsApp = Boolean(adminWhatsApp);

  const visibleSocials = hasValidWhatsApp
    ? [
        {
          name: "WhatsApp",
          ariaLabel: "WhatsApp Pajkom",
          href: `https://wa.me/${adminWhatsApp}?text=Bonjour%20Pajkom%20Comores`,
          bgClass: "bg-whatsapp text-white hover:opacity-90",
          svgPath: WHATSAPP_SVG_PATH,
        },
        ...SOCIAL_LINKS,
      ]
    : SOCIAL_LINKS;

  return (
    <footer className="mx-auto mt-6 flex w-full max-w-6xl flex-col gap-4 border-t border-outline-variant px-4 py-6 text-sm text-muted-gray md:px-6">
      <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
        <div className="flex flex-col items-center gap-1.5 text-center lg:items-start lg:text-left">
          <Link href="/" aria-label="Pajkom" className="inline-flex items-center">
            <PajkomLogo size="sm" />
          </Link>
          <p className="max-w-2xl text-sm leading-relaxed text-surface-variant-text">
            Pajkom est l&rsquo;annuaire pages jaunes des artisans et entreprises
            Comoriennes avec ses petites annonces.
            <br />
            Ce site est 100% &quot;made with love by a{" "}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/flag-comores.png"
              alt="Comores"
              width={18}
              height={18}
              decoding="async"
              style={{ display: "inline", verticalAlign: "-3px" }}
              className="h-[18px] w-[18px]"
            />
            &quot; et vous propose ses nombreux services en ligne.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center justify-center gap-2"
          aria-label="Réseaux sociaux Pajkom"
        >
          {visibleSocials.map((social) => (
            <a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.ariaLabel}
              title={social.name}
              className={cn(
                "inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-150 md:h-10 md:w-10",
                social.bgClass,
              )}
            >
              <svg
                className="h-5 w-5 fill-current md:h-4 md:w-4"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d={social.svgPath} />
              </svg>
            </a>
          ))}
        </div>
      </div>

      <nav
        aria-label="Liens de pied de page"
        className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:justify-between"
      >
        <div className="flex flex-wrap items-center justify-center gap-1 sm:justify-start">
          <Link
            href="/explorer"
            className="inline-flex min-h-12 items-center px-3 font-medium text-surface-variant-text hover:text-[#111111]"
          >
            Explorer
          </Link>
          <Link
            href="/qui-sommes-nous"
            aria-current={activeLink === "qui-sommes-nous" ? "page" : undefined}
            className={cn(
              "inline-flex min-h-12 items-center px-3 hover:text-[#111111]",
              activeLink === "qui-sommes-nous"
                ? "font-semibold text-[#111111]"
                : "font-medium text-surface-variant-text",
            )}
          >
            Qui sommes-nous
          </Link>
          <Link
            href="/contact"
            aria-current={activeLink === "contact" ? "page" : undefined}
            className={cn(
              "inline-flex min-h-12 items-center px-3 hover:text-[#111111]",
              activeLink === "contact"
                ? "font-semibold text-[#111111]"
                : "font-medium text-surface-variant-text",
            )}
          >
            Contact
          </Link>
          <Link
            href="/boutique"
            aria-current={activeLink === "boutique" ? "page" : undefined}
            className={cn(
              "inline-flex min-h-12 items-center px-3 hover:text-[#111111]",
              activeLink === "boutique"
                ? "font-semibold text-[#111111]"
                : "font-medium text-surface-variant-text",
            )}
          >
            Boutique
          </Link>
          <Link
            href="/blog"
            aria-current={activeLink === "blog" ? "page" : undefined}
            className={cn(
              "inline-flex min-h-12 items-center px-3 hover:text-[#111111]",
              activeLink === "blog"
                ? "font-semibold text-[#111111]"
                : "font-medium text-surface-variant-text",
            )}
          >
            Blog
          </Link>
          <Link
            href="/faq"
            aria-current={activeLink === "faq" ? "page" : undefined}
            className={cn(
              "inline-flex min-h-12 items-center px-3 hover:text-[#111111]",
              activeLink === "faq"
                ? "font-semibold text-[#111111]"
                : "font-medium text-surface-variant-text",
            )}
          >
            FAQ
          </Link>
          <Link
            href="/offline"
            aria-current={activeLink === "urgences" ? "page" : undefined}
            className={cn(
              "inline-flex min-h-12 items-center px-3 hover:text-[#111111]",
              activeLink === "urgences"
                ? "font-semibold text-[#111111]"
                : "font-medium text-surface-variant-text",
            )}
          >
            Urgences 17/18
          </Link>
        </div>

        {hasValidWhatsApp ? (
          <SupportWhatsAppButton
            context="footer"
            label="Aide WhatsApp"
            className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 font-semibold text-charcoal-deep hover:bg-sun-gold-soft"
          />
        ) : null}
      </nav>

      <nav
        aria-label="Informations légales et confidentialité"
        className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-outline-variant/80 pt-3 text-xs sm:justify-between"
      >
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <Link
            href="/mentions-legales"
            className="inline-flex min-h-12 items-center px-1.5 font-medium text-surface-variant-text underline-offset-4 hover:text-[#111111] hover:underline"
          >
            Mentions légales
          </Link>
          <Link
            href="/cgu"
            className="inline-flex min-h-12 items-center px-1.5 font-medium text-surface-variant-text underline-offset-4 hover:text-[#111111] hover:underline"
          >
            CGU
          </Link>
          <Link
            href="/confidentialite"
            className="inline-flex min-h-12 items-center px-1.5 font-medium text-surface-variant-text underline-offset-4 hover:text-[#111111] hover:underline"
          >
            Politique de confidentialité
          </Link>
          <Link
            href="/accessibilite"
            aria-current={activeLink === "accessibilite" ? "page" : undefined}
            title="Notre engagement pour rendre Pajkom accessible à toutes et tous"
            className={cn(
              "inline-flex min-h-12 items-center px-1.5 underline-offset-4 hover:text-[#111111] hover:underline",
              activeLink === "accessibilite"
                ? "font-semibold text-[#111111]"
                : "font-medium text-surface-variant-text",
            )}
          >
            Accessibilité : notre engagement
          </Link>
          <Link
            href="/plan-du-site"
            aria-current={activeLink === "plan-du-site" ? "page" : undefined}
            className={cn(
              "inline-flex min-h-12 items-center px-1.5 underline-offset-4 hover:text-[#111111] hover:underline",
              activeLink === "plan-du-site"
                ? "font-semibold text-[#111111]"
                : "font-medium text-surface-variant-text",
            )}
          >
            Plan du site
          </Link>
        </div>

        <a
          href="mailto:bonjour@pajkom.com"
          className="inline-flex min-h-12 items-center px-1.5 font-medium text-surface-variant-text underline-offset-4 hover:text-[#111111] hover:underline"
        >
          Contact : bonjour@pajkom.com
        </a>
      </nav>

      <p className="border-t border-outline-variant/60 pt-3 text-center text-xs text-surface-variant-text">
        ©Copyright <CurrentYear /> Pajkom, Les textes et images sont la
        propriété de &quot;Pajkom&quot;. Aucune reproduction n&apos;est
        autorisée.
      </p>
    </footer>
  );
}
