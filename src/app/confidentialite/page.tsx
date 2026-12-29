import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Politique de confidentialité (RGPD)",
  description:
    "Politique de confidentialité de Pajkom : données collectées, hébergement en Union européenne (Irlande eu-west-1) et suppression de vos données.",
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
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
            Politique de confidentialité (RGPD)
          </h1>
          <p className="text-base text-surface-variant-text">
            Pajkom applique le principe de minimisation des données : aucune
            création de compte n&apos;est imposée pour consulter ou publier une
            fiche, aucun traceur publicitaire n&apos;est utilisé et aucune
            donnée confidentielle n&apos;est jamais exploitée à des fins
            commerciales.
          </p>
        </div>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            1. Responsable du traitement
          </h2>
          <p className="text-base text-surface-variant-text">
            Le responsable du traitement des données collectées sur{" "}
            <strong className="text-[#111111]">pajkom.com</strong> est{" "}
            <strong className="text-[#111111]">[Nom / Raison sociale]</strong>,{" "}
            [Adresse éditeur] ([SIRET à compléter avant facturation]).
          </p>
          <p className="text-base text-surface-variant-text">
            Contact pour toute question relative à vos données personnelles :{" "}
            <a
              href="mailto:bonjour@pajkom.com"
              className="font-semibold text-[#111111] underline"
            >
              bonjour@pajkom.com
            </a>
            .
          </p>
        </section>

        <section className="flex flex-col gap-4 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            2. Données personnelles traitées, finalités et durées de conservation
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-outline-variant">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead className="border-b border-outline-variant bg-surface-canvas">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-[#111111]"
                  >
                    Donnée collectée
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-[#111111]"
                  >
                    Finalité
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-[#111111]"
                  >
                    Durée de conservation
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-surface-variant-text">
                <tr>
                  <td className="px-4 py-3 font-medium text-[#111111]">
                    Numéro de téléphone &amp; disponibilité WhatsApp
                  </td>
                  <td className="px-4 py-3">
                    Mise en relation directe (affiché uniquement sur clic
                    utilisateur, protégé contre le scraping).
                  </td>
                  <td className="px-4 py-3">
                    Petites annonces : 30 jours actifs, puis suppression ou
                    [durée de conservation : 12 mois par défaut à confirmer].
                    Fiches Pro : jusqu&apos;à demande de suppression ou
                    inactivité.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[#111111]">
                    Prénom / nom de contact (optionnel), titre, description,
                    ville et repère local
                  </td>
                  <td className="px-4 py-3">
                    Publication et recherche de la fiche dans l&apos;annuaire
                    Pajkom.
                  </td>
                  <td className="px-4 py-3">
                    Pendant la durée de publication, puis [durée de conservation
                    : 12 mois par défaut à confirmer] maximum après archivage.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[#111111]">
                    Photos (WebP, 3 max) et note vocale (30s max, optionnelle)
                  </td>
                  <td className="px-4 py-3">
                    Illustration et présentation orale de la fiche.
                  </td>
                  <td className="px-4 py-3">
                    Supprimées immédiatement lors de la suppression de la fiche
                    (ou sous [durée de conservation : 12 mois par défaut à
                    confirmer] après expiration).
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[#111111]">
                    Jeton de gestion secret (<code>edit_token</code>)
                  </td>
                  <td className="px-4 py-3">
                    Permettre à l&apos;auteur de modifier, prolonger ou
                    supprimer sa fiche sans mot de passe.
                  </td>
                  <td className="px-4 py-3">
                    Supprimé immédiatement avec la fiche.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[#111111]">
                    Motif et précision d&apos;un signalement
                  </td>
                  <td className="px-4 py-3">
                    Modération et lutte contre les fraudes / faux numéros.
                  </td>
                  <td className="px-4 py-3">
                    [durée de conservation : 12 mois par défaut à confirmer] à
                    compter du traitement du signalement.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[#111111]">
                    Adresse IP (en mémoire serveur temporaire)
                  </td>
                  <td className="px-4 py-3">
                    Limitation anti-spam et anti-scraping (rate limiting) sans
                    stockage en base de données.
                  </td>
                  <td className="px-4 py-3">
                    15 minutes maximum en mémoire vive du serveur.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-surface-variant-text">
            Bases légales (art. 6 du RGPD) : exécution du service demandé par
            l&apos;utilisateur lors de la publication d&apos;une fiche, et
            intérêt légitime de sécurisation et modération de la plateforme.
          </p>
        </section>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            3. Hébergement des données dans l&apos;Union européenne
          </h2>
          <p className="text-base text-surface-variant-text">
            La base de données PostgreSQL et le stockage des médias (photos et
            notes vocales) sont assurés par{" "}
            <strong className="text-[#111111]">Supabase</strong> et hébergés
            dans l&apos;Union européenne, en{" "}
            <strong className="text-[#111111]">Irlande (eu-west-1)</strong>.
            L&apos;application web est hébergée chez{" "}
            <strong className="text-[#111111]">Hostinger</strong>. Vos données
            ne sont jamais revendues à des tiers.
          </p>
        </section>

        <section
          id="cookies"
          className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7"
        >
          <h2 className="text-xl font-semibold text-[#111111]">
            4. Cookies, mesure d&apos;ergonomie (Microsoft Clarity) et stockage
            local
          </h2>
          <p className="text-base text-surface-variant-text">
            Pajkom n&apos;utilise{" "}
            <strong className="text-[#111111]">
              aucun cookie publicitaire ni revente de données
            </strong>
            . Aucune donnée confidentielle n&apos;est utilisée à des fins
            commerciales.
          </p>
          <ul className="list-disc space-y-2 pl-5 text-base text-surface-variant-text">
            <li>
              <strong className="text-[#111111]">
                Stockages techniques strictement nécessaires :
              </strong>{" "}
              le cookie de session sur l&apos;espace d&apos;administration (
              <code>/admin</code>), la mémorisation locale de votre choix
              cookies et du refus de la bannière PWA (<code>localStorage</code>)
              et le cache hors-ligne du Service Worker.
            </li>
            <li>
              <strong className="text-[#111111]">
                Mesure d&apos;ergonomie anonymisée (Microsoft Clarity —
                optionnel) :
              </strong>{" "}
              activé uniquement si vous cliquez sur « Accepter » dans la bulle
              cookies en bas à gauche de l&apos;écran. Il sert exclusivement à
              comprendre les parcours de navigation (clics, zones consultées)
              afin d&apos;améliorer la simplicité et la rapidité de Pajkom. Il
              est systématiquement désactivé sur les pages privées (
              <code>/admin</code>, <code>/gerer/*</code>) et vous pouvez refuser
              ou modifier votre choix à tout moment via le bouton « Cookies » en
              bas à gauche.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <h2 className="text-xl font-semibold text-[#111111]">
            5. Vos droits et suppression de vos données
          </h2>
          <p className="text-base text-surface-variant-text">
            Conformément au RGPD, vous disposez d&apos;un droit d&apos;accès, de
            rectification, d&apos;effacement, de limitation et d&apos;opposition
            concernant vos données personnelles.
          </p>
          <ul className="list-disc space-y-2 pl-5 text-base text-surface-variant-text">
            <li>
              <strong className="text-[#111111]">
                Suppression autonome immédiate :
              </strong>{" "}
              ouvrez votre lien personnel de gestion (
              <code>/gerer/[edit_token]</code>) reçu lors de la publication et
              cliquez sur « Supprimer la fiche ». La fiche, vos coordonnées, vos
              photos et votre note vocale sont immédiatement supprimées de la
              base de données et du stockage.
            </li>
            <li>
              <strong className="text-[#111111]">
                Si vous avez perdu votre lien ou souhaitez exercer tout autre
                droit :
              </strong>{" "}
              écrivez à{" "}
              <a
                href="mailto:bonjour@pajkom.com"
                className="font-semibold text-[#111111] underline"
              >
                bonjour@pajkom.com
              </a>{" "}
              en précisant le titre de la fiche ou le numéro concerné (réponse
              sous 30 jours maximum).
            </li>
          </ul>
          <p className="text-sm text-surface-variant-text">
            Si vous estimez que vos droits ne sont pas respectés, vous pouvez
            introduire une réclamation auprès de la{" "}
            <strong className="text-[#111111]">CNIL</strong> (www.cnil.fr).
            Consultez également nos{" "}
            <Link
              href="/mentions-legales"
              className="font-semibold text-[#111111] underline"
            >
              Mentions légales
            </Link>{" "}
            et nos{" "}
            <Link href="/cgu" className="font-semibold text-[#111111] underline">
              CGU
            </Link>
            .
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
