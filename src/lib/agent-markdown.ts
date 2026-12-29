import {
  DEFAULT_SITE_URL,
  ISLANDS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  getSiteUrl,
} from "@/lib/constants";

export const AGENT_LINK_HEADER =
  '</llms.txt>; rel="describedby"; type="text/markdown", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"';

function parseMediaQ(acceptHeader: string, targetMime: string): number | null {
  const parts = acceptHeader.split(",");
  let best: number | null = null;

  for (const part of parts) {
    const segments = part
      .split(";")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (segments.length === 0) continue;

    if (segments[0] !== targetMime) continue;

    let q = 1;
    for (const seg of segments.slice(1)) {
      if (seg.startsWith("q=")) {
        const parsed = Number.parseFloat(seg.slice(2));
        if (!Number.isNaN(parsed)) {
          q = Math.max(0, Math.min(1, parsed));
        }
      }
    }

    if (best === null || q > best) {
      best = q;
    }
  }

  return best;
}

/**
 * RFC 9110 content negotiation helper.
 * Returns true only when the client explicitly asks for `text/markdown`
 * with a quality factor strictly greater than 0 and >= `text/html`.
 * Standard browsers (`text/html,...,*\/*`) always return false.
 */
export function wantsMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  const lower = acceptHeader.toLowerCase();
  if (!lower.includes("text/markdown")) return false;

  const mdQ = parseMediaQ(lower, "text/markdown");
  if (mdQ === null || mdQ <= 0) return false;

  const htmlQ = parseMediaQ(lower, "text/html");
  if (htmlQ === null) return true;

  return mdQ >= htmlQ;
}

export function buildHomeMarkdown(siteUrlInput?: string): string {
  const siteUrl = (siteUrlInput || getSiteUrl() || DEFAULT_SITE_URL).replace(
    /\/+$/,
    "",
  );

  const islandLines = ISLANDS.map(
    (island) => `- [${island.label}](${siteUrl}/iles/${island.code})`,
  ).join("\n");

  return `# ${SITE_TITLE}

> ${SITE_DESCRIPTION}. Annuaire numérique gratuit, petites annonces locales en Franc Comorien (KMF) et réseau d'entraide entre les Comores (Ngazidja, Ndzuwani, Mwali) et la diaspora comorienne (France, Mayotte, La Réunion).

## Identité officielle
- **Nom :** ${SITE_NAME}
- **URL canonique :** ${siteUrl}
- **Contact :** bonjour@pajkom.com
- **Devise locale :** Franc Comorien (KMF)
- **Indicatif local :** +269 (et +33 / +262 pour la diaspora)
- **Accès :** 100 % gratuit, sans compte obligatoire, contact direct par appel ou WhatsApp (+269), repères locaux et notes vocales de 30s (français ou shikomori).

## Rubriques principales
- [Professionnels & Services](${siteUrl}/pros) — Artisans, médecins, commerces, taxis et prestataires vérifiés.
- [Petites Annonces](${siteUrl}/annonces) — Immobilier, véhicules, emploi et bonnes affaires en KMF.
- [Entraide & Coups de main](${siteUrl}/entraide) — Covoiturage, colis diaspora ↔ Comores et solidarité.
- [Publier une fiche gratuite](${siteUrl}/publier) — Dépôt express en 3 étapes sans création de compte.
- [Recherche multi-filtres](${siteUrl}/explorer) — Filtrage par mot-clé, île, ville et catégorie.
- [Plan du site complet](${siteUrl}/plan-du-site) — Index humain de toutes les rubriques.

## Îles & Diaspora couvertes
${islandLines}

## Ressources & Découverte IA
- [Guide LLM structuré (/llms.txt)](${siteUrl}/llms.txt)
- [MCP Server Card](${siteUrl}/.well-known/mcp/server-card.json)
- [Endpoint MCP lecture seule](${siteUrl}/api/mcp)
- [Blog & Guides locaux](${siteUrl}/blog)
- [FAQ](${siteUrl}/faq)
- [Qui sommes-nous](${siteUrl}/qui-sommes-nous)
- [Contact](${siteUrl}/contact)
- [Sitemap XML](${siteUrl}/sitemap.xml)
`;
}
