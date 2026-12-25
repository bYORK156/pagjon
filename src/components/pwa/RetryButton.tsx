"use client";

import { RefreshCw } from "lucide-react";

export function RetryButton() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <button
      type="button"
      onClick={handleRetry}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-electric-lime px-8 text-base font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
    >
      <RefreshCw className="h-5 w-5" aria-hidden="true" />
      <span>Réessayer</span>
    </button>
  );
}
