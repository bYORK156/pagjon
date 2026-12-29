import type { IslandCode, ListingType } from "@/types/database";

export interface GeoBlock {
  title: string;
  summary: string;
  highlights: readonly string[];
  faqs: ReadonlyArray<{ question: string; answer: string }>;
}

const ISLAND_GEO: Record<IslandCode, GeoBlock> = {
  ngazidja: {
    title: "Guide pratique — Grande Comore (Ngazidja)",
    summary:
      "Pajkom recense les professionnels, artisans, commerces, taxis, pharmacies et petites annonces à Moroni, Mitsamiouli, Foumbouni, Iconi, Mbeni, Itsandra et dans toute la Grande Comore (Ngazidja). Chaque fiche précise un repère local clair (mosquée, station, marché Volo-Volo) et permet le contact direct par appel (+269) ou WhatsApp.",
    highlights: [
      "Villes couvertes : Moroni, Mitsamiouli, Foumbouni, Iconi, Mbeni, Itsandra, Hahaya, Dembeni",
      "Indicatif téléphonique local : +269 (7 chiffres)",
      "Publication gratuite en moins de 2 minutes avec repère visuel et note vocale 30 s",
    ],
    faqs: [
      {
        question: "Comment trouver un artisan ou service fiable à Moroni (Ngazidja) ?",
        answer:
          "Filtrez les fiches de Grande Comore par métier ou activez le filtre « Pros vérifiés » sur Pajkom pour contacter directement un prestataire contrôlé via WhatsApp ou téléphone (+269).",
      },
      {
        question: "Faut-il créer un compte pour contacter un professionnel à Ngazidja ?",
        answer:
          "Non, la consultation et la mise en relation sur Pajkom sont 100 % gratuites et sans inscription obligatoire.",
      },
    ],
  },
  ndzuwani: {
    title: "Guide pratique — Anjouan (Ndzuwani)",
    summary:
      "Retrouvez sur Pajkom les artisans, mécaniciens, commerces, transports, offres immobilières et services d'entraide à Mutsamudu, Domoni, Ouani, Sima, Pomoni, Mirontsy et dans toute l'île d'Anjouan (Ndzuwani), avec contact direct WhatsApp et repères de quartier.",
    highlights: [
      "Villes couvertes : Mutsamudu, Domoni, Ouani, Sima, Pomoni, Mirontsy, Koni-Djodjo, Mrémani",
      "Accès rapide sur mobile 3G/4G avec numéros d'urgence accessibles hors-ligne",
      "Annonces gratuites en Francs Comoriens (KMF) et fiches pros vérifiées",
    ],
    faqs: [
      {
        question: "Quelles villes d'Anjouan (Ndzuwani) sont disponibles sur Pajkom ?",
        answer:
          "Pajkom couvre Mutsamudu, Domoni, Ouani, Sima, Pomoni, Mirontsy, Koni-Djodjo, Bambao Mtsanga, Mrémani et Adda-Douéni.",
      },
      {
        question: "Comment inscrire son commerce ou atelier à Mutsamudu ou Domoni ?",
        answer:
          "Cliquez sur « Publier » sur Pajkom (gratuit, sans mot de passe) ou envoyez un message vocal de 30 secondes en français ou en shikomori.",
      },
    ],
  },
  mwali: {
    title: "Guide pratique — Mohéli (Mwali)",
    summary:
      "L'annuaire Pajkom référence les professionnels de proximité, installateurs solaires, hébergements, taxis, locations et coups de main à Fomboni, Nioumachoi, Hoani, Wanani, Djoiezi, Miringoni et Itsamia sur l'île de Mohéli (Mwali).",
    highlights: [
      "Villes couvertes : Fomboni, Nioumachoi, Hoani, Wanani, Djoiezi, Miringoni, Itsamia",
      "Contact immédiat par appel (+269) ou WhatsApp sans intermédiaire",
      "Repères locaux précis pour se situer facilement sur l'île",
    ],
    faqs: [
      {
        question: "Comment contacter un prestataire ou louer un logement à Fomboni (Mohéli) ?",
        answer:
          "Ouvrez la fiche souhaitée sur Pajkom pour consulter le repère local, écouter l'éventuelle présentation vocale et appeler ou écrire sur WhatsApp en un clic.",
      },
      {
        question: "Puis-je modifier ou retirer mon annonce à Mohéli sans compte ?",
        answer:
          "Oui : chaque publication génère un lien personnel secret (/gerer/...) permettant de modifier le tarif, marquer l'annonce comme vendue ou la supprimer à tout moment.",
      },
    ],
  },
  diaspora: {
    title: "Guide pratique — Diaspora comorienne",
    summary:
      "Pajkom relie la diaspora comorienne (Marseille, Paris / Île-de-France, Lyon, Toulouse, Mayotte, La Réunion) aux Comores : envois de colis, prestataires de confiance pour vos proches au pays, entraide communautaire et commerces diaspora.",
    highlights: [
      "Zones couvertes : France (Marseille, Paris, Lyon, Toulouse), Mayotte (Mamoudzou), La Réunion",
      "Indicatifs pris en charge : +33, +262 et +269 avec liens WhatsApp directs",
      "Idéal pour trouver un artisan vérifié au pays ou partager un trajet / colis",
    ],
    faqs: [
      {
        question: "Comment trouver un prestataire fiable aux Comores depuis la France ou Mayotte ?",
        answer:
          "Consultez les fiches « Pros vérifiés » par île (Ngazidja, Ndzuwani, Mwali) sur Pajkom et échangez directement sur WhatsApp avant toute intervention.",
      },
      {
        question: "Comment proposer un transport de colis France → Comores sur Pajkom ?",
        answer:
          "Publiez gratuitement dans la rubrique Entraide en sélectionnant la zone Diaspora (Marseille, Paris, Lyon…) et indiquez votre date de départ.",
      },
    ],
  },
};

