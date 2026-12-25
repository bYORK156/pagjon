"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const syncStatus = () => {
      setIsOffline(!navigator.onLine);
    };

    syncStatus();
    window.addEventListener("online", syncStatus);
    window.addEventListener("offline", syncStatus);

    return () => {
      window.removeEventListener("online", syncStatus);
      window.removeEventListener("offline", syncStatus);
    };
  }, []);

  if (!isOffline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-50 px-3 pt-2"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full bg-warning px-4 py-2 text-charcoal-deep shadow-sm">
        <div className="flex min-w-0 items-center gap-2">
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="truncate text-sm font-semibold">
            Mode hors-ligne — certaines fiches récentes restent consultables
          </p>
        </div>

        <span className="hidden shrink-0 rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-charcoal-deep sm:inline-flex">
          Reconnexion auto
        </span>
      </div>
    </div>
  );
}
