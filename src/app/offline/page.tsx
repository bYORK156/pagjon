import type { Metadata } from "next";
import Link from "next/link";
import { Home, Phone, ShieldAlert, WifiOff } from "lucide-react";
import { RetryButton } from "@/components/pwa/RetryButton";
import { COMOROS_EMERGENCY_CONTACTS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Hors-ligne",
  description: "Pas de connexion internet. Numéros d'urgence aux Comores.",
};

export default function OfflinePage() {
  return (
    <div className="hero-wash flex min-h-screen flex-col bg-ice-blue">
      {/* Stitch Header */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-4 pb-2 md:px-6 md:pt-6 md:pb-4">
        <Link href="/" className="inline-flex shrink-0 items-center gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-electric-lime text-xl font-bold tracking-tight text-charcoal-deep">
            P
          </span>
          <span className="text-xl font-semibold tracking-[-0.02em] text-[#111111]">
            Pajkom
          </span>
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-warning px-3.5 py-1.5 text-xs font-semibold text-charcoal-deep">
          <WifiOff className="h-4 w-4" aria-hidden="true" />
          <span>Hors-ligne</span>
        </span>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-8 px-4 py-8 md:px-6 md:py-12 lg:grid-cols-12 lg:gap-10"
      >
        {/* Left: Offline Status & Actions */}
        <section className="flex flex-col items-center gap-5 text-center lg:col-span-5 lg:items-start lg:text-left">
          <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-deep-charcoal text-white">
            <WifiOff className="h-9 w-9" aria-hidden="true" />
          </span>

          <div className="flex flex-col gap-2">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] md:text-[36px]">
              Pas de connexion internet
            </h1>
            <p className="max-w-sm text-base text-surface-variant-text">
              Vérifiez votre réseau mobile ou Wi-Fi puis réessayez. Les numéros
              d&apos;urgence ci-contre restent accessibles.
            </p>
          </div>

          <div className="flex w-full max-w-sm flex-col gap-2.5 sm:flex-row lg:w-auto">
            <RetryButton />
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-outline-variant bg-white px-6 text-base font-medium text-[#111111] transition-colors hover:bg-soft-lime"
            >
              <Home className="h-5 w-5" aria-hidden="true" />
              <span>Accueil</span>
            </Link>
          </div>
        </section>

        {/* Right: Deep Charcoal Bento Card — Emergency Numbers */}
        <section
          aria-labelledby="emergency-title"
          className="flex flex-col gap-4 rounded-[32px] bg-deep-charcoal p-5 text-white md:p-8 lg:col-span-7"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warning text-charcoal-deep">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2
              id="emergency-title"
              className="text-lg font-semibold leading-snug tracking-[-0.01em] text-white md:text-xl"
            >
              Numéros d&apos;urgence Comores (accessibles hors-ligne)
            </h2>
          </div>

          <ul className="flex flex-col gap-2.5">
            {COMOROS_EMERGENCY_CONTACTS.map((contact) => (
              <li
                key={contact.id}
                className="flex flex-col justify-between gap-2.5 rounded-[24px] bg-charcoal-surface p-3 pl-4 sm:flex-row sm:items-center sm:rounded-full sm:p-1.5 sm:pl-5"
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-medium text-white">
                    {contact.label}
                  </p>
                  <p className="text-sm font-medium text-dark-surface-variant-text tabular-nums">
                    {contact.phone} · {contact.description}
                  </p>
                </div>

                <a
                  href={`tel:${contact.dial}`}
                  className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-electric-lime px-5 text-sm font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.02]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Appeler</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
