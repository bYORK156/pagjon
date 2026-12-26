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
    <footer className="mx-auto mt-6 flex w-full max-w-6xl flex-col items-center justify-between gap-3 border-t border-outline-variant px-4 py-6 text-sm text-muted-gray sm:flex-row md:px-6">
      <div className="flex items-center gap-2 text-center sm:text-left">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-deep-charcoal text-xs font-bold text-electric-lime">
          P
        </span>
        <p>Pajkom — Annuaire, petites annonces &amp; entraide des Comores.</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/explorer"
          className="inline-flex min-h-10 items-center px-2 font-medium text-surface-variant-text hover:text-[#111111]"
        >
          Explorer
        </Link>
        <Link
          href="/offline"
          className="inline-flex min-h-10 items-center px-2 font-medium text-surface-variant-text hover:text-[#111111]"
        >
          Urgences
        </Link>
        {hasValidWhatsApp ? (
          <SupportWhatsAppButton
            context="footer"
            label="Aide WhatsApp"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-3.5 font-semibold text-charcoal-deep hover:bg-soft-lime"
          />
        ) : null}
      </div>
    </footer>
  );
}
