import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PajkomLogo } from "@/components/ui/PajkomLogo";
import { cn } from "@/lib/utils";

export type NavTab = "explorer" | "pro" | "annonce" | "entraide";

interface SiteHeaderProps {
  activeTab?: NavTab;
}

const NAV_ITEMS: ReadonlyArray<{
  key: NavTab;
  label: string;
  href: string;
}> = [
  { key: "explorer", label: "Explorer", href: "/explorer" },
  { key: "pro", label: "Pros", href: "/explorer?type=pro" },
  { key: "annonce", label: "Annonces", href: "/explorer?type=annonce" },
  { key: "entraide", label: "Entraide", href: "/explorer?type=entraide" },
];

export function SiteHeader({ activeTab = "explorer" }: SiteHeaderProps) {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-2 md:gap-4 md:px-6 md:pt-6 md:pb-4">
      <Link
        href="/"
        aria-label="Pajkom — Retour à l'accueil"
        className="inline-flex min-h-12 shrink-0 items-center"
      >
        <PajkomLogo />
      </Link>

      {/* Floating Deep Charcoal Pill Navigation (Néo-Pajkom Comores) */}
      <nav
        aria-label="Navigation principale"
        className="order-3 w-full overflow-x-auto md:order-2 md:w-auto"
      >
        <div className="inline-flex min-w-max items-center gap-1 rounded-full bg-deep-charcoal p-1">
          {NAV_ITEMS.map((item) => {
            const isActive = item.key === activeTab;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-12 items-center justify-center rounded-full px-4 text-sm font-medium transition-colors duration-150 md:px-5",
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

      {/* + Publier CTA */}
      <Link
        href="/publier"
        className="order-2 inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-sun-gold px-4 text-base font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] md:order-3 md:px-5"
      >
        <MaterialIcon name="add" className="text-[20px]" />
        <span>Publier</span>
      </Link>
    </header>
  );
}
