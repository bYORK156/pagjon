import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation (CGU)",
  description:
    "Conditions générales d'utilisation de Pajkom : statut d'hébergeur technique, modération manuelle, expiration des annonces à 30 jours et signalement.",
  alternates: { canonical: "/cgu" },
};

export default function CguPage() {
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
            Conditions générales d&apos;utilisation (CGU)
          </h1>
          <p className="text-base text-surface-variant-text">
            Applicables à l&apos;utilisation du site{" "}
            <strong className="text-[#111111]">pajkom.com</strong> (Pajkom),
            annuaire de professionnels, petites annonces et entraide pour les
            Comores.
          </p>
        </div>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            1. Objet et statut d&apos;hébergeur technique (LCEN)
          </h2>
          <p className="text-base text-surface-variant-text">
            Pajkom est une plateforme gratuite de mise en relation permettant de
            consulter et de publier des fiches de professionnels, des petites
            annonces et des messages d&apos;entraide aux Comores (Grande Comore,
            Anjouan, Mohéli) et dans la diaspora.
          </p>
          <p className="text-base text-surface-variant-text">
            Conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance
            dans l&apos;économie numérique (LCEN), l&apos;éditeur de Pajkom agit
            exclusivement en qualité d&apos;
            <strong className="text-[#111111]">hébergeur technique</strong>.
            Pajkom n&apos;est ni vendeur, ni prestataire, ni intermédiaire de
            paiement et n&apos;est partie à aucun contrat conclu directement
            entre utilisateurs (par téléphone, WhatsApp ou sur place).
          </p>
        </section>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            2. Publication et modération manuelle avant mise en ligne
          </h2>
          <p className="text-base text-surface-variant-text">
            Pour garantir la qualité de l&apos;annuaire et limiter les abus,{" "}
            <strong className="text-[#111111]">
              chaque nouvelle fiche soumise est placée en attente de validation
              manuelle
            </strong>{" "}
            par l&apos;équipe Pajkom avant d&apos;apparaître publiquement sur le
            site.
          </p>
          <p className="text-base text-surface-variant-text">
            Pajkom se réserve le droit de refuser, masquer ou supprimer sans
            préavis toute fiche comportant des informations fausses, un numéro
            invalide, une tentative d&apos;arnaque, un doublon manifeste ou un
            contenu illicite.
          </p>
        </section>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            3. Durée de publication et expiration automatique (30 jours)
          </h2>
          <p className="text-base text-surface-variant-text">
            Afin d&apos;éviter l&apos;affichage d&apos;offres périmées, les{" "}
            <strong className="text-[#111111]">
              petites annonces expirent automatiquement au bout de 30 jours
            </strong>{" "}
            à compter de leur validation. L&apos;auteur peut prolonger
            gratuitement son annonce de 30 jours supplémentaires ou la marquer
            comme vendue/indisponible à tout moment depuis son lien personnel de
            gestion (<code>/gerer/[edit_token]</code>).
          </p>
          <p className="text-base text-surface-variant-text">
            Les fiches de professionnels restent visibles sans expiration
            automatique tant qu&apos;elles demeurent actives et conformes aux
            présentes CGU.
          </p>
        </section>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            4. Obligations des utilisateurs et contenus interdits
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-base text-surface-variant-text">
            <li>
              Publier uniquement des informations exactes et un numéro de
              téléphone dont vous êtes titulaire ou autorisé à diffuser.
            </li>
            <li>
              Ne pas publier de contenus illégaux, frauduleux, diffamatoires,
              discriminatoires, contrefaisants ou portant atteinte aux droits de
              tiers.
            </li>
            <li>
              Ne pas procéder à une collecte automatisée (<em>scraping</em>) des
              fiches ou des coordonnées publiées sur Pajkom.
            </li>
            <li>
              Conserver précieusement le lien personnel de gestion fourni après
              publication pour modifier ou supprimer sa fiche.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            5. Signalement en un clic et retrait de contenu
          </h2>
          <p className="text-base text-surface-variant-text">
            Chaque fiche comporte un bouton{" "}
            <strong className="text-[#111111]">
              « Signaler cette annonce »
            </strong>{" "}
            permettant à tout visiteur d&apos;alerter l&apos;équipe Pajkom en un
            clic (faux numéro, arnaque, déjà vendu, contenu inapproprié). Vous
            pouvez également nous écrire à{" "}
            <a
              href="mailto:bonjour@pajkom.com"
              className="font-medium text-[#111111] underline"
            >
              bonjour@pajkom.com
            </a>{" "}
            pour toute notification légale.
          </p>
        </section>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            6. Données personnelles et droit applicable
          </h2>
          <p className="text-base text-surface-variant-text">
            Les traitements de données personnelles liés au service sont
            détaillés dans la{" "}
            <Link
              href="/confidentialite"
              className="font-semibold text-[#111111] underline"
            >
              Politique de confidentialité
            </Link>
            . Les présentes CGU sont régies par le droit français.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
