"use client";

import { Cookie, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

const CLARITY_PROJECT_ID = "100qlzy6lbb";
const CLARITY_SCRIPT_ID = "pajkom-clarity-script";
const CONSENT_STORAGE_KEY = "pajkom_cookie_consent_v1";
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

  if (!isExpanded) {
    return (
      <div className="fixed bottom-4 left-4 z-30">
        <button
          type="button"
          onClick={() => setManuallyOpened(true)}
          aria-label="Gérer vos préférences cookies"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-outline-variant bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#111111] shadow-[var(--shadow-card)] backdrop-blur-sm transition-colors hover:bg-sun-gold-soft"
        >
          <Cookie className="h-4 w-4 shrink-0 text-comoros-green" aria-hidden="true" />
          <span>Cookies</span>
        </button>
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

          {consent !== null ? (
            <button
              type="button"
              onClick={() => setManuallyOpened(false)}
              aria-label="Fermer les préférences cookies"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-canvas text-sm font-semibold text-[#111111] transition-colors hover:bg-surface-variant"
            >
              ✕
            </button>
          ) : null}
        </div>

        <p className="text-xs leading-relaxed text-surface-variant-text">
          Pajkom utilise{" "}
          <strong className="font-semibold text-[#111111]">
            Microsoft Clarity
          </strong>{" "}
          (mesure d&apos;ergonomie anonymisée) uniquement pour améliorer la
          navigation et la rapidité du site.{" "}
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
