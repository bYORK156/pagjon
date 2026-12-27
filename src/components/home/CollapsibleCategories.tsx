"use client";

import { useState } from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { cn } from "@/lib/utils";

const HOME_CATEGORIES = [
  {
    label: "Artisans",
    icon: "handyman",
    href: "/explorer?category=artisans-batiment",
    iconBg: "bg-deep-charcoal text-sun-gold",
  },
  {
    label: "Santé & Bien-être",
    icon: "medical_services",
    href: "/explorer?category=sante-pharmacies",
    iconBg: "bg-deep-charcoal text-white",
  },
  {
    label: "Transport",
    icon: "local_taxi",
    href: "/explorer?category=transports-taxi",
    iconBg: "bg-sun-gold text-charcoal-deep",
  },
  {
    label: "Commerces",
    icon: "shopping_bag",
    href: "/explorer?category=commerces-boutiques",
    iconBg: "bg-deep-charcoal text-white",
  },
  {
    label: "Resto",
    icon: "restaurant",
    href: "/explorer?category=restauration-hotels",
    iconBg: "bg-deep-charcoal text-white",
  },
  {
    label: "Immo",
    icon: "home",
    href: "/explorer?category=immobilier",
    iconBg: "bg-deep-charcoal text-white",
  },
  {
    label: "Emploi",
    icon: "work",
    href: "/explorer?category=emploi",
    iconBg: "bg-deep-charcoal text-white",
  },
  {
    label: "Entraide",
    icon: "volunteer_activism",
    href: "/explorer?category=entraide-coups-de-main",
    iconBg: "bg-sun-gold text-charcoal-deep",
  },
  {
    label: "Mariage",
    icon: "favorite",
    href: "/explorer?category=mariage",
    iconBg: "bg-sun-gold text-charcoal-deep",
  },
  {
    label: "Construction",
    icon: "construction",
    href: "/explorer?category=construction",
    iconBg: "bg-deep-charcoal text-sun-gold",
  },
] as const;

export function CollapsibleCategories() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section aria-label="Catégories de l'annuaire" className="flex flex-col gap-3">
      <button
        type="button"
        id="categories-toggle"
        aria-expanded={isOpen}
        aria-controls="categories-grid"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-[20px] border border-outline-variant bg-white px-4 py-3 text-left transition-colors duration-150 hover:bg-sun-gold-soft md:px-6"
      >
        <span className="flex items-center gap-2.5">
          <MaterialIcon
            name="grid_view"
            className="text-[22px] text-surface-variant-text"
          />
          <span className="text-lg font-semibold text-[#111111]">
            Catégories
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-surface-variant-text">
          <span>{isOpen ? "Masquer" : "Afficher"}</span>
          <MaterialIcon
            name={isOpen ? "keyboard_arrow_up" : "keyboard_arrow_down"}
            className="text-[22px]"
          />
        </span>
      </button>

      {isOpen ? (
        <div
          id="categories-grid"
          className="grid grid-cols-2 items-stretch gap-2.5 sm:grid-cols-5 md:gap-3"
        >
          {HOME_CATEGORIES.map((category) => (
            <Link
              key={category.label}
              href={category.href}
              className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-[18px] border border-outline-variant bg-white p-3 text-center transition-colors duration-150 hover:bg-sun-gold-soft md:p-4"
            >
              <span
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-full",
                  category.iconBg,
                )}
              >
                <MaterialIcon name={category.icon} className="text-[20px]" />
              </span>
              <span className="text-xs font-semibold text-[#111111] md:text-sm">
                {category.label}
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
