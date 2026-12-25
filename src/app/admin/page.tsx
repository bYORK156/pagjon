import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Administration",
  description: "Espace de modération Pajkom.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className="flex flex-1 flex-col px-4 py-6">
      <Link
        href="/"
        className="inline-flex min-h-12 w-fit items-center gap-2 rounded-xl px-2 text-base font-semibold text-green-700 hover:bg-green-50"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        <span>Retour</span>
      </Link>

      <div className="mt-6 flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-200 text-slate-800">
          <ShieldCheck className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Administration
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Le back-office de modération (protégé par Supabase Auth) sera
          implémenté en Phase 4.
        </p>
      </div>
    </main>
  );
}
