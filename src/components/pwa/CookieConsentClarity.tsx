"use client";

import { Cookie, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

const CLARITY_PROJECT_ID = "100qlzy6lbb";
const CLARITY_SCRIPT_ID = "pajkom-clarity-script";
const CONSENT_STORAGE_KEY = "pajkom_cookie_consent_v1";
const PILL_HIDDEN_STORAGE_KEY = "pajkom_cookie_pill_hidden_v1";
const CONSENT_CHANGE_EVENT = "pajkom-cookie-consent-change";

type ConsentChoice = "accepted" | "declined" | null;

type ClarityWindow = Window & {
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] };
};

function isExcludedPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/gerer") ||
    pathname.startsWith("/offline")
  );
}

function readStoredConsent(): ConsentChoice {
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "accepted" || val === "declined") return val;
    return null;
  } catch {
    return null;
  }
}

function writeStoredConsent(choice: "accepted" | "declined") {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Ignore storage errors (private browsing)
  }
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

function readPillHidden(): boolean {
  try {
    return window.localStorage.getItem(PILL_HIDDEN_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writePillHidden(hidden: boolean) {
  try {
    if (hidden) {
      window.localStorage.setItem(PILL_HIDDEN_STORAGE_KEY, "1");
    } else {
      window.localStorage.removeItem(PILL_HIDDEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (private browsing)
  }
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

function subscribeConsent(callback: () => void): () => void {
  const onChange = () => callback();
  window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function clearClarityCookies() {
  const names = ["_clck", "_clsk"];
  const host = window.location.hostname;
  const domains = [host, `.${host}`];
  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}; SameSite=Lax`;
    }
  }
}

function loadClarityScript() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const w = window as ClarityWindow;
  if (!w.clarity) {
    const queueFn = function (...args: unknown[]) {
      (queueFn.q = queueFn.q || []).push(args);
    } as NonNullable<ClarityWindow["clarity"]>;
    w.clarity = queueFn;
  }

  w.clarity("consent", true);

  if (document.getElementById(CLARITY_SCRIPT_ID)) return;

  const script = document.createElement("script");
  script.id = CLARITY_SCRIPT_ID;
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}?ref=bwt`;

  const firstScript = document.getElementsByTagName("script")[0];
  if (firstScript?.parentNode) {
    firstScript.parentNode.insertBefore(script, firstScript);
  } else {
    document.head.appendChild(script);
  }
}

export function CookieConsentClarity() {
  const pathname = usePathname();
  const excluded = isExcludedPath(pathname);

  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const consent = useSyncExternalStore<ConsentChoice>(
    subscribeConsent,
    readStoredConsent,
    () => null,
  );

  const pillHidden = useSyncExternalStore<boolean>(
    subscribeConsent,
    readPillHidden,
    () => false,
  );

  const [manuallyOpened, setManuallyOpened] = useState(false);

  useEffect(() => {
    if (!hydrated || excluded) return;

    const w = window as ClarityWindow;
    if (consent === "accepted") {
      loadClarityScript();
    } else if (consent === "declined") {
      w.clarity?.("consent", false);
      clearClarityCookies();
    }
  }, [consent, excluded, hydrated]);

  if (!hydrated || excluded) {
    return null;
  }

  const isExpanded = consent === null || manuallyOpened;

  const handleAccept = () => {
    writeStoredConsent("accepted");
    setManuallyOpened(false);
  };

  const handleDecline = () => {
    writeStoredConsent("declined");
    setManuallyOpened(false);
  };

  const handleHidePill = () => {
    writePillHidden(true);
    setManuallyOpened(false);
  };

  if (!isExpanded) {
    if (pillHidden) {
      return null;
    }

    return (
      <div className="fixed bottom-4 left-4 z-30">
        <div className="inline-flex items-center rounded-full border border-outline-variant bg-white/95 p-1 shadow-[var(--shadow-card)] backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setManuallyOpened(true)}
            aria-label="Gérer vos préférences cookies"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#111111] transition-colors hover:bg-sun-gold-soft"
          >
            <Cookie
              className="h-4 w-4 shrink-0 text-comoros-green"
              aria-hidden="true"
            />
            <span>Cookies</span>
          </button>
          <button
            type="button"
            onClick={handleHidePill}
            aria-label="Masquer le bouton Cookies"
            title="Masquer"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-surface-variant-text transition-colors hover:bg-surface-canvas hover:text-[#111111]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <aside
      aria-label="Préférences de cookies et confidentialité"
      className="fixed bottom-4 left-4 z-30 w-[calc(100vw-2rem)] max-w-[360px]"
    >
      <div className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-4 shadow-xl md:p-5">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sun-gold text-charcoal-deep"
            >
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-tight text-[#111111]">
                Cookies &amp; vie privée
              </p>
              <p className="text-xs font-medium text-comoros-green">
                Zéro usage commercial
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (consent === null) {
                writeStoredConsent("declined");
                writePillHidden(true);
              } else {
                setManuallyOpened(false);
              }
            }}
            aria-label="Fermer la bulle cookies"
            title="Fermer"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-canvas text-[#111111] transition-colors hover:bg-surface-variant"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-surface-variant-text">
          Pajkom utilise des cookies techniques et de mesure d&apos;ergonomie
          anonymisée uniquement pour améliorer la navigation et la rapidité du
          site.{" "}
          <strong className="font-semibold text-[#111111]">
            Aucune donnée confidentielle n&apos;est collectée ni utilisée à des
            fins commerciales ou publicitaires.
          </strong>{" "}
          <Link
            href="/confidentialite#cookies"
            className="font-semibold text-[#111111] underline hover:text-comoros-green"
          >
            En savoir plus
          </Link>
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDecline}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-outline-variant bg-surface-canvas px-4 text-xs font-semibold text-[#111111] transition-colors hover:bg-surface-variant"
          >
            Refuser
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-deep-charcoal px-4 text-xs font-semibold text-sun-gold transition-opacity hover:opacity-95"
          >
            Accepter
          </button>
        </div>
      </div>
    </aside>
  );
}
