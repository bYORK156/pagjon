import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Mentions légales",
  description:
    "Mentions légales du site Pajkom (pajkom.com) : éditeur, hébergement et contact.",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 md:px-6 md:py-10"
      >
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] md:text-[36px]">
            Mentions légales
          </h1>
          <p className="text-base text-surface-variant-text">
            Conformément aux dispositions de la loi n° 2004-575 du 21 juin 2004
            pour la confiance dans l&apos;économie numérique (LCEN).
          </p>
        </div>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            1. Éditeur du site
          </h2>
          <ul className="flex flex-col gap-1.5 text-base text-surface-variant-text">
            <li>
              <strong className="text-[#111111]">Site :</strong>{" "}
              <Link href="/" className="underline hover:text-[#111111]">
                https://pajkom.com
              </Link>{" "}
              (Pajkom)
            </li>
            <li>
              <strong className="text-[#111111]">Éditeur :</strong> [Nom / Raison
              sociale]
            </li>
            <li>
              <strong className="text-[#111111]">
                Directeur de la publication :
              </strong>{" "}
              [Nom / Raison sociale]
            </li>
            <li>
              <strong className="text-[#111111]">Adresse :</strong> [Adresse
              éditeur]
            </li>
            <li>
              <strong className="text-[#111111]">Immatriculation :</strong>{" "}
              [SIRET à compléter avant facturation]
            </li>
            <li>
              <strong className="text-[#111111]">Contact :</strong>{" "}
              <a
                href="mailto:bonjour@pajkom.com"
                className="font-medium text-[#111111] underline"
              >
                bonjour@pajkom.com
              </a>
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            2. Hébergement et infrastructure technique
          </h2>
          <div className="flex flex-col gap-3 text-base text-surface-variant-text">
            <p>
              <strong className="text-[#111111]">Hébergeur web :</strong>{" "}
              Hostinger ([Raison sociale et adresse postale Hostinger à
              confirmer selon votre contrat d&apos;hébergement]).
            </p>
            <p>
              <strong className="text-[#111111]">
                Base de données et stockage des médias :
              </strong>{" "}
              Supabase, infrastructure hébergée dans l&apos;Union européenne en{" "}
              <strong className="text-[#111111]">Irlande (eu-west-1)</strong>.
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            3. Statut d&apos;hébergeur technique et responsabilité
          </h2>
          <p className="text-base text-surface-variant-text">
            Pajkom agit en qualité d&apos;hébergeur technique au sens de
            l&apos;article 6-I-2 de la LCEN pour les fiches professionnelles,
            petites annonces et messages d&apos;entraide publiés par les
            utilisateurs. Tout contenu manifestement illicite, erroné ou
            frauduleux peut être signalé en un clic sur chaque fiche ou par
            e-mail à{" "}
            <a
              href="mailto:bonjour@pajkom.com"
              className="font-medium text-[#111111] underline"
            >
              bonjour@pajkom.com
            </a>
            .
          </p>
        </section>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            4. Propriété intellectuelle et données personnelles
          </h2>
          <p className="text-base text-surface-variant-text">
            La marque Pajkom, la structure du site et les éléments graphiques
            originaux sont protégés par le droit de la propriété intellectuelle.
            Les utilisateurs restent responsables des textes, photographies et
            notes vocales qu&apos;ils publient.
          </p>
          <p className="text-base text-surface-variant-text">
            Pour connaître le détail du traitement de vos données personnelles
            et exercer vos droits RGPD, consultez notre{" "}
            <Link
              href="/confidentialite"
              className="font-semibold text-[#111111] underline"
            >
              Politique de confidentialité
            </Link>{" "}
            et nos{" "}
            <Link href="/cgu" className="font-semibold text-[#111111] underline">
              Conditions générales d&apos;utilisation (CGU)
            </Link>
            .
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
