"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PajkomAppIcon } from "@/components/ui/PajkomLogo";
import {
  PWA_INSTALL_DISMISS_DAYS,
  PWA_INSTALL_DISMISS_KEY,
} from "@/lib/constants";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

type BannerMode = "hidden" | "android" | "ios";

function isStandaloneMode(): boolean {
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function isIosSafari(): boolean {
  const userAgent = window.navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/i.test(userAgent);
  const isWebKit = /WebKit/i.test(userAgent);
  const isOtherIosBrowser = /CriOS|FxiOS|OPiOS|EdgiOS/i.test(userAgent);
  return isIos && isWebKit && !isOtherIosBrowser;
}

function isRecentlyDismissed(): boolean {
  try {
    const rawValue = window.localStorage.getItem(PWA_INSTALL_DISMISS_KEY);
    if (!rawValue) return false;
    const dismissedAt = Number(rawValue);
    if (Number.isNaN(dismissedAt)) return false;
    const msInDay = 24 * 60 * 60 * 1000;
    return Date.now() - dismissedAt < PWA_INSTALL_DISMISS_DAYS * msInDay;
  } catch {
    return false;
  }
}

const subscribeNoop = () => () => {};

function getInitialIosEligible(): boolean {
  return isIosSafari() && !isStandaloneMode() && !isRecentlyDismissed();
}

export function InstallPromptBanner() {
  const isIosEligible = useSyncExternalStore(
    subscribeNoop,
    getInitialIosEligible,
    () => false,
  );
  const [dismissed, setDismissed] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (isStandaloneMode() || isRecentlyDismissed()) {
      return;
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setDismissed(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const mode: BannerMode = dismissed
    ? "hidden"
    : deferredPrompt
      ? "android"
      : isIosEligible
        ? "ios"
        : "hidden";

  const handleDismiss = () => {
    try {
      window.localStorage.setItem(
        PWA_INSTALL_DISMISS_KEY,
        String(Date.now()),
      );
    } catch {
      // Ignore storage errors (private browsing)
    }
    setDismissed(true);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDismissed(true);
    }
    setDeferredPrompt(null);
  };

  if (mode === "hidden") {
    return null;
  }

  return (
    <aside
      aria-label="Installer Pajkom"
      className="fixed inset-x-0 bottom-0 z-40 p-3 md:p-4"
    >
      {mode === "android" ? (
        /* Deep Charcoal + Comoros Sun Gold Banner (Stitch Android & Desktop) */
        <div className="mx-auto flex max-w-xl flex-col gap-4 rounded-[28px] bg-deep-charcoal p-4 text-white shadow-xl md:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <PajkomAppIcon size={48} className="h-12 w-12 rounded-xl" />
              <div className="min-w-0">
                <p className="text-base font-semibold leading-snug text-white">
                  Installer Pajkom sur votre téléphone
                </p>
                <p className="text-sm text-dark-surface-variant-text">
                  Rapide, léger (&lt; 2 Mo) &amp; urgences 17/18 hors-ligne.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Plus tard"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-charcoal-surface text-dark-surface-variant-text transition-colors hover:text-white"
            >
              <MaterialIcon name="close" className="text-[20px]" />
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-sun-gold px-5 text-base font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98]"
            >
              <MaterialIcon name="download" className="text-[20px]" />
              <span>Installer</span>
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-charcoal-surface px-5 text-sm font-medium text-white transition-colors hover:bg-[#3a3a3a]"
            >
              Plus tard
            </button>
          </div>
        </div>
      ) : (
        /* Pure White + Flag Blue / Sunlit Variant (Stitch Safari iOS & macOS) */
        <div className="mx-auto flex max-w-xl flex-col gap-3.5 rounded-[28px] border border-outline-variant bg-white p-4 shadow-xl md:p-6">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-flag-blue text-flag-blue-ink">
              <MaterialIcon name="ios_share" className="text-[22px]" />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold leading-snug text-[#111111]">
                Ajouter Pajkom à l&apos;écran d&apos;accueil
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-surface-variant-text">
                <span>Appuyez sur</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-canvas px-2.5 py-0.5 font-medium text-[#111111]">
                  <MaterialIcon name="ios_share" className="text-[15px]" />
                  Partager
                </span>
                <span>puis</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-canvas px-2.5 py-0.5 font-medium text-[#111111]">
                  <MaterialIcon name="add_box" className="text-[15px]" />
                  Sur l&apos;écran d&apos;accueil
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Plus tard"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface-canvas text-charcoal-deep transition-colors hover:bg-surface-variant"
            >
              <MaterialIcon name="close" className="text-[20px]" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-sun-gold-soft p-2.5">
              <p className="text-sm font-semibold text-charcoal-deep tabular-nums">
                &lt; 2 Mo
              </p>
              <p className="text-xs font-medium text-charcoal-deep/80">
                Ultra léger
              </p>
            </div>
            <div className="rounded-2xl bg-surface-canvas p-2.5">
              <p className="text-sm font-semibold text-[#111111]">Hors-ligne</p>
              <p className="text-xs font-medium text-surface-variant-text tabular-nums">
                Urgences 17/18
              </p>
            </div>
            <div className="rounded-2xl bg-surface-canvas p-2.5">
              <p className="text-sm font-semibold text-[#111111]">Instantané</p>
              <p className="text-xs font-medium text-surface-variant-text">
                Sans store
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-deep-charcoal text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Plus tard
          </button>
        </div>
      )}
    </aside>
  );
}
