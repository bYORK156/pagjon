import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { RetryButton } from "@/components/pwa/RetryButton";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { COMOROS_EMERGENCY_CONTACTS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Hors-ligne",
  description:
    "Pas de connexion internet. Numéros d'urgence 17/18 et hôpitaux aux Comores.",
};

export default function OfflinePage() {
  return (
    <div className="hero-wash flex min-h-screen flex-col">
      <SiteHeader activeTab="none" />

      {/* Offline Status Sub-bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-4 pb-1 md:px-6">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-sun-gold-soft"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
          <span>Retour à l&apos;accueil</span>
        </Link>

        <span className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-warning px-4 py-1.5 text-xs font-semibold text-charcoal-deep">
          <MaterialIcon name="cloud_off" className="text-[18px]" />
          <span>Hors-ligne &amp; Urgences 17/18</span>
        </span>
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-8 px-4 py-8 md:px-6 md:py-12 lg:grid-cols-12 lg:gap-10"
      >
        {/* Left: Offline Status & Actions */}
        <section className="flex flex-col items-center gap-5 text-center lg:col-span-5 lg:items-start lg:text-left">
          <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-deep-charcoal text-white">
            <MaterialIcon name="wifi_off" className="text-[38px]" />
          </span>

          <div className="flex flex-col gap-2">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] md:text-[36px]">
              Pas de connexion internet
            </h1>
            <p className="max-w-sm text-base text-surface-variant-text">
              Vérifiez votre réseau mobile ou Wi-Fi puis réessayez. Les numéros
              d&apos;urgence 17/18 ci-contre restent accessibles hors-ligne.
            </p>
          </div>

          <div className="flex w-full max-w-sm flex-col gap-2.5 sm:flex-row lg:w-auto">
            <RetryButton />
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-outline-variant bg-white px-6 text-base font-medium text-[#111111] transition-colors hover:bg-sun-gold-soft"
            >
              <MaterialIcon name="home" className="text-[20px]" />
              <span>Accueil</span>
            </Link>
          </div>
        </section>

        {/* Right: Deep Charcoal Bento Card — Emergency Numbers (Rouge Corail #C0001F accent) */}
        <section
          aria-labelledby="emergency-title"
          className="flex flex-col gap-4 rounded-[32px] bg-deep-charcoal p-5 text-white md:p-8 lg:col-span-7"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-flag-red text-white">
              <MaterialIcon name="emergency" className="text-[22px]" />
            </span>
            <h2
              id="emergency-title"
              className="text-lg font-semibold leading-snug tracking-[-0.01em] text-white md:text-xl"
            >
              Numéros d&apos;urgence Comores (accessibles hors-ligne)
            </h2>
          </div>

          <ul className="flex flex-col gap-2.5">
            {COMOROS_EMERGENCY_CONTACTS.map((contact) => {
              const isPrimaryEmergency =
                contact.id === "police" || contact.id === "fire";
              return (
                <li
                  key={contact.id}
                  className="flex flex-col justify-between gap-2.5 rounded-[24px] bg-charcoal-surface p-3 pl-4 sm:flex-row sm:items-center sm:rounded-full sm:p-1.5 sm:pl-5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-base font-medium text-white">
                        {contact.label}
                      </p>
                      {isPrimaryEmergency ? (
                        <span className="rounded-full bg-flag-red px-2.5 py-0.5 text-xs font-semibold text-white tabular-nums">
                          {contact.phone}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-sm font-medium text-dark-surface-variant-text tabular-nums">
                      {contact.phone} · {contact.description}
                    </p>
                  </div>

                  <a
                    href={`tel:${contact.dial}`}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-sun-gold px-5 text-sm font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.02]"
                  >
                    <MaterialIcon name="call" className="text-[18px]" />
                    <span>Appeler</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      <SiteFooter activeLink="urgences" />
    </div>
  );
}
