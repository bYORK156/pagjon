import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

interface ListingDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ListingDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const readableTitle = slug.replace(/-/g, " ");

  return {
    title: readableTitle,
    description: `Consultez cette fiche sur Pajkom — Annuaire & Entraide des Comores.`,
    openGraph: {
      type: "article",
      title: `${readableTitle} | Pajkom`,
      description:
        "Contactez directement ce professionnel ou annonceur sur WhatsApp ou par téléphone.",
    },
  };
}

export default async function ListingDetailPage({
  params,
}: ListingDetailPageProps) {
  const { slug } = await params;

  return (
    <main className="flex flex-1 flex-col px-4 py-6">
      <Link
        href="/explorer"
        className="inline-flex min-h-12 w-fit items-center gap-2 rounded-xl px-2 text-base font-semibold text-green-700 hover:bg-green-50"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        <span>Retour</span>
      </Link>

      <div className="mt-6 flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
          <FileText className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Fiche détaillée
        </h1>
        <p className="mt-2 break-all text-sm text-slate-500">Slug : {slug}</p>
        <p className="mt-3 text-base text-slate-600">
          L&apos;affichage complet (photos, note vocale, repère local, boutons
          WhatsApp &amp; Appeler) sera implémenté en Phase 2.
        </p>
      </div>
    </main>
  );
}
