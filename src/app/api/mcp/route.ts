import { NextResponse, type NextRequest } from "next/server";
import {
  ISLANDS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  getSiteUrl,
} from "@/lib/constants";
import {
  getHomeData,
  getListingBySlug,
  searchListings,
} from "@/lib/queries/listings";
import {
  buildDirectoryUrl,
  VALID_ISLAND_CODES,
  VALID_LISTING_TYPES,
} from "@/lib/urls";
import type {
  IslandCode,
  ListingType,
  PublicListingWithRelations,
} from "@/types/database";

const PROTOCOL_VERSION = "2025-03-26";

const SERVER_INFO = {
  name: "pajkom-directory",
  title: SITE_TITLE,
  version: "1.0.0",
} as const;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id",
} as const;

interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint: boolean;
    destructiveHint: boolean;
    idempotentHint: boolean;
    openWorldHint: boolean;
  };
}

const TOOLS: readonly McpToolDefinition[] = [
  {
    name: "pajkom_search_listings",
    description:
      "Recherche en lecture seule des fiches publiées sur Pajkom (professionnels, petites annonces, entraide aux Comores et dans la diaspora). Retourne les fiches publiques correspondantes et leurs URLs canoniques.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        query: {
          type: "string",
          description:
            "Mot-clé de recherche (métier, service, ville, repère local, ex: 'plombier', 'Moroni', 'voiture').",
          maxLength: 80,
        },
        island: {
          type: "string",
          enum: ["ngazidja", "ndzuwani", "mwali", "diaspora"],
          description:
            "Filtre par île/zone : ngazidja (Grande Comore), ndzuwani (Anjouan), mwali (Mohéli), diaspora.",
        },
        type: {
          type: "string",
          enum: ["pro", "annonce", "entraide"],
          description:
            "Type de fiche : pro (professionnels/services), annonce (petites annonces), entraide (covoiturage, colis, solidarité).",
        },
        category: {
          type: "string",
          description:
            "Slug de catégorie optionnel (ex: 'artisans-batiment', 'sante-pharmacies', 'immobilier').",
          maxLength: 80,
        },
        verified_only: {
          type: "boolean",
          description: "Si true, retourne uniquement les fiches vérifiées.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 20,
          default: 10,
          description: "Nombre maximal de résultats (1 à 20, par défaut 10).",
        },
      },
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "pajkom_get_listing",
    description:
      "Récupère les informations publiques détaillées d'une fiche Pajkom à partir de son slug (sans données privées).",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["slug"],
      properties: {
        slug: {
          type: "string",
          minLength: 1,
          maxLength: 160,
          description: "Slug public de la fiche (issu de /fiche/<slug>).",
        },
      },
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "pajkom_get_directory_overview",
    description:
      "Retourne la présentation officielle de Pajkom, les îles couvertes, la liste des catégories avec leurs URLs canoniques et les statistiques publiques actuelles.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
] as const;

interface JsonRpcRequest {
  jsonrpc?: unknown;
  id?: string | number | null;
  method?: unknown;
  params?: unknown;
}

function jsonRpcOk(id: string | number | null, result: unknown) {
  return NextResponse.json(
    { jsonrpc: "2.0", id, result },
    {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": "no-store",
      },
    },
  );
}

function jsonRpcError(
  id: string | number | null,
  code: number,
  message: string,
  status = 200,
) {
  return NextResponse.json(
    { jsonrpc: "2.0", id, error: { code, message } },
    {
      status,
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": "no-store",
      },
    },
  );
}

