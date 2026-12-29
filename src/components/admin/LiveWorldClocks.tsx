"use client";

import { useSyncExternalStore } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

function subscribeClock(onStoreChange: () => void) {
  const id = window.setInterval(onStoreChange, 1000);
  return () => window.clearInterval(id);
}

function getClientSecond(): number {
  return Math.floor(Date.now() / 1000);
}

function getServerSecond(): null {
  return null;
}

export function LiveWorldClocks() {
  const epochSec = useSyncExternalStore(
    subscribeClock,
    getClientSecond,
    getServerSecond,
  );

  if (epochSec === null) {
    return (
      <div className="inline-flex h-10 items-center gap-2 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-medium text-surface-variant-text">
        <MaterialIcon name="schedule" className="text-[16px]" />
        <span>Horloge...</span>
      </div>
    );
  }

  const now = new Date(epochSec * 1000);
  const comorosTime = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Indian/Comoro",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(now);

  const comorosDate = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Indian/Comoro",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);

  const parisTime = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      aria-label="Heures locales Comores et Diaspora"
    >
      <div className="inline-flex h-10 items-center gap-2 rounded-full border border-[#111111]/20 bg-white px-3.5 text-xs font-semibold text-[#111111] tabular-nums">
        <span className="h-2 w-2 rounded-full bg-comoros-green" />
        <span className="text-surface-variant-text">Moroni (EAT)</span>
        <span className="font-mono text-sm font-bold text-[#111111]">
          {comorosTime}
        </span>
        <span className="hidden text-[11px] font-medium text-muted-gray xl:inline">
          · {comorosDate}
        </span>
      </div>

      <div className="hidden h-10 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-3 text-xs font-medium text-surface-variant-text tabular-nums sm:inline-flex">
        <MaterialIcon name="public" className="text-[15px]" />
        <span>Paris</span>
        <span className="font-mono font-semibold text-[#111111]">
          {parisTime}
        </span>
      </div>
    </div>
  );
}
