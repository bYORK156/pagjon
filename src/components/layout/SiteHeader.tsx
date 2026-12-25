import Link from "next/link";
import { Plus } from "lucide-react";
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
      <Link href="/" className="inline-flex shrink-0 items-center gap-2">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-electric-lime text-xl font-bold tracking-tight text-charcoal-deep">
          P
        </span>
        <span className="text-xl font-semibold tracking-[-0.02em] text-[#111111]">
          Pajkom
        </span>
      </Link>

      {/* Floating Deep Charcoal Pill Navigation (Stitch signature) */}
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
                    ? "bg-electric-lime font-semibold text-charcoal-deep"
                    : "text-white hover:text-electric-lime",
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
        className="order-2 inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-electric-lime px-4 text-base font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] md:order-3 md:px-5"
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
        <span>Publier</span>
      </Link>
    </header>
  );
}
