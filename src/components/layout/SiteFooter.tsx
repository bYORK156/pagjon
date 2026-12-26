import Link from "next/link";
import { SupportWhatsAppButton } from "@/components/listing/RevealContactActions";

export function SiteFooter() {
  const adminWhatsApp = (
    process.env.ADMIN_WHATSAPP ??
    process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ??
    ""
  ).trim();
  const hasValidWhatsApp =
    Boolean(adminWhatsApp) && !adminWhatsApp.includes("X");

  return (
    <footer className="mx-auto mt-6 flex w-full max-w-6xl flex-col gap-4 border-t border-outline-variant px-4 py-6 text-sm text-muted-gray md:px-6">
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-deep-charcoal text-xs font-bold text-electric-lime">
            P
          </span>
          <p>Pajkom — Annuaire, petites annonces &amp; entraide des Comores.</p>
        </div>

        <nav
          aria-label="Liens de pied de page"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          <Link
            href="/explorer"
            className="inline-flex min-h-11 items-center px-2.5 font-medium text-surface-variant-text hover:text-[#111111]"
          >
            Explorer
          </Link>
          <Link
            href="/offline"
            className="inline-flex min-h-11 items-center px-2.5 font-medium text-surface-variant-text hover:text-[#111111]"
          >
            Urgences
          </Link>
          {hasValidWhatsApp ? (
            <SupportWhatsAppButton
              context="footer"
              label="Aide WhatsApp"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 font-semibold text-charcoal-deep hover:bg-soft-lime"
            />
          ) : null}
        </nav>
      </div>

      <nav
        aria-label="Informations légales et confidentialité"
        className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-outline-variant/70 pt-3 text-xs sm:justify-between"
      >
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <Link
            href="/mentions-legales"
            className="inline-flex min-h-11 items-center px-1.5 font-medium text-surface-variant-text underline-offset-4 hover:text-[#111111] hover:underline"
          >
            Mentions légales
          </Link>
          <Link
            href="/cgu"
            className="inline-flex min-h-11 items-center px-1.5 font-medium text-surface-variant-text underline-offset-4 hover:text-[#111111] hover:underline"
          >
            CGU
          </Link>
          <Link
            href="/confidentialite"
            className="inline-flex min-h-11 items-center px-1.5 font-medium text-surface-variant-text underline-offset-4 hover:text-[#111111] hover:underline"
          >
            Politique de confidentialité
          </Link>
        </div>

        <a
          href="mailto:nassuf@pajkom.com"
          className="inline-flex min-h-11 items-center px-1.5 font-medium text-surface-variant-text underline-offset-4 hover:text-[#111111] hover:underline"
        >
          Contact : nassuf@pajkom.com
        </a>
      </nav>
    </footer>
  );
}
