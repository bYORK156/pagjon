import { cn } from "@/lib/utils";

interface PajkomLogoProps {
  className?: string;
  size?: "sm" | "md";
}

/**
 * Official Pajkom SVG wordmark logo (viewBox 792×224, ratio ≈ 3.536).
 */
export function PajkomLogo({ className, size = "md" }: PajkomLogoProps) {
  const height = size === "sm" ? 20 : 32;
  const width = Math.round(height * (792 / 224));
  const sizeClass = size === "sm" ? "h-5 w-auto" : "h-7 w-auto md:h-8";

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/logo-pajkom.svg"
      alt="Pajkom"
      width={width}
      height={height}
      decoding="async"
      className={cn(sizeClass, "select-none", className)}
    />
  );
}

interface PajkomAppIconProps {
  className?: string;
  size?: number;
  decorative?: boolean;
}

/**
 * Official Pajkom yellow monogram icon (favicon & PWA app icon).
 */
export function PajkomAppIcon({
  className,
  size = 48,
  decorative = true,
}: PajkomAppIconProps) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/icons/icon.svg"
      alt={decorative ? "" : "Pajkom"}
      aria-hidden={decorative ? "true" : undefined}
      width={size}
      height={size}
      decoding="async"
      className={cn("shrink-0 select-none", className)}
    />
  );
}
