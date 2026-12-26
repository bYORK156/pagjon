import { cn } from "@/lib/utils";

interface MaterialIconProps {
  name: string;
  className?: string;
  filled?: boolean;
  label?: string;
}

export function MaterialIcon({
  name,
  className,
  filled = false,
  label,
}: MaterialIconProps) {
  return (
    <span
      className={cn(
        "material-symbols-outlined shrink-0",
        filled && "material-symbols-filled",
        className,
      )}
      aria-hidden={label ? undefined : "true"}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {name}
    </span>
  );
}
