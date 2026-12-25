import Link from "next/link";
import {
  Building2,
  Car,
  HeartHandshake,
  Home,
  MapPin,
  Megaphone,
  MessageCircle,
  Plus,
  Search,
  Stethoscope,
  Utensils,
  Wrench,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

const QUICK_CATEGORIES = [
  {
    slug: "artisans-batiment",
    label: "Artisans",
    icon: Wrench,
    colorClass: "bg-amber-100 text-amber-800",
  },
  {
    slug: "sante-pharmacies",
    label: "Santé",
    icon: Stethoscope,
    colorClass: "bg-red-100 text-red-800",
  },
  {
    slug: "transports-taxi",
    label: "Transports",
    icon: Car,
    colorClass: "bg-blue-100 text-blue-800",
  },
  {
    slug: "immobilier",
    label: "Immo",
    icon: Home,
    colorClass: "bg-teal-100 text-teal-800",
  },
  {
    slug: "restauration-hotels",
    label: "Resto",
    icon: Utensils,
    colorClass: "bg-orange-100 text-orange-800",
  },
  {
    slug: "entraide-coups-de-main",
    label: "Entraide",
    icon: HeartHandshake,
    colorClass: "bg-green-100 text-green-800",
  },
] as const;

export default function HomePage() {
  const adminWhatsApp = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP;
  const helpWhatsAppUrl =
    adminWhatsApp && !adminWhatsApp.includes("X")
      ? buildWhatsAppUrl(
          adminWhatsApp,
          "Bonjour Pajkom, je souhaite être aidé pour publier ma fiche.",
        )
      : null;

  return (
    <div className="flex flex-1 flex-col">
      {/* Header minimaliste fixe (2 éléments max) */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-green-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-700 text-base font-black text-white">
            P
          </span>
          <span>PAJKOM</span>
        </Link>

        <Link
          href="/publier"
          className="flex min-h-12 items-center gap-1.5 rounded-xl bg-amber-600 px-4 text-base font-bold text-white shadow-sm transition-colors hover:bg-amber-700 active:bg-amber-800"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span>Publier</span>
        </Link>
      </header>

      <main className="flex flex-1 flex-col gap-5 px-4 py-5 pb-24">
        {/* Recherche & Îles */}
        <section aria-label="Recherche rapide" className="space-y-2.5">
          <form action="/explorer" method="get" className="relative">
            <label htmlFor="home-search" className="sr-only">
              Que cherchez-vous ?
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              id="home-search"
              name="q"
              type="search"
              placeholder="Que cherchez-vous ? (Plombier, taxi...)"
              className="min-h-12 w-full rounded-xl border border-slate-300 bg-slate-50 pl-11 pr-4 text-base text-slate-900 placeholder:text-slate-500 focus:border-green-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-700/20"
            />
          </form>

          <Link
            href="/explorer"
            className="flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 text-base font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            <MapPin className="h-5 w-5 text-green-700" aria-hidden="true" />
            <span>Toutes les îles (Ngazidja, Ndzuwani, Mwali, Diaspora)</span>
          </Link>
        </section>

        {/* 2 grands univers */}
        <section aria-label="Univers" className="grid grid-cols-2 gap-3">
          <Link
            href="/explorer?type=pro"
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-green-700 bg-green-50 px-3 py-3 text-base font-bold text-green-900 transition-colors hover:bg-green-100"
          >
            <Building2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Pros &amp; Services</span>
          </Link>
          <Link
            href="/explorer?type=annonce"
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-3 text-base font-bold text-slate-900 transition-colors hover:bg-slate-50"
          >
            <Megaphone className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Annonces</span>
          </Link>
        </section>

        {/* Grille catégories */}
        <section aria-labelledby="categories-heading">
          <h1
            id="categories-heading"
            className="mb-3 text-lg font-bold text-slate-900"
          >
            Catégories principales
          </h1>
          <div className="grid grid-cols-3 gap-2.5">
            {QUICK_CATEGORIES.map(({ slug, label, icon: Icon, colorClass }) => (
              <Link
                key={slug}
                href={`/explorer?category=${slug}`}
                className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-center transition-colors hover:border-green-600 hover:bg-green-50/40"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorClass}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-slate-900">
                  {label}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* État initial avant connexion Supabase (Phase 2) */}
        <section
          aria-labelledby="recent-heading"
          className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center"
        >
          <h2 id="recent-heading" className="text-lg font-bold text-slate-900">
            Derniers ajouts
          </h2>
          <p className="mt-1.5 text-base text-slate-600">
            L&apos;annuaire est prêt à recevoir vos premières fiches
            (Phase 2 : connexion Supabase &amp; recherche).
          </p>
          <Link
            href="/publier"
            className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-green-700 px-5 text-base font-bold text-white transition-colors hover:bg-green-800"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
            <span>Publier une fiche gratuite</span>
          </Link>
        </section>

        {/* Filet de sécurité analphabétisme */}
        <section className="rounded-2xl border border-green-200 bg-green-50 p-4 text-center">
          <p className="text-base font-semibold text-green-950">
            Besoin d&apos;aide pour publier ?
          </p>
          {helpWhatsAppUrl ? (
            <a
              href={helpWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 text-base font-bold text-white transition-colors hover:bg-green-700"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>Envoyer un vocal WhatsApp à Pajkom</span>
            </a>
          ) : (
            <p className="mt-1 text-sm text-green-900">
              Configurez <code className="rounded bg-white px-1">NEXT_PUBLIC_ADMIN_WHATSAPP</code>{" "}
              dans <code className="rounded bg-white px-1">.env.local</code> pour
              activer le bouton d&apos;aide WhatsApp.
            </p>
          )}
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 px-4 py-4 text-center text-sm text-slate-600">
        <p>Pajkom — Annuaire &amp; Entraide des Comores</p>
      </footer>
    </div>
  );
}
