"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { trackBannerClickAction } from "@/lib/actions/banners";
import type { AdBannerRow } from "@/types/database";

interface SponsoredBannerProps {
  banner: AdBannerRow;
}

/**
 * Lightweight direct-sold ad banner (zero third-party scripts).
 * Fixed responsive dimensions prevent CLS; displays mandatory high-contrast "Publicité" label.
 */
export function SponsoredBanner({ banner }: SponsoredBannerProps) {
  function handleClick() {
    void trackBannerClickAction(banner.id);
  }

  const isExternal = /^https?:\/\//i.test(banner.target_url);

  return (
    <aside
      aria-label={`Publicité : ${banner.title}`}
      className="flex flex-col gap-1.5"
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center rounded-full bg-deep-charcoal px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-sun-gold uppercase">
          Publicité
        </span>
        <span className="truncate text-xs font-medium text-surface-variant-text">
          {banner.title}
        </span>
      </div>

      <a
        href={banner.target_url}
        onClick={handleClick}
        target={isExternal ? "_blank" : undefined}
        rel="sponsored noopener noreferrer"
        className="group relative block h-[108px] w-full overflow-hidden rounded-[24px] border border-outline-variant bg-white transition-opacity hover:opacity-95 sm:h-[128px] md:h-[144px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={banner.image_url}
          alt={`Publicité — ${banner.title}`}
          width={1200}
          height={240}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute right-2.5 bottom-2.5 inline-flex min-h-9 items-center gap-1 rounded-full bg-deep-charcoal/90 px-3.5 text-xs font-semibold text-white"
        >
          <span>Découvrir</span>
          <MaterialIcon name="open_in_new" className="text-[15px]" />
        </span>
      </a>
    </aside>
  );
}
