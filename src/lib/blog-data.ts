export type BlogCategory = "culture" | "artisans" | "pros" | "entreprises";

export interface RelatedPro {
  badge: string;
  name: string;
  desc: string;
  featured: boolean;
  href: string;
}

export interface BlogArticle {
  slug: string;
  category: BlogCategory;
  categoryLabel: string;
  cardTag: string;
  cardTagClass: string;
  articleBadge: string;
  locationLabel: string;
  dateShort: string;
  dateLong: string;
  datetime: string;
  title: string;
  cardTitle: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  tldr: string;
  facts: readonly string[];
  paragraphs: readonly string[];
  entities: readonly string[];
  spatialCoverage: string;
  keywords: readonly string[];
  relatedPros: readonly RelatedPro[];
  isFeatured?: boolean;
}

export const BLOG_ARTICLES: readonly BlogArticle[] = [
  {
    slug: "ylang-ylang-anjouan-cooperatives-locales",
    category: "culture",
    categoryLabel: "Culture",
    cardTag: "À la une · Culture",
    cardTagClass: "bg-sun-gold text-charcoal-deep",
    articleBadge: "Culture · Ndzuwani",
    locationLabel: "Ndzuwani · Mutsamudu",
    dateShort: "26 déc. 2026 · 4 min",
    dateLong: "26 déc. 2026 · 4 min de lecture",
    datetime: "2026-12-26",
    title:
      "Ylang-ylang d'Anjouan : la récolte de fin d'année booste les coopératives locales",
    cardTitle:
      "Ylang-ylang d'Anjouan : la récolte de fin d'année booste les coopératives locales",
    excerpt:
      "En bref : à Mutsamudu et Bambao, plus de 40 distilleries familiales d'ylang-ylang vendent et expédient directement via Pajkom sans intermédiaires.",
    image: "/images/blog_ylang_anjouan.jpg",
    imageAlt:
      "Récolte d'ylang-ylang à Mutsamudu et Bambao, Anjouan (Comores)",
    tldr: "À Mutsamudu et Bambao (Ndzuwani), plus de 40 distilleries familiales d'ylang-ylang utilisent Pajkom pour relier directement producteurs, transporteurs et acheteurs sans intermédiaires.",
    facts: [
      "Zone couverte : Mutsamudu et hauteurs de Bambao (Anjouan).",
      "Volume : plus de 40 distilleries familiales organisées en coopératives.",
      "Canal direct : mise en relation logistique et commerciale via Pajkom.",
    ],
    paragraphs: [
      "À Mutsamudu et dans les hauteurs de Bambao, la cueillette matinale des fleurs d'ylang-ylang mobilise plus de 40 distilleries familiales. Grâce à une meilleure organisation en coopératives et à la mise en relation directe via Pajkom, les producteurs trouvent plus facilement des transporteurs et des acheteurs locaux sans intermédiaires.",
      "Chaque matin, les lots distillés sont référencés avec leur disponibilité en litres et les coordonnées WhatsApp des responsables de coopérative, ce qui accélère les commandes depuis Moroni et la diaspora.",
    ],
    entities: [
      "Ylang-ylang",
      "Anjouan (Ndzuwani)",
      "Mutsamudu",
      "Coopératives agricoles",
    ],
    spatialCoverage: "Mutsamudu, Anjouan, Comores",
    keywords: [
      "ylang-ylang Anjouan",
      "coopératives Comores",
      "distilleries Mutsamudu",
      "Pajkom",
    ],
    relatedPros: [
      {
        badge: "Vérifié · Ndzuwani",
        name: "Coopérative Ylang Bambao",
        desc: "Distillation & livraison Mutsamudu",
        featured: true,
        href: "/explorer?island=ndzuwani&type=pro",
      },
      {
        badge: "Transport · Anjouan",
        name: "Transport Express Mutsamudu",
        desc: "Fret inter-îles & port",
        featured: false,
        href: "/explorer?island=ndzuwani&category=transports-taxi",
      },
    ],
    isFeatured: true,
  },
  {
    slug: "menuisiers-moroni-devis-whatsapp",
    category: "artisans",
    categoryLabel: "Artisans",
    cardTag: "Artisans",
    cardTagClass: "bg-sun-gold-soft text-charcoal-deep",
    articleBadge: "Artisans · Ngazidja",
    locationLabel: "Ngazidja · Moroni",
    dateShort: "23 déc. 2026 · 3 min",
    dateLong: "23 déc. 2026 · 3 min de lecture",
    datetime: "2026-12-23",
    title:
      "Savoir-faire : comment les menuisiers de Moroni se forment aux commandes WhatsApp",
    cardTitle:
      "Savoir-faire : les menuisiers de Moroni adoptent les devis WhatsApp",
    excerpt:
      "En bref : à Coulée et Zilimadjou, les menuisiers envoient des devis vocaux en shikomori avec tarifs en KMF pour répondre deux fois plus vite.",
    image: "/images/blog_artisan_moroni.jpg",
    imageAlt: "Atelier de menuiserie et ébénisterie à Moroni, Grande Comore",
    tldr: "Les menuisiers de Coulée et Zilimadjou à Moroni répondent deux fois plus vite aux clients grâce aux devis vocaux en shikomori avec photos et tarifs en KMF.",
    facts: [
      "Quartiers : Coulée et Zilimadjou à Moroni (Ngazidja).",
      "Format : photos d'atelier + message vocal de 30 s sur WhatsApp.",
      "Transparence : confirmation rapide des mesures, tarifs en KMF et délais.",
    ],
    paragraphs: [
      "Dans les quartiers de Coulée et Zilimadjou, une nouvelle génération d'ébénistes et menuisiers combine travail du bois traditionnel et outils numériques simples.",
      "En envoyant des photos et un vocal de 30 secondes sur WhatsApp via leur fiche Pajkom, ils confirment mesures, tarifs en KMF et délais de livraison en quelques minutes.",
    ],
    entities: [
      "Menuiserie Moroni",
      "Ngazidja",
      "Shikomori",
      "Devis WhatsApp",
    ],
    spatialCoverage: "Moroni, Grande Comore, Comores",
    keywords: [
      "menuisier Moroni",
      "artisan Ngazidja",
      "devis WhatsApp shikomori",
      "tarifs KMF",
    ],
    relatedPros: [
      {
        badge: "Vérifié · Ngazidja",
        name: "Atelier Bois Zilimadjou",
        desc: "Portes, lits & meubles sur mesure",
        featured: true,
        href: "/explorer?island=ngazidja&category=artisans-batiment",
      },
      {
        badge: "Artisan · Moroni",
        name: "Menuiserie Coulée Pro",
        desc: "Devis vocal WhatsApp en 15 min",
        featured: false,
        href: "/explorer?island=ngazidja&type=pro",
      },
    ],
  },
  {
    slug: "energie-solaire-moheli-fomboni",
    category: "pros",
    categoryLabel: "Pros",
    cardTag: "Pros · Énergie",
    cardTagClass: "bg-surface-variant text-surface-variant-text",
    articleBadge: "Pros · Mwali",
    locationLabel: "Mwali · Fomboni",
    dateShort: "19 déc. 2026 · 5 min",
    dateLong: "19 déc. 2026 · 5 min de lecture",
    datetime: "2026-12-19",
    title:
      "Énergie solaire à Mohéli : trois installateurs locaux équipent les commerces du port",
    cardTitle:
      "Énergie solaire à Mohéli : trois installateurs équipent le port",
    excerpt:
      "En bref : à Fomboni, trois équipes certifiées installent panneaux et batteries pour sécuriser chambres froides et boutiques de proximité.",
    image: "/images/plumber_moroni.jpg",
    imageAlt: "Installateur d'énergie solaire à Fomboni, Mohéli",
    tldr: "À Fomboni (Mwali), trois équipes d'installateurs solaires certifiés équipent chambres froides et commerces du port pour garantir la continuité électrique.",
    facts: [
      "Localisation : Port de Fomboni (Mohéli / Mwali).",
      "Cible : pêcheurs, épiceries, chambres froides et ateliers.",
      "Impact : autonomie énergétique durable et réduction des coupures.",
    ],
    paragraphs: [
      "À Fomboni, trois équipes d'électriciens et installateurs solaires répertoriées sur Pajkom accompagnent les pêcheurs, épiceries et ateliers dans l'installation de panneaux et batteries durables.",
      "Les commerçants peuvent comparer les interventions disponibles sur l'île et contacter directement un technicien vérifié en cas de maintenance urgente.",
    ],
    entities: [
      "Énergie solaire",
      "Mohéli (Mwali)",
      "Fomboni",
      "Électriciens certifiés",
    ],
    spatialCoverage: "Fomboni, Mohéli, Comores",
    keywords: [
      "énergie solaire Mohéli",
      "électricien Fomboni",
      "installateur solaire Comores",
    ],
    relatedPros: [
      {
        badge: "Vérifié · Mwali",
        name: "Mwali Solaire Services",
        desc: "Panneaux, onduleurs & batteries Fomboni",
        featured: true,
        href: "/explorer?island=mwali&type=pro",
      },
      {
        badge: "Électricité · Port",
        name: "Techni-Froid Fomboni",
        desc: "Maintenance chambres froides",
        featured: false,
        href: "/explorer?island=mwali&category=artisans-batiment",
      },
    ],
  },
  {
    slug: "volo-volo-numerique-annuaire-vocal",
    category: "entreprises",
    categoryLabel: "Entreprises",
    cardTag: "Entreprises",
    cardTagClass: "bg-sun-gold-soft text-charcoal-deep",
    articleBadge: "Entreprises · Volo-Volo",
    locationLabel: "Ngazidja · Volo-Volo",
    dateShort: "15 déc. 2026 · 3 min",
    dateLong: "15 déc. 2026 · 3 min de lecture",
    datetime: "2026-12-15",
    title:
      "Volo-Volo numérique : les commerçantes du grand marché adoptent l'annuaire vocal",
    cardTitle:
      "Volo-Volo numérique : les commerçantes adoptent l'annuaire vocal",
    excerpt:
      "En bref : avec un vocal de 30 secondes sur Pajkom, les étals d'épices et tissus de Volo-Volo touchent aussi les familles de la diaspora.",
    image: "/images/garage_salim.jpg",
    imageAlt: "Commerces et services locaux au marché de Volo-Volo, Moroni",
    tldr: "Au grand marché de Volo-Volo à Moroni, un vocal de 30 secondes sur Pajkom suffit aux vendeuses d'épices et tissus pour recevoir des commandes locales et de la diaspora.",
    facts: [
      "Marché : Volo-Volo, Moroni (Grande Comore).",
      "Produits : épices, vanille des Comores et tissus traditionnels.",
      "Clients : acheteurs locaux et diaspora en France ou à La Réunion.",
    ],
    paragraphs: [
      "Pas besoin de longs formulaires : au marché de Volo-Volo, les vendeuses d'épices, vanille et tissus publient leur fiche sur Pajkom par simple message vocal.",
      "Les familles de la diaspora en France ou à La Réunion peuvent ainsi commander directement pour leurs proches aux Comores avec retrait ou livraison locale.",
    ],
    entities: [
      "Marché Volo-Volo",
      "Annuaire vocal",
      "Diaspora comorienne",
      "Vanille & épices",
    ],
    spatialCoverage: "Marché Volo-Volo, Moroni, Comores",
    keywords: [
      "marché Volo-Volo",
      "annuaire vocal Comores",
      "commerce diaspora comorienne",
    ],
    relatedPros: [
      {
        badge: "Vérifié · Volo-Volo",
        name: "Étal Vanille & Épices Halima",
        desc: "Commande directe WhatsApp & diaspora",
        featured: true,
        href: "/explorer?island=ngazidja&category=commerces-boutiques",
      },
      {
        badge: "Commerce · Moroni",
        name: "Tissus & Shiromani Volo-Volo",
        desc: "Livraison Ngazidja & colis",
        featured: false,
        href: "/explorer?island=diaspora&type=entraide",
      },
    ],
  },
] as const;

export const BLOG_FAQ_ITEMS = [
  {
    question:
      "Comment trouver un artisan ou un professionnel vérifié aux Comores ?",
    answer:
      "Sur Pajkom, les fiches sont classées par île (Ngazidja, Ndzuwani, Mwali, Maore) et par métier avec contact direct WhatsApp et tarifs indicatifs en KMF.",
  },
  {
    question:
      "Comment publier une fiche sur Pajkom sans formulaire ?",
    answer:
      "Il suffit d'envoyer un message vocal de 30 secondes sur WhatsApp à Pajkom en français ou en shikomori : la fiche est publiée rapidement avec votre numéro local.",
  },
] as const;

export function getBlogArticleBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((article) => article.slug === slug);
}
