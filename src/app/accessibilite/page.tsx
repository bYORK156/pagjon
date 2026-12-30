import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Accessibilité numérique",
  description:
    "Notre engagement pour rendre Pajkom (pajkom.com) le plus accessible possible à toutes et tous : navigation clavier, contrastes, cibles tactiles, notes vocales et amélioration continue.",
  alternates: { canonical: "/accessibilite" },
};

const ACCESSIBILITY_PILLARS = [
  {
    title: "Navigation au clavier & focus visible",
    points: [
      "Lien d'évitement « Aller au contenu principal » dès le début de chaque page pour accéder directement au contenu sans parcourir tout le menu.",
      "Indicateur de focus clavier à double anneau très contrasté (:focus-visible — contour sombre #111111 et halo or #ffd100), lisible sur les fonds clairs comme sur les encarts sombres.",
      "Boîte de dialogue de signalement pilotable au clavier : fermeture par la touche Échap, maintien du focus à l'intérieur de la fenêtre (focus trap) et retour automatique du focus au bouton d'origine à la fermeture.",
    ],
  },
  {
    title: "Structure sémantique & lecteurs d'écran",
    points: [
      "Utilisation de balises HTML natives (<button>, <a>, <nav>, <main>, <header>, <footer>) et langue principale déclarée (lang=\"fr\").",
      "Étiquettes (<label>) associées explicitement aux champs de recherche, de publication, de gestion, de signalement et d'administration.",
      "Parcours de publication en 3 étapes balisé sémantiquement (aria-current=\"step\", aria-pressed) et annonces d'état pour les retours et erreurs (role=\"status\", role=\"alert\").",
    ],
  },
  {
    title: "Contrastes calibrés & lisibilité",
    points: [
      "Palette conçue pour rester lisible sur smartphone même en plein soleil, en visant un rapport de contraste d'au moins 4,5:1 pour les textes courants et les badges réglementaires (« Sponsorisé », « Publicité »).",
      "Typographie fluide en base 16 px compatible avec l'agrandissement du texte et le zoom navigateur sans bloquer le redimensionnement.",
    ],
  },
  {
    title: "Confort tactile sur smartphone (≥ 44 px)",
    points: [
      "Boutons d'action, filtres, boutons de fermeture, pastilles de contact et liens du pied de page dimensionnés à au moins 44 × 44 px (48 px sur les actions principales) pour faciliter la navigation au pouce et réduire les erreurs tactiles.",
    ],
  },
  {
    title: "Inclusion vocale & sobriété réseau (3G/4G)",
    points: [
      "Notes vocales de 30 secondes intégrées aux fiches et aide par message vocal WhatsApp, afin que la rédaction ou la lecture de longs textes ne soit jamais un frein.",
      "Photos compressées automatiquement en WebP léger (< 150 Ko), chargement différé des images, absence de scripts publicitaires tiers lourds et page Urgences accessible hors-ligne (PWA).",
    ],
  },
] as const;

