"use client";

import { useEffect, useState } from "react";
import { Download, PlusSquare, Share, Smartphone, X } from "lucide-react";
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

export function InstallPromptBanner() {
  const [mode, setMode] = useState<BannerMode>("hidden");
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (isStandaloneMode() || isRecentlyDismissed()) {
      return;
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setMode("android");
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setMode("hidden");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    if (isIosSafari()) {
      setMode("ios");
    }

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    try {
      window.localStorage.setItem(
        PWA_INSTALL_DISMISS_KEY,
        String(Date.now()),
      );
    } catch {
      // Ignore storage errors (private browsing)
    }
    setMode("hidden");
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setMode("hidden");
    }
    setDeferredPrompt(null);
  };

  if (mode === "hidden") {
    return null;
  }

  return (
    <aside
      aria-label="Installer Pajkom"
      className="fixed inset-x-0 bottom-0 z-40 p-3"
    >
      <div className="mx-auto max-w-2xl rounded-2xl border border-green-200 bg-white p-4 shadow-lg ring-1 ring-slate-900/5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-700 text-white">
            <Smartphone className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            {mode === "android" ? (
              <>
                <p className="text-base font-semibold leading-snug text-slate-900">
                  Installer Pajkom sur votre téléphone
                </p>
                <p className="mt-0.5 text-sm text-slate-600">
                  Rapide &amp; sans téléchargement lourd.
                </p>
              </>
            ) : (
              <>
                <p className="text-base font-semibold leading-snug text-slate-900">
                  Installer Pajkom sur iPhone
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-slate-700">
                  <span>Appuyez sur</span>
                  <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-900">
                    <Share className="h-4 w-4 text-blue-700" aria-hidden="true" />
                    Partager
                  </span>
                  <span>puis</span>
                  <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-900">
                    <PlusSquare
                      className="h-4 w-4 text-slate-800"
                      aria-hidden="true"
                    />
                    Sur l&apos;écran d&apos;accueil
                  </span>
                </p>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Plus tard"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2">
          {mode === "android" && (
            <button
              type="button"
              onClick={handleInstall}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-green-700 px-4 text-base font-semibold text-white transition-colors hover:bg-green-800 active:bg-green-900"
            >
              <Download className="h-5 w-5" aria-hidden="true" />
              <span>Installer</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            className={
              mode === "android"
                ? "flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50"
                : "flex min-h-12 w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50"
            }
          >
            Plus tard
          </button>
        </div>
      </div>
    </aside>
  );
}
