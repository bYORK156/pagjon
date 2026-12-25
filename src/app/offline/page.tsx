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
    <main className="flex flex-1 flex-col px-4 py-8">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <WifiOff className="h-10 w-10" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Pas de connexion internet
        </h1>
        <p className="mt-2 max-w-sm text-base text-slate-600">
          Vérifiez votre réseau mobile ou Wi-Fi puis réessayez. Les numéros
          d&apos;urgence ci-dessous restent disponibles.
        </p>

        <div className="mt-6 flex w-full max-w-sm flex-col gap-3">
          <RetryButton />
          <Link
            href="/"
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-base font-semibold text-slate-900 transition-colors hover:bg-slate-50"
          >
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>Retour à l&apos;accueil</span>
          </Link>
        </div>
      </div>

      <section
        aria-labelledby="emergency-title"
        className="mt-10 rounded-2xl border border-red-200 bg-red-50/70 p-4"
      >
        <div className="flex items-center gap-2">
          <ShieldAlert
            className="h-6 w-6 shrink-0 text-red-700"
            aria-hidden="true"
          />
          <h2
            id="emergency-title"
            className="text-lg font-bold text-red-950"
          >
            Numéros d&apos;urgence — Comores
          </h2>
        </div>

        <ul className="mt-4 space-y-2.5">
          {COMOROS_EMERGENCY_CONTACTS.map((contact) => (
            <li key={contact.id}>
              <a
                href={`tel:${contact.dial}`}
                className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-red-200 bg-white px-4 py-3 transition-colors hover:bg-red-50"
              >
                <div className="min-w-0">
                  <p className="text-base font-semibold text-slate-900">
                    {contact.label}
                  </p>
                  <p className="text-sm text-slate-600">
                    {contact.description}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-base font-bold text-white">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>{contact.phone}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
