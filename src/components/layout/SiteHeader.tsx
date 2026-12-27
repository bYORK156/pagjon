import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PajkomLogo } from "@/components/ui/PajkomLogo";
import { cn } from "@/lib/utils";

export type NavTab =
  | "explorer"
  | "pro"
  | "annonce"
  | "entraide"
  | "blog"
  | "none";

interface SiteHeaderProps {
  activeTab?: NavTab;
}

const NAV_ITEMS: ReadonlyArray<{
  key: Exclude<NavTab, "none">;
  label: string;
  href: string;
}> = [
  { key: "explorer", label: "Explorer", href: "/" },
  { key: "pro", label: "Pros", href: "/explorer" },
  { key: "annonce", label: "Annonces", href: "/explorer?type=annonce" },
  { key: "entraide", label: "Entraide", href: "/explorer?type=entraide" },
  { key: "blog", label: "Blog", href: "/blog" },
];

export function SiteHeader({ activeTab = "none" }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-outline-variant bg-surface-canvas">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 md:flex-nowrap md:gap-4 md:px-6 md:py-2.5">
        {/* Left Brand Lockup: Official SVG Wordmark Only */}
        <Link
          href="/"
          aria-label="Pajkom — Accueil"
          className="inline-flex h-9 shrink-0 items-center md:h-10"
        >
          <PajkomLogo size="md" />
        </Link>

        {/* Center Floating Deep Charcoal Pill Navigation (5 tabs) */}
        <nav
          aria-label="Navigation principale"
          className="order-3 w-full md:order-2 md:w-auto"
        >
          <div className="flex w-full items-center justify-between gap-0.5 rounded-full bg-deep-charcoal p-0.5 md:inline-flex md:w-auto md:justify-start md:gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = item.key === activeTab;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 flex-1 items-center justify-center rounded-full px-2 text-xs font-medium transition-colors duration-150 sm:px-3 md:h-9 md:flex-initial md:px-4 md:text-sm",
                    isActive
                      ? "bg-sun-gold font-semibold text-charcoal-deep"
                      : "text-white hover:text-sun-gold",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Right Actions: Round Voice Help Mic Button + Publier CTA */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 md:order-3 md:gap-2">
          <Link
            href="/contact#canal-vocal"
            aria-label="Envoyer un vocal WhatsApp à Pajkom"
            title="Besoin d'aide pour publier ? Envoyez un vocal WhatsApp à Pajkom"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-deep-charcoal text-sun-gold transition-transform duration-150 hover:scale-[1.04] active:scale-[0.98] md:h-10 md:w-10"
          >
            <MaterialIcon name="mic" className="text-[19px] md:text-[20px]" />
          </Link>

          <Link
            href="/publier"
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-full bg-sun-gold px-3.5 text-xs font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] md:h-10 md:gap-1.5 md:px-4 md:text-sm"
          >
            <MaterialIcon name="add" className="text-[17px] md:text-[18px]" />
            <span>Publier</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