function formatPublicListing(
  listing: PublicListingWithRelations,
  siteUrl: string,
) {
  return {
    slug: listing.slug,
    url: `${siteUrl}/fiche/${listing.slug}`,
    title: listing.title,
    type: listing.listing_type,
    category: {
      slug: listing.category.slug,
      name: listing.category.name_fr,
      url: `${siteUrl}/categorie/${listing.category.slug}`,
    },
    location: {
      island: listing.location.island,
      island_label: listing.location.island_label,
      city: listing.location.city,
      island_url: `${siteUrl}/iles/${listing.location.island}`,
    },
    landmark: listing.landmark,
    description: listing.description,
    price_kmf: listing.price_kmf,
    price_eur: listing.price_eur,
    price_currency: listing.price_currency,
    accepts_eur: listing.accepts_eur,
    has_whatsapp: listing.has_whatsapp,
    has_voice_note: Boolean(listing.audio_url),
    is_verified: listing.is_verified,
    contact_name: listing.contact_name,
    created_at: listing.created_at,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function executeTool(
  name: string,
  rawArgs: unknown,
): Promise<{
  content: Array<{ type: "text"; text: string }>;
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
}> {
  const siteUrl = getSiteUrl();
  const args = isRecord(rawArgs) ? rawArgs : {};

  if (name === "pajkom_search_listings") {
    const query =
      typeof args.query === "string" ? args.query.trim().slice(0, 80) : undefined;
    const rawIsland =
      typeof args.island === "string" ? args.island.trim().toLowerCase() : "";
    const island = VALID_ISLAND_CODES.has(rawIsland as IslandCode)
      ? (rawIsland as IslandCode)
      : undefined;
    const rawType =
      typeof args.type === "string" ? args.type.trim().toLowerCase() : "";
    const type = VALID_LISTING_TYPES.has(rawType as ListingType)
      ? (rawType as ListingType)
      : undefined;
    const category =
      typeof args.category === "string"
        ? args.category.trim().slice(0, 80) || undefined
        : undefined;
    const verified = args.verified_only === true ? true : undefined;
    const rawLimit =
      typeof args.limit === "number" && Number.isFinite(args.limit)
        ? Math.trunc(args.limit)
        : 10;
    const limit = Math.min(20, Math.max(1, rawLimit));

    const result = await searchListings({
      q: query,
      island,
      type,
      category,
      verified,
    });

    if (result.error) {
      return {
        isError: true,
        content: [{ type: "text", text: result.error }],
      };
    }

    const items = result.listings
      .slice(0, limit)
      .map((item) => formatPublicListing(item, siteUrl));
    const directoryUrl = `${siteUrl}${buildDirectoryUrl({
      q: query,
      island,
      type,
      category,
      verified,
    })}`;

    const structured = {
      total_matches: result.listings.length,
      returned: items.length,
      directory_url: directoryUrl,
      listings: items,
    };

    return {
      content: [{ type: "text", text: JSON.stringify(structured, null, 2) }],
      structuredContent: structured,
    };
  }

  if (name === "pajkom_get_listing") {
    const slug =
      typeof args.slug === "string" ? args.slug.trim().slice(0, 160) : "";
    if (!slug) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: "Le paramètre obligatoire 'slug' est manquant ou vide.",
          },
        ],
      };
    }

    const listing = await getListingBySlug(slug);
    if (!listing) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Aucune fiche publiée trouvée pour le slug '${slug}'.`,
          },
        ],
      };
    }

    const formatted = formatPublicListing(listing, siteUrl);
    return {
      content: [{ type: "text", text: JSON.stringify(formatted, null, 2) }],
      structuredContent: formatted,
    };
  }

  if (name === "pajkom_get_directory_overview") {
    const home = await getHomeData();
    const structured = {
      name: SITE_NAME,
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      canonical_url: siteUrl,
      contact_email: "bonjour@pajkom.com",
      currency: "KMF",
      calling_code: "+269",
      stats: home.stats,
      islands: ISLANDS.map((i) => ({
        code: i.code,
        label: i.label,
        url: `${siteUrl}/iles/${i.code}`,
      })),
      categories: home.categories.map((c) => ({
        slug: c.slug,
        name_fr: c.name_fr,
        listing_type: c.listing_type,
        url: `${siteUrl}/categorie/${c.slug}`,
      })),
      main_routes: {
        home: `${siteUrl}/`,
        pros: `${siteUrl}/pros`,
        annonces: `${siteUrl}/annonces`,
        entraide: `${siteUrl}/entraide`,
        publier: `${siteUrl}/publier`,
        plan_du_site: `${siteUrl}/plan-du-site`,
        llms_txt: `${siteUrl}/llms.txt`,
      },
    };

    return {
      content: [{ type: "text", text: JSON.stringify(structured, null, 2) }],
      structuredContent: structured,
    };
  }

  return {
    isError: true,
    content: [{ type: "text", text: `Outil MCP inconnu : '${name}'.` }],
  };
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export function GET() {
  const siteUrl = getSiteUrl();
  return NextResponse.json(
    {
      serverInfo: SERVER_INFO,
      protocolVersion: PROTOCOL_VERSION,
      transport: "streamable-http",
      endpoint: `${siteUrl}/api/mcp`,
      authentication: { required: false },
      capabilities: { tools: { listChanged: false } },
      tools: TOOLS.map((t) => ({ name: t.name, description: t.description })),
      documentationUrl: `${siteUrl}/llms.txt`,
      serverCardUrl: `${siteUrl}/.well-known/mcp/server-card.json`,
    },
    {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": "public, max-age=300, s-maxage=300",
      },
    },
  );
}

export async function POST(request: NextRequest) {
  let payload: JsonRpcRequest;
  try {
    payload = (await request.json()) as JsonRpcRequest;
  } catch {
    return jsonRpcError(null, -32700, "Parse error: invalid JSON body.", 400);
  }

  if (!isRecord(payload) || payload.jsonrpc !== "2.0" || typeof payload.method !== "string") {
    return jsonRpcError(
      null,
      -32600,
      "Invalid Request: expected JSON-RPC 2.0 object with string 'method'.",
      400,
    );
  }

  const id =
    typeof payload.id === "string" || typeof payload.id === "number"
      ? payload.id
      : null;

  switch (payload.method) {
    case "initialize":
      return jsonRpcOk(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: {
          tools: { listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions:
          "Serveur MCP public en lecture seule pour l'annuaire Pajkom des Comores (Ngazidja, Ndzuwani, Mwali et diaspora). Utilisez pajkom_search_listings, pajkom_get_listing ou pajkom_get_directory_overview.",
      });

    case "notifications/initialized":
      return new Response(null, { status: 202, headers: CORS_HEADERS });

    case "ping":
      return jsonRpcOk(id, {});

    case "tools/list":
      return jsonRpcOk(id, { tools: TOOLS });

    case "tools/call": {
      if (!isRecord(payload.params) || typeof payload.params.name !== "string") {
        return jsonRpcError(
          id,
          -32602,
          "Invalid params: 'params.name' (string) is required.",
        );
      }

      const toolResult = await executeTool(
        payload.params.name,
        payload.params.arguments,
      );
      return jsonRpcOk(id, toolResult);
    }

    default:
      return jsonRpcError(id, -32601, `Method not found: ${payload.method}`);
  }
}