const TYPE_GEO: Record<ListingType, GeoBlock> = {
  pro: {
    title: "Annuaire des professionnels & artisans aux Comores",
    summary:
      "Les Pages Jaunes numériques de Pajkom regroupent les artisans du bâtiment, professionnels de santé, taxis, boutiques, restaurants, prestataires mariage et services administratifs à Ngazidja, Ndzuwani, Mwali et dans la diaspora.",
    highlights: [
      "Fiches permanentes avec repère local, photos WebP et note vocale 30 s",
      "Badge « Pro vérifié » attribué après contrôle du numéro",
      "Contact direct par WhatsApp ou téléphone (+269), zéro commission",
    ],
    faqs: [
      {
        question: "Comment obtenir le badge « Pro vérifié » sur Pajkom ?",
        answer:
          "Publiez votre fiche professionnelle gratuitement puis l'équipe de modération Pajkom vérifie vos coordonnées avant d'activer le badge officiel.",
      },
      {
        question: "Quels métiers sont référencés dans l'annuaire Pajkom ?",
        answer:
          "Artisans & bâtiment, santé & bien-être, transports & taxi, commerces, restauration & hôtels, services administratifs, éducation, mariage et construction.",
      },
    ],
  },
  annonce: {
    title: "Petites annonces gratuites aux Comores (KMF)",
    summary:
      "Achetez, vendez ou louez facilement aux Comores : appartements, villas et terrains, voitures 4x4 et scooters, offres d'emploi, téléphones et matériel neuf ou d'occasion avec tarifs transparents en Francs Comoriens (KMF).",
    highlights: [
      "100 % gratuit pour publier et consulter sur les 3 îles et la diaspora",
      "Photos compressées automatiquement en WebP pour charger vite en 3G",
      "Statut modifiable en 1 clic (« Vendu / Indisponible ») via votre lien privé",
    ],
    faqs: [
      {
        question: "Combien coûte la publication d'une petite annonce sur Pajkom ?",
        answer:
          "La publication d'une annonce sur Pajkom est entièrement gratuite et sans frais cachés.",
      },
      {
        question: "Comment marquer une annonce comme vendue ?",
        answer:
          "Ouvrez le lien personnel reçu après publication pour archiver votre annonce en un clic ou la supprimer définitivement.",
      },
    ],
  },
  entraide: {
    title: "Réseau d'entraide, trajets & colis Comores — Diaspora",
    summary:
      "La rubrique Entraide de Pajkom centralise les coups de main du quotidien aux Comores et dans la diaspora : places de covoiturage inter-villes, envois de colis France / Mayotte / Réunion → Comores et demandes de services solidaires.",
    highlights: [
      "Information durable et filtrable par île (contrairement aux groupes WhatsApp saturés)",
      "Partage en 1 clic dans vos groupes et statuts WhatsApp",
      "Signalement communautaire pour garder des annonces fiables et à jour",
    ],
    faqs: [
      {
        question: "Que peut-on publier dans la rubrique Entraide de Pajkom ?",
        answer:
          "Des trajets ou covoiturages entre villes, des disponibilités de bagages/colis entre la diaspora et les Comores, ou toute demande de coup de main local.",
      },
      {
        question: "Comment partager une demande d'entraide sur WhatsApp ?",
        answer:
          "Chaque fiche dispose d'un bouton « Partager » qui génère un lien propre avec aperçu pour les groupes WhatsApp et Facebook.",
      },
    ],
  },
};

export function getDirectoryGeoBlock(params: {
  type?: ListingType;
  island?: IslandCode;
  categoryName?: string;
}): GeoBlock | null {
  if (params.island && !params.type && !params.categoryName) {
    return ISLAND_GEO[params.island];
  }
  if (params.type && !params.island && !params.categoryName) {
    return TYPE_GEO[params.type];
  }
  if (params.categoryName) {
    return {
      title: `${params.categoryName} aux Comores — Guide Pajkom`,
      summary: `Trouvez et comparez les fiches ${params.categoryName} disponibles en Grande Comore (Ngazidja), à Anjouan (Ndzuwani), à Mohéli (Mwali) et dans la diaspora. Chaque fiche Pajkom affiche la ville, un repère local concret et un accès direct par WhatsApp ou téléphone (+269).`,
      highlights: [
        `Sélection dédiée à la catégorie ${params.categoryName}`,
        "Filtrage instantané par île, ville et statut « Pros vérifiés »",
        "Inscription gratuite pour tout prestataire ou particulier en 1 minute",
      ],
      faqs: [
        {
          question: `Comment référencer son activité en ${params.categoryName} sur Pajkom ?`,
          answer: `Rendez-vous sur la page Publier, sélectionnez la catégorie « ${params.categoryName} », indiquez votre ville, un repère local et votre numéro WhatsApp ou téléphone.`,
        },
        {
          question: `Comment contacter un prestataire ${params.categoryName} sur Pajkom ?`,
          answer:
            "Cliquez directement sur le bouton WhatsApp ou Appeler depuis la liste ou la fiche détaillée : la mise en relation est immédiate et gratuite.",
        },
      ],
    };
  }
  return null;
}
