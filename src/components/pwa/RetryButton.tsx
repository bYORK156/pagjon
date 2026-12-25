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
      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 text-base font-semibold text-white transition-colors hover:bg-green-800 active:bg-green-900"
    >
      <RefreshCw className="h-5 w-5" aria-hidden="true" />
      <span>Réessayer</span>
    </button>
  );
}
