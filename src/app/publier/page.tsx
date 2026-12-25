import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PlusCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Publier",
  description:
    "Publiez gratuitement votre activité ou petite annonce sur Pajkom en 3 étapes simples.",
};

export default function PublishPage() {
  return (
    <main className="flex flex-1 flex-col px-4 py-6">
      <Link
        href="/"
        className="inline-flex min-h-12 w-fit items-center gap-2 rounded-xl px-2 text-base font-semibold text-green-700 hover:bg-green-50"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        <span>Retour</span>
      </Link>

      <div className="mt-6 flex flex-col items-center rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <PlusCircle className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Publier une fiche
        </h1>
        <p className="mt-2 text-base text-slate-700">
          Le formulaire ultra-simple en 3 étapes (catégorie, coordonnées,
          note vocale + photo compressée WebP) sera implémenté en Phase 3.
        </p>
      </div>
    </main>
  );
}
