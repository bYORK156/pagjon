export type FaqSectionId =
  | "decouvrir"
  | "rechercher"
  | "publier"
  | "confiance-hors-ligne";

export interface FaqItem {
  id: string;
  question: string;
  /** Short direct-answer lead optimized for Featured Snippets & AI (GEO) citations */
  directAnswer: string;
  /** Detailed factual complement with Comorian local keywords */
  answer: string;
  cta?: {
    label: string;
    href: string;
  };
}

export interface FaqSection {
  id: FaqSectionId;
  shortLabel: string;
  title: string;
  summary: string;
  icon: string;
  keywords: readonly string[];
  items: readonly FaqItem[];
}

export const FAQ_SECTIONS: readonly FaqSection[] = [
  {
    id: "decouvrir",
    shortLabel: "Découvrir Pajkom",
    title: "Découvrir Pajkom, les Pages Jaunes officielles des îles Comores",
    summary:
      "Mission de l'annuaire Comores, gratuité, couverture des îles (Ngazidja, Ndzuwani, Mwali, Maore, diaspora) et repères locaux en KMF.",
    icon: "public",
    keywords: [
      "Pages Jaunes Comores",
      "annuaire professionnel Comores",
      "Ngazidja",
      "Ndzuwani",
      "Mwali",
      "diaspora comorienne",
    ],
    items: [
      {
        id: "quest-ce-que-pajkom",
        question:
          "Qu'est-ce que Pajkom, l'annuaire officiel des Pages Jaunes aux Comores ?",
        directAnswer:
          "Pajkom est le site officiel des Pages Jaunes des îles Comores : un annuaire professionnel gratuit, une plateforme de petites annonces locales et un réseau d'entraide conçu pour l'archipel et la diaspora comorienne.",
        answer:
          "Contrairement aux annuaires généralistes inadaptés au terrain, Pajkom référence les artisans, médecins, pharmacies, taxis, commerces, prestataires mariage, entreprises de construction et services de proximité à Moroni, Mutsamudu, Fomboni et dans chaque région des Comores, avec contact direct WhatsApp et téléphone (+269).",
        cta: {
          label: "Découvrir la mission de Pajkom",
          href: "/qui-sommes-nous",
        },
      },
      {
        id: "pajkom-est-il-gratuit",
        question:
          "L'annuaire Pajkom Comores est-il gratuit pour les visiteurs et les professionnels ?",
        directAnswer:
          "Oui, Pajkom est 100 % gratuit pour rechercher un professionnel aux Comores, le contacter sur WhatsApp ou par téléphone, et publier une fiche entreprise, une petite annonce ou un message d'entraide.",
        answer:
          "Pajkom ne prélève aucune commission sur les prestations ni sur les ventes entre particuliers. Les entreprises, commerces et artisans qui souhaitent gagner davantage de visibilité locale peuvent toutefois opter pour une mise en avant sponsorisée ou une bannière directe sur l'annuaire.",
      },
      {
        id: "quelles-iles-couvertes",
        question:
          "Quelles îles des Comores et zones de la diaspora sont couvertes par Pajkom ?",
        directAnswer:
          "Pajkom couvre l'ensemble des îles Comores — Ngazidja (Grande Comore), Ndzuwani (Anjouan), Mwali (Mohéli), Maore — ainsi que la diaspora comorienne en France, à La Réunion et à l'international.",
        answer:
          "Vous pouvez filtrer les professionnels et annonces par île et par ville : Moroni, Mitsamiouli, Foumbouni et Iconi à Ngazidja ; Mutsamudu, Domoni, Ouani et Sima à Ndzuwani ; Fomboni et Nioumachoua à Mwali ; ainsi que Marseille, Paris, Lyon et Saint-Denis pour les services diaspora, trajets et envois de colis vers les Comores.",
      },
      {
        id: "tarifs-kmf-reperes-locaux",
        question:
          "Pourquoi Pajkom affiche-t-il des repères locaux et des tarifs en francs comoriens (KMF) ?",
        directAnswer:
          "Pajkom utilise des repères de proximité concrets et des tarifs en francs comoriens (KMF) parce que l'adressage aux Comores repose avant tout sur les quartiers et lieux connus.",
        answer:
          "Chaque fiche professionnelle ou petite annonce précise la ville, l'île et un repère local immédiatement compréhensible (par exemple « En face de la mosquée de Volo-Volo à Moroni », « Près de la station Total à Mutsamudu » ou « À côté du lycée à Fomboni »), ainsi que les numéros comoriens (+269) et les prix indicatifs en KMF.",
      },
    ],
  },
  {
    id: "rechercher",
    shortLabel: "Rechercher & Contacter",
    title: "Rechercher un professionnel vérifié et le contacter aux Comores",
    summary:
      "Filtres par île, ville et catégorie (artisans, santé & bien-être, mariage, construction), contact direct WhatsApp (+269) et signalement.",
    icon: "search",
    keywords: [
      "trouver un artisan Moroni",
      "pros vérifiés Comores",
      "contact WhatsApp +269",
      "petites annonces Comores",
    ],
    items: [
      {
        id: "comment-trouver-un-pro",
        question:
          "Comment trouver un artisan, un médecin ou un commerce fiable à Moroni, Mutsamudu ou Fomboni ?",
        directAnswer:
          "Pour trouver rapidement un professionnel aux Comores, utilisez la barre de recherche Pajkom ou les filtres de la page Explorer par île, ville, catégorie métier et statut « Pros vérifiés ».",
        answer:
          "L'annuaire classe les résultats selon les besoins essentiels du quotidien comorien : Artisans, Santé & Bien-être, Transport, Commerces, Resto, Immobilier, Emploi, Entraide, Mariage et Construction. En un clic, vous comparez les professionnels disponibles près de chez vous à Ngazidja, Ndzuwani ou Mwali.",
        cta: { label: "Explorer les professionnels aux Comores", href: "/explorer" },
      },
      {
        id: "contact-whatsapp-appel",
        question:
          "Comment contacter une entreprise sur Pajkom via WhatsApp ou téléphone (+269) ?",
        directAnswer:
          "Chaque fiche Pajkom propose un bouton direct « WhatsApp » et un bouton « Appeler » qui mettent en relation immédiate avec le professionnel, sans inscription et sans intermédiaire.",
        answer:
          "Le numéro de téléphone (+269 ou indicatif diaspora) est révélé au clic afin de protéger les artisans, médecins et commerçants contre la collecte automatique par des robots spammeurs, tout en offrant un accès en un geste depuis un smartphone.",
      },
      {
        id: "signaler-erreur-annonce",
        question:
          "Comment signaler un faux numéro, une entreprise fermée ou une petite annonce déjà vendue ?",
        directAnswer:
          "Chaque fiche détaillée dispose d'un bouton « Signaler » permettant d'alerter l'équipe de modération Pajkom en quelques secondes pour corriger ou retirer une information obsolète.",
        answer:
          "Vous pouvez indiquer le motif exact (faux numéro, annonce déjà vendue, erreur d'île ou contenu inapproprié). Notre équipe contrôle chaque signalement afin de maintenir la fiabilité des Pages Jaunes aux Comores.",
      },
    ],
  },
  {
    id: "publier",
    shortLabel: "Publier & Gérer",
    title: "Référencer son entreprise aux Comores et gérer sa fiche gratuitement",
    summary:
      "Inscription pro en 3 étapes sans compte, publication par message vocal WhatsApp en français ou shikomori, gestion autonome et revendication.",
    icon: "add_circle",
    keywords: [
      "inscrire entreprise Comores",
      "publier annonce gratuite Comores",
      "annuaire vocal shikomori",
      "référencement local Comores",
    ],
    items: [
      {
        id: "comment-inscrire-entreprise",
        question:
          "Comment référencer gratuitement son entreprise ou publier une annonce sur Pajkom ?",
        directAnswer:
          "Il suffit de cliquer sur « + Publier » et de suivre 3 étapes guidées (Catégorie, Contact & repère local, Photo ou note vocale) : aucun compte ni mot de passe n'est exigé.",
        answer:
          "Votre fiche est optimisée pour le référencement local sur Google et dans les moteurs IA (SEO & GEO) sur les recherches liées à votre métier et votre ville aux Comores. Après une validation rapide par l'équipe Pajkom, elle est visible sur tout l'archipel et auprès de la diaspora.",
        cta: { label: "Publier gratuitement en 3 étapes", href: "/publier" },
      },
      {
        id: "publier-par-vocal-whatsapp",
        question:
          "Peut-on publier une fiche Pajkom par message vocal WhatsApp en français ou en shikomori ?",
        directAnswer:
          "Oui : tout artisan, commerçant ou particulier aux Comores peut envoyer un simple vocal WhatsApp de 30 secondes en français ou en shikomori pour que l'équipe Pajkom crée sa fiche complète.",
        answer:
          "Ce service d'annuaire vocal est accessible directement depuis le bouton micro de la barre de navigation ou la page Contact. Il permet aux professionnels du marché de Volo-Volo, des ateliers de Moroni, de Mutsamudu ou de Fomboni d'être visibles sur Internet sans remplir de formulaire complexe.",
        cta: {
          label: "Envoyer un vocal WhatsApp à Pajkom",
          href: "/contact#canal-vocal",
        },
      },
      {
        id: "modifier-supprimer-fiche",
        question:
          "Comment modifier, prolonger ou supprimer sa fiche Pajkom sans mot de passe ?",
        directAnswer:
          "À la fin de chaque publication, Pajkom génère un lien secret de gestion autonome permettant de modifier, archiver, prolonger de 30 jours ou supprimer la fiche en toute indépendance.",
        answer:
          "Vous pouvez vous envoyer ce lien directement sur votre propre WhatsApp en un clic afin de le conserver. Dès qu'un tarif en KMF, un numéro +269 ou une disponibilité change, vous actualisez votre fiche instantanément.",
      },
      {
        id: "revendiquer-fiche-existante",
        question:
          "Mon commerce ou cabinet est déjà listé sur Pajkom : comment revendiquer cette fiche ?",
        directAnswer:
          "Si votre établissement figure déjà dans l'annuaire, cliquez sur « Revendiquer cette fiche » depuis sa page publique ou écrivez à bonjour@pajkom.com pour en récupérer la gestion officielle.",
        answer:
          "Pajkom pré-référence certains services essentiels aux Comores pour faciliter le quotidien des habitants. Une fois votre identité confirmée par WhatsApp ou e-mail, vous obtenez le contrôle complet de votre fiche et pouvez demander le badge Pro Vérifié.",
      },
    ],
  },
  {
    id: "confiance-hors-ligne",
    shortLabel: "Confiance, Hors-ligne & Papier",
    title: "Badge Pro Vérifié, mode hors-ligne 17/18 et annuaire papier Comores",
    summary:
      "Contrôle des professionnels vérifiés, application PWA légère avec numéros d'urgence 17/18 hors-ligne, annuaire papier et Boutique officielle.",
    icon: "verified",
    keywords: [
      "pro vérifié Comores",
      "numéros urgence Comores 17 18",
      "annuaire papier Comores librairies Poste",
      "boutique Pajkom KMF",
    ],
    items: [
      {
        id: "badge-pro-verifie",
        question:
          "Comment fonctionne la vérification et que garantit le badge « PRO VÉRIFIÉ » sur Pajkom ?",
        directAnswer:
          "Le badge vert « PRO VÉRIFIÉ » certifie que l'équipe Pajkom a contrôlé le numéro de téléphone (+269) et la réalité de l'activité du professionnel avant sa mise en avant.",
        answer:
          "Cette vérification humaine protège les habitants des Comores et les familles de la diaspora qui commandent un artisan, un transporteur ou un service à distance pour leurs proches à Ngazidja, Ndzuwani ou Mwali.",
      },
      {
        id: "mode-hors-ligne-urgences",
        question:
          "Pajkom fonctionne-t-il sans connexion internet et inclut-il les numéros d'urgence 17/18 aux Comores ?",
        directAnswer:
          "Oui : Pajkom est une application web progressive (PWA) légère qui garde ses icônes en local et rend accessibles hors-ligne les numéros d'urgence essentiels des Comores.",
        answer:
          "Même sans réseau mobile ni Wi-Fi, la page Urgences 17/18 permet d'appeler directement la Police secours (17), les Pompiers / COSEP (18), le SAMU ainsi que l'Hôpital El-Maarouf (Moroni), l'Hôpital de Hombo (Mutsamudu) et l'Hôpital Régional de Fomboni.",
        cta: {
          label: "Consulter les numéros d'urgence 17/18",
          href: "/offline",
        },
      },
      {
        id: "annuaire-papier-boutique",
        question:
          "Où se procurer l'annuaire édition papier Pajkom et les articles officiels des Comores ?",
        directAnswer:
          "L'annuaire édition papier Pajkom arrive bientôt en vente auprès des librairies partenaires et des bureaux de la Poste aux Comores, ainsi qu'en précommande sur la Boutique officielle.",
        answer:
          "Sur la Boutique officielle Pajkom, vous pouvez dès maintenant vous inscrire pour être prévenu dès la sortie de l'annuaire physique et commander en francs comoriens (KMF) nos articles officiels : cartes postales des 4 îles, totebag, casquette brodée, tee-shirt, marque-page et stickers, avec retrait à Moroni, Mutsamudu, Fomboni ou envoi diaspora.",
        cta: {
          label: "Découvrir la Boutique officielle Pajkom",
          href: "/boutique",
        },
      },
    ],
  },
] as const;

export const ALL_FAQ_ITEMS: readonly FaqItem[] = FAQ_SECTIONS.flatMap(
  (section) => section.items,
);
