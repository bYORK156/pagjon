import type { Metadata } from "next";
import { getSiteUrl, ISLANDS, SITE_NAME } from "@/lib/constants";
import { buildDirectoryUrl } from "@/lib/urls";
import type { CategoryRow, IslandCode, ListingType, LocationRow } from "@/types/database";

export interface DirectoryMetaContext {
  q?: string;
  island?: IslandCode;
  city?: string;
  category?: string;
  type?: ListingType;
  verified?: boolean;
  categories?: CategoryRow[];
  locations?: LocationRow[];
}

export function buildDirectoryHeading(ctx: DirectoryMetaContext): {
  heading: string;
  subtitle: string;
} {
  const islandInfo = ctx.island
    ? ISLANDS.find((i) => i.code === ctx.island)
    : undefined;
  const cityName = ctx.city
    ? ctx.locations?.find((l) => l.slug === ctx.city)?.city
    : undefined;
  const categoryName = ctx.category
    ? ctx.categories?.find((c) => c.slug === ctx.category)?.name_fr
    : undefined;

  const placeSuffix = cityName
    ? ` à ${cityName}`
    : islandInfo
      ? ` — ${islandInfo.shortLabel}`
      : "";

  if (ctx.q) {
    return {
      heading: `Résultats pour « ${ctx.q} »${placeSuffix}`,
      subtitle:
        "Professionnels vérifiés, commerces, annonces et entraide aux Comores.",
    };
  }

  if (ctx.type === "pro") {
    return {
      heading: categoryName
        ? `${categoryName}${placeSuffix}`
        : `Professionnels & Services${placeSuffix}`,
      subtitle:
        "Artisans, médecins, commerces et prestataires aux Comores et dans la diaspora — contact direct WhatsApp & appel.",
    };
  }

  if (ctx.type === "annonce") {
    return {
      heading: categoryName
        ? `Annonces ${categoryName}${placeSuffix}`
        : `Petites annonces${placeSuffix}`,
      subtitle:
        "Immobilier, véhicules, emploi et bonnes affaires en KMF à Ngazidja, Ndzuwani, Mwali et dans la diaspora.",
    };
  }

  if (ctx.type === "entraide") {
    return {
      heading: `Entraide & Coups de main${placeSuffix}`,
      subtitle:
        "Trajets inter-villes, colis diaspora, services solidaires et demandes d'aide de la communauté comorienne.",
    };
  }

  if (categoryName) {
    return {
      heading: `${categoryName}${placeSuffix}`,
      subtitle: `Comparez les professionnels vérifiés et annonces en ${categoryName} aux Comores.`,
    };
  }

  if (islandInfo) {
    const islandHeading =
      islandInfo.code === "diaspora"
        ? "Annuaire & Services — Diaspora comorienne"
        : `Annuaire & Services — ${islandInfo.label}`;
    return {
      heading: cityName ? `Annuaire & Annonces — ${cityName}` : islandHeading,
      subtitle:
        islandInfo.code === "diaspora"
          ? "Professionnels vérifiés, petites annonces et entraide dans la diaspora comorienne (France, Mayotte, La Réunion)."
          : `Professionnels vérifiés, petites annonces et entraide à ${islandInfo.label}.`,
    };
  }

  if (ctx.verified) {
    return {
      heading: `Professionnels vérifiés${placeSuffix}`,
      subtitle:
        "Prestataires et commerces aux numéros contrôlés par l'équipe Pajkom.",
    };
  }

  return {
    heading: "Explorer l'annuaire des Comores",
    subtitle:
      "Comparez les professionnels vérifiés, petites annonces et offres d'entraide aux Comores et dans la diaspora.",
  };
}

export function buildDirectoryMetadata(ctx: DirectoryMetaContext): Metadata {
  const siteUrl = getSiteUrl();
  const islandInfo = ctx.island
    ? ISLANDS.find((i) => i.code === ctx.island)
    : undefined;
  const cityName = ctx.city
    ? ctx.locations?.find((l) => l.slug === ctx.city)?.city
    : undefined;
  const categoryName = ctx.category
    ? ctx.categories?.find((c) => c.slug === ctx.category)?.name_fr
    : undefined;

  const placeText = cityName
    ? `à ${cityName}`
    : islandInfo
      ? islandInfo.code === "diaspora"
        ? "dans la Diaspora comorienne"
        : `à ${islandInfo.label}`
      : "aux Comores";

  let title = "Explorer l'annuaire des Comores";
  let description =
    "Recherchez des professionnels vérifiés, commerces, petites annonces et offres d'entraide aux Comores (Ngazidja, Ndzuwani, Mwali) et dans la diaspora.";

  if (ctx.q) {
    title = `${ctx.q} ${placeText}`;
    description = `Résultats pour « ${ctx.q} » ${placeText} sur Pajkom : contact direct WhatsApp et téléphone (+269).`;
  } else if (ctx.type === "pro") {
    title = categoryName
      ? `${categoryName} — Pros ${placeText}`
      : `Professionnels & Services ${placeText}`;
    description = `Trouvez des artisans, commerces, médecins et prestataires vérifiés ${placeText} avec contact direct WhatsApp et appel sur Pajkom.`;
  } else if (ctx.type === "annonce") {
    title = categoryName
      ? `Petites annonces ${categoryName} ${placeText}`
      : `Petites annonces ${placeText}`;
    description = `Consultez les petites annonces gratuites ${placeText} (immobilier, véhicules, emploi, occasions en KMF) sur Pajkom.`;
  } else if (ctx.type === "entraide") {
    title = `Entraide & Coups de main ${placeText}`;
    description = `Entraide, covoiturage, trajets locaux et colis ${placeText} sur le réseau communautaire Pajkom.`;
  } else if (categoryName) {
    title = `${categoryName} ${placeText}`;
    description = `Annuaire ${categoryName} ${placeText} : trouvez un pro vérifié ou une annonce avec repère local et contact WhatsApp direct.`;
  } else if (islandInfo) {
    title = cityName
      ? `Annuaire & Annonces à ${cityName} (${islandInfo.shortLabel})`
      : islandInfo.code === "diaspora"
        ? "Annuaire & Services — Diaspora comorienne"
        : `Annuaire & Services à ${islandInfo.label}`;
    description = `Pages Jaunes, artisans vérifiés, commerces, petites annonces et entraide ${placeText} sur Pajkom.`;
  } else if (ctx.verified) {
    title = `Professionnels vérifiés ${placeText}`;
    description = `Sélection de professionnels vérifiés ${placeText} sur Pajkom : numéros contrôlés et contact WhatsApp immédiat.`;
  }

  const canonicalPath = buildDirectoryUrl({
    island: ctx.island,
    category: ctx.category,
    type: ctx.type,
  });
  const canonicalUrl = `${siteUrl}${canonicalPath}`;

  // Avoid indexing thin keyword-search result pages while indexing clean canonical hubs
  const isSearchQueryPage = Boolean(ctx.q);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: isSearchQueryPage ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      locale: "fr_KM",
      siteName: SITE_NAME,
      url: canonicalUrl,
      title: `${title} | ${SITE_NAME}`,
      description,
    },
  };
}
