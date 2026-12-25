import Link from "next/link";
import { SearchX } from "lucide-react";

export default function ListingNotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col items-center justify-center gap-5 px-4 py-12 text-center">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white text-charcoal-deep border border-outline-variant">
        <SearchX className="h-8 w-8" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
        Fiche introuvable
      </h1>
      <p className="text-base text-surface-variant-text">
        Cette annonce ou fiche professionnelle n&apos;est plus disponible ou a
        été retirée.
      </p>
      <Link
        href="/explorer"
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-electric-lime px-6 text-base font-semibold text-charcoal-deep"
      >
        Parcourir l&apos;annuaire
      </Link>
    </main>
  );
}
