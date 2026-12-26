import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export default function ManageListingNotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col items-center justify-center gap-5 px-4 py-12 text-center">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-deep-charcoal text-sun-gold">
        <MaterialIcon name="key_off" className="text-[32px]" />
      </span>
      <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
        Lien de gestion introuvable
      </h1>
      <p className="text-base text-surface-variant-text">
        Ce lien personnel est invalide ou la fiche a déjà été supprimée.
      </p>
      <Link
        href="/"
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-sun-gold px-6 text-base font-semibold text-charcoal-deep"
      >
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