export default function AccessibilitePage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      <SiteHeader activeTab="none" />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 md:px-6 md:py-10"
      >
        <nav
          aria-label="Fil d'Ariane"
          className="flex items-center gap-1.5 text-sm text-surface-variant-text"
        >
          <Link
            href="/"
            className="inline-flex min-h-11 items-center font-medium hover:text-[#111111] hover:underline"
          >
            Accueil
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-[#111111]">
            Accessibilité numérique
          </span>
        </nav>

        <header className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7">
          <span className="inline-flex w-fit items-center rounded-full bg-sun-gold-soft px-3.5 py-1 text-xs font-semibold text-[#111111]">
            Démarche d&apos;amélioration continue · Référentiels WCAG 2.1 AA /
            RGAA
          </span>
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] md:text-[36px]">
            Accessibilité : un annuaire pensé pour tout le monde
          </h1>
          <p className="text-base leading-relaxed text-surface-variant-text">
            Chez <strong className="text-[#111111]">Pajkom</strong>{" "}
            (pajkom.com), nous voulons que chacun puisse trouver un
            professionnel, publier une annonce ou contacter un service aux
            Comores et dans la diaspora sans barrière — que l&apos;on navigue au
            clavier, avec un lecteur d&apos;écran, sur un petit smartphone en
            3G/4G ou que l&apos;on préfère s&apos;exprimer à la voix.
          </p>
        </header>

        <section
          aria-labelledby="accessibility-status-heading"
          className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7"
        >
          <h2
            id="accessibility-status-heading"
            className="text-xl font-semibold text-[#111111]"
          >
            1. État de conformité (en toute transparence)
          </h2>
          <p className="text-base text-surface-variant-text">
            Pajkom s&apos;appuie sur les bonnes pratiques des{" "}
            <strong className="text-[#111111]">
              règles WCAG 2.1 (niveau AA)
            </strong>{" "}
            et du{" "}
            <strong className="text-[#111111]">
              Référentiel général d&apos;amélioration de l&apos;accessibilité
              (RGAA)
            </strong>
            . Aucun audit formel par un organisme tiers indépendant n&apos;ayant
            encore été mené à ce jour, le site est déclaré en{" "}
            <strong className="text-[#111111]">
              démarche d&apos;amélioration continue
            </strong>{" "}
            (non audité formellement).
          </p>
        </section>

        <section
          aria-labelledby="accessibility-actions-heading"
          className="flex flex-col gap-4 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7"
        >
          <h2
            id="accessibility-actions-heading"
            className="text-xl font-semibold text-[#111111]"
          >
            2. Les mesures concrètes mises en place sur Pajkom
          </h2>
          <div className="flex flex-col gap-5">
            {ACCESSIBILITY_PILLARS.map((pillar) => (
              <article
                key={pillar.title}
                className="flex flex-col gap-2 rounded-2xl border border-outline-variant bg-surface-canvas/45 p-4 md:p-5"
              >
                <h3 className="text-lg font-semibold text-[#111111]">
                  {pillar.title}
                </h3>
                <ul className="list-disc space-y-1.5 pl-5 text-base text-surface-variant-text">
                  {pillar.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="accessibility-roadmap-heading"
          className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7"
        >
          <h2
            id="accessibility-roadmap-heading"
            className="text-xl font-semibold text-[#111111]"
          >
            3. Vérifications continues et points suivis
          </h2>
          <p className="text-base text-surface-variant-text">
            L&apos;accessibilité n&apos;est jamais figée : chaque nouvelle page
            ou fonctionnalité ajoutée sur Pajkom fait l&apos;objet d&apos;une
            attention particulière. Nous poursuivons notamment les tests manuels
            réguliers sur :
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-base text-surface-variant-text">
            <li>
              Les parcours complets au clavier seul (<code>Tab</code>,{" "}
              <code>Maj+Tab</code>, <code>Entrée</code>, <code>Espace</code>,{" "}
              <code>Échap</code>) sur la recherche, les fiches et la
              publication.
            </li>
            <li>
              La restitution avec des lecteurs d&apos;écran (NVDA sur Windows,
              VoiceOver sur iOS/macOS, TalkBack sur Android).
            </li>
            <li>
              Le confort de lecture avec un zoom à 200 % sur écrans mobiles
              compacts (320 à 360 px) sans défilement horizontal parasite.
            </li>
            <li>
              La qualité des textes alternatifs sur les contenus publiés par les
              utilisateurs (photos d&apos;annonces) et la compatibilité des
              notes vocales.
            </li>
          </ul>
        </section>

        <section
          aria-labelledby="accessibility-feedback-heading"
          className="flex flex-col gap-3 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7"
        >
          <h2
            id="accessibility-feedback-heading"
            className="text-xl font-semibold text-[#111111]"
          >
            4. Signaler un problème d&apos;accessibilité ou demander de
            l&apos;aide
          </h2>
          <p className="text-base text-surface-variant-text">
            Si vous rencontrez une difficulté pour consulter une fiche, utiliser
            la recherche ou publier une annonce sur Pajkom, faites-le nous
            savoir : nous ferons le maximum pour vous orienter rapidement ou
            corriger le problème.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="mailto:bonjour@pajkom.com?subject=Accessibilit%C3%A9%20Pajkom"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-deep-charcoal px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Écrire à bonjour@pajkom.com
            </a>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-outline-variant bg-surface-canvas px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-sun-gold-soft"
            >
              Page Contact &amp; Aide
            </Link>
          </div>
          <p className="pt-2 text-sm text-surface-variant-text">
            Si vous constatez un défaut d&apos;accessibilité qui vous empêche
            d&apos;accéder à un contenu ou un service et que vous n&apos;obtenez
            pas de réponse satisfaisante de notre part, vous pouvez également
            vous informer ou saisir le{" "}
            <a
              href="https://formulaire.defenseurdesdroits.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#111111] underline"
            >
              Défenseur des droits
            </a>
            .
          </p>
        </section>
      </main>

      <SiteFooter activeLink="accessibilite" />
    </div>
  );
}
