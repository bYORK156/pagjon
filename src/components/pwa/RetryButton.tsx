"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";

export function RetryButton() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <button
      type="button"
      onClick={handleRetry}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sun-gold px-8 text-base font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
    >
      <MaterialIcon name="refresh" className="text-[20px]" />
      <span>Réessayer</span>
    </button>
  );
}
