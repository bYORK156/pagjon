import { PlusIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { cn } from "@/lib/utils";

export type PartnerLogo = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

export type PartnerItem = {
  label: string;
  icon: string;
  /** Optionnel : remplacer l'icône + libellé par un visuel partenaire (SVG/PNG) */
  logo?: PartnerLogo;
};

export const LOCAL_PARTNERS: readonly [
  PartnerItem,
  PartnerItem,
  PartnerItem,
  PartnerItem,
  PartnerItem,
  PartnerItem,
  PartnerItem,
  PartnerItem,
] = [
  { icon: "local_post_office", label: "Comores Poste" },
  { icon: "menu_book", label: "Librairies des Îles" },
  { icon: "cell_tower", label: "Réseau Comores" },
  { icon: "apartment", label: "Chambre Artisans" },
  { icon: "directions_boat", label: "Fret Inter-Îles" },
  { icon: "solar_power", label: "Solaire Mohéli" },
  { icon: "handshake", label: "Relais Diaspora" },
  { icon: "radio", label: "Radio Shikomori" },
] as const;

type PartnersLogoCloudProps = ComponentProps<"div"> & {
  partners?: readonly [
    PartnerItem,
    PartnerItem,
    PartnerItem,
    PartnerItem,
    PartnerItem,
    PartnerItem,
    PartnerItem,
    PartnerItem,
  ];
};

export function PartnersLogoCloud({
  className,
  partners = LOCAL_PARTNERS,
  ...props
}: PartnersLogoCloudProps) {
  const [p0, p1, p2, p3, p4, p5, p6, p7] = partners;

  return (
    <div
      className={cn(
        "relative grid grid-cols-2 border-x border-white/15 md:grid-cols-4",
        className,
      )}
      {...props}
    >
      {/* Filet horizontal supérieur étendu sur toute la largeur du bloc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-px left-1/2 w-[200%] -translate-x-1/2 border-t border-white/15"
      />

      {/* Cellule 1 — Comores Poste */}
      <PartnerCard
        className="relative border-r border-b border-white/15 bg-charcoal-surface"
        partner={p0}
      >
        <PlusIcon
          aria-hidden="true"
          className="pointer-events-none absolute -right-[12.5px] -bottom-[12.5px] z-10 size-6 text-white/45"
          strokeWidth={1}
        />
      </PartnerCard>

      {/* Cellule 2 — Librairies des Îles */}
      <PartnerCard
        className="border-b border-white/15 bg-deep-charcoal md:border-r"
        partner={p1}
      />

      {/* Cellule 3 — Réseau Comores */}
      <PartnerCard
        className="relative border-r border-b border-white/15 bg-deep-charcoal md:bg-charcoal-surface"
        partner={p2}
      >
        <PlusIcon
          aria-hidden="true"
          className="pointer-events-none absolute -right-[12.5px] -bottom-[12.5px] z-10 size-6 text-white/45"
          strokeWidth={1}
        />
        <PlusIcon
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[12.5px] -left-[12.5px] z-10 hidden size-6 text-white/45 md:block"
          strokeWidth={1}
        />
      </PartnerCard>

      {/* Cellule 4 — Chambre Artisans */}
      <PartnerCard
        className="relative border-b border-white/15 bg-charcoal-surface md:bg-deep-charcoal"
        partner={p3}
      />

      {/* Cellule 5 — Fret Inter-Îles */}
      <PartnerCard
        className="relative border-r border-b border-white/15 bg-charcoal-surface md:border-b-0 md:bg-deep-charcoal"
        partner={p4}
      >
        <PlusIcon
          aria-hidden="true"
          className="pointer-events-none absolute -right-[12.5px] -bottom-[12.5px] z-10 size-6 text-white/45 md:hidden"
          strokeWidth={1}
        />
      </PartnerCard>

      {/* Cellule 6 — Solaire Mohéli */}
      <PartnerCard
        className="border-b border-white/15 bg-deep-charcoal md:border-r md:border-b-0 md:bg-charcoal-surface"
        partner={p5}
      />

      {/* Cellule 7 — Relais Diaspora */}
      <PartnerCard
        className="border-r border-white/15 bg-deep-charcoal"
        partner={p6}
      />

      {/* Cellule 8 — Radio Shikomori */}
      <PartnerCard className="bg-charcoal-surface" partner={p7} />

      {/* Filet horizontal inférieur étendu sur toute la largeur du bloc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-1/2 w-[200%] -translate-x-1/2 border-b border-white/15"
      />
    </div>
  );
}

type PartnerCardProps = ComponentProps<"div"> & {
  partner: PartnerItem;
  children?: ReactNode;
};

function PartnerCard({
  partner,
  className,
  children,
  ...props
}: PartnerCardProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-1.5 px-2 py-6 text-center sm:gap-2 sm:px-4 md:p-8",
        className,
      )}
      {...props}
    >
      {partner.logo ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          alt={partner.logo.alt}
          className="pointer-events-none h-5 w-auto select-none object-contain md:h-6"
          height={partner.logo.height}
          src={partner.logo.src}
          width={partner.logo.width}
        />
      ) : (
        <>
          <MaterialIcon
            name={partner.icon}
            className="shrink-0 text-[18px] text-sun-gold md:text-[22px]"
          />
          <span className="text-[13px] font-semibold text-white sm:text-sm lg:text-base">
            {partner.label}
          </span>
        </>
      )}
      {children}
    </div>
  );
}
