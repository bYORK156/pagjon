import { PlusIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type PartnerLogo = {
  src: string;
  alt: string;
  title: string;
  width: number;
  height: number;
  imgClassName?: string;
};

export const LOCAL_PARTNERS: readonly [
  PartnerLogo,
  PartnerLogo,
  PartnerLogo,
  PartnerLogo,
  PartnerLogo,
  PartnerLogo,
  PartnerLogo,
  PartnerLogo,
] = [
  {
    src: "/images/partners/bcc-comores.webp",
    alt: "Banque Centrale des Comores (BCC)",
    title: "Banque Centrale des Comores",
    width: 128,
    height: 128,
    imgClassName: "h-14 md:h-16",
  },
  {
    src: "/images/partners/anpi-comores.webp",
    alt: "ANPI — Agence Nationale pour la Promotion des Investissements",
    title: "ANPI Comores",
    width: 360,
    height: 108,
    imgClassName: "h-8 max-w-[132px] sm:h-9 sm:max-w-[165px] md:h-10 md:max-w-[185px]",
  },
  {
    src: "/images/partners/dahari.webp",
    alt: "Dahari Comores",
    title: "Dahari",
    width: 144,
    height: 144,
    imgClassName: "h-16 md:h-[72px]",
  },
  {
    src: "/images/partners/uccia-comores.webp",
    alt: "UCCIA — Union des Chambres de Commerce, d'Industrie et d'Artisanat des Comores",
    title: "UCCIA Comores",
    width: 360,
    height: 156,
    imgClassName: "h-11 max-w-[138px] sm:h-12 sm:max-w-[175px] md:h-14 md:max-w-[195px]",
  },
  {
    src: "/images/partners/kuuza-comores.webp",
    alt: "KUUZA Comores",
    title: "KUUZA Comores",
    width: 340,
    height: 125,
    imgClassName: "h-9 max-w-[134px] mix-blend-multiply sm:h-10 sm:max-w-[165px] md:h-11 md:max-w-[180px]",
  },
  {
    src: "/images/partners/kartapay.webp",
    alt: "kartaPay",
    title: "kartaPay",
    width: 160,
    height: 160,
    imgClassName: "h-16 mix-blend-multiply md:h-20",
  },
  {
    src: "/images/partners/ankiba.webp",
    alt: "ANKIBA",
    title: "ANKIBA",
    width: 320,
    height: 92,
    imgClassName: "h-7 max-w-[128px] sm:h-8 sm:max-w-[155px] md:h-9 md:max-w-[170px]",
  },
  {
    src: "/images/partners/comores-ecommerce.webp",
    alt: "Comores E-Commerce",
    title: "Comores E-Commerce",
    width: 128,
    height: 128,
    imgClassName: "h-14 md:h-16",
  },
] as const;

type PartnersLogoCloudProps = ComponentProps<"div"> & {
  partners?: readonly [
    PartnerLogo,
    PartnerLogo,
    PartnerLogo,
    PartnerLogo,
    PartnerLogo,
    PartnerLogo,
    PartnerLogo,
    PartnerLogo,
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
        "relative grid grid-cols-2 border-x border-outline-variant md:grid-cols-4",
        className,
      )}
      {...props}
    >
      {/* Filet horizontal supérieur étendu sur toute la largeur du bloc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-px left-1/2 w-[200%] -translate-x-1/2 border-t border-outline-variant"
      />

      {/* Cellule 1 — Banque Centrale des Comores */}
      <LogoCard
        className="relative border-r border-b border-outline-variant bg-[#F3FAF2]"
        logo={p0}
      >
        <PlusIcon
          aria-hidden="true"
          className="pointer-events-none absolute -right-[12.5px] -bottom-[12.5px] z-10 size-6 text-muted-gray/60"
          strokeWidth={1}
        />
      </LogoCard>

      {/* Cellule 2 — ANPI Comores */}
      <LogoCard
        className="border-b border-outline-variant bg-white md:border-r"
        logo={p1}
      />

      {/* Cellule 3 — Dahari */}
      <LogoCard
        className="relative border-r border-b border-outline-variant bg-white md:bg-[#F3FAF2]"
        logo={p2}
      >
        <PlusIcon
          aria-hidden="true"
          className="pointer-events-none absolute -right-[12.5px] -bottom-[12.5px] z-10 size-6 text-muted-gray/60"
          strokeWidth={1}
        />
        <PlusIcon
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[12.5px] -left-[12.5px] z-10 hidden size-6 text-muted-gray/60 md:block"
          strokeWidth={1}
        />
      </LogoCard>

      {/* Cellule 4 — UCCIA Comores */}
      <LogoCard
        className="relative border-b border-outline-variant bg-[#F3FAF2] md:bg-white"
        logo={p3}
      />

      {/* Cellule 5 — KUUZA Comores */}
      <LogoCard
        className="relative border-r border-b border-outline-variant bg-[#F3FAF2] md:border-b-0 md:bg-white"
        logo={p4}
      >
        <PlusIcon
          aria-hidden="true"
          className="pointer-events-none absolute -right-[12.5px] -bottom-[12.5px] z-10 size-6 text-muted-gray/60 md:hidden"
          strokeWidth={1}
        />
      </LogoCard>

      {/* Cellule 6 — kartaPay */}
      <LogoCard
        className="border-b border-outline-variant bg-white md:border-r md:border-b-0 md:bg-[#F3FAF2]"
        logo={p5}
      />

      {/* Cellule 7 — ANKIBA */}
      <LogoCard
        className="border-r border-outline-variant bg-white"
        logo={p6}
      />

      {/* Cellule 8 — Comores E-Commerce */}
      <LogoCard className="bg-[#F3FAF2]" logo={p7} />

      {/* Filet horizontal inférieur étendu sur toute la largeur du bloc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-1/2 w-[200%] -translate-x-1/2 border-b border-outline-variant"
      />
    </div>
  );
}

type LogoCardProps = ComponentProps<"div"> & {
  logo: PartnerLogo;
  children?: ReactNode;
};

function LogoCard({ logo, className, children, ...props }: LogoCardProps) {
  return (
    <div
      className={cn(
        "flex min-h-[104px] items-center justify-center px-3 py-5 sm:px-4 md:min-h-[120px] md:p-6",
        className,
      )}
      {...props}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={logo.alt}
        title={logo.title}
        src={logo.src}
        width={logo.width}
        height={logo.height}
        loading="lazy"
        decoding="async"
        className={cn(
          "pointer-events-none w-auto select-none object-contain",
          logo.imgClassName ?? "h-12 md:h-14",
        )}
      />
      {children}
    </div>
  );
}
