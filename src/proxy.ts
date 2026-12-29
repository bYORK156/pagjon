import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  AGENT_LINK_HEADER,
  buildHomeMarkdown,
  wantsMarkdown,
} from "@/lib/agent-markdown";
import { getSiteUrl } from "@/lib/constants";
import {
  buildDirectoryUrl,
  VALID_ISLAND_CODES,
  VALID_LISTING_TYPES,
} from "@/lib/urls";
import type { IslandCode, ListingType } from "@/types/database";

/**
 * Next.js 16 Proxy:
 * 1. On `/`: honors `Accept: text/markdown` content negotiation for AI agents
 *    (always setting `Vary: Accept` + `Link` discovery headers; zero DB latency).
 * 2. On `/explorer`: issues true HTTP 301 permanent redirects for legacy filter URLs
 *    (`/explorer?type=annonce` -> `/annonces`, `/explorer?island=ngazidja` -> `/iles/ngazidja`, etc.).
 * 3. On `/admin`: refreshes Supabase Auth session cookies.
 * Zero latency added to `/pros`, `/annonces`, `/entraide`, `/iles/*`, `/categorie/*`, `/fiche/*`.
 */
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname === "/") {
    if (
      searchParams.has("code") ||
      (searchParams.has("token_hash") && searchParams.has("type"))
    ) {
      const callbackUrl = new URL("/auth/callback", request.url);
      searchParams.forEach((value, key) => {
        callbackUrl.searchParams.set(key, value);
      });
      if (!callbackUrl.searchParams.has("next")) {
        callbackUrl.searchParams.set("next", "/admin/reset-password");
      }
      return NextResponse.redirect(callbackUrl);
    }

    if (wantsMarkdown(request.headers.get("accept"))) {
      const markdown = buildHomeMarkdown(getSiteUrl());
      return new NextResponse(markdown, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          Vary: "Accept",
          Link: AGENT_LINK_HEADER,
          "Cache-Control": "public, max-age=300, s-maxage=600",
        },
      });
    }

    const htmlResponse = NextResponse.next();
    htmlResponse.headers.set("Vary", "Accept");
    return htmlResponse;
  }

  if (pathname === "/explorer") {
    const rawType = searchParams.get("type")?.trim() ?? "";
    const rawCategory = searchParams.get("category")?.trim() ?? "";
    const rawIsland = searchParams.get("island")?.trim() ?? "";
    const rawCity = searchParams.get("city")?.trim() ?? "";
    const rawQ = searchParams.get("q")?.trim() ?? "";
    const verified =
      searchParams.get("verified") === "1" ||
      searchParams.get("verified") === "true";

    const type = VALID_LISTING_TYPES.has(rawType as ListingType)
      ? (rawType as ListingType)
      : undefined;
    const island = VALID_ISLAND_CODES.has(rawIsland as IslandCode)
      ? (rawIsland as IslandCode)
      : undefined;

    if (type || rawCategory || island) {
      const targetPath = buildDirectoryUrl({
        type,
        category: rawCategory || undefined,
        island,
        city: rawCity || undefined,
        q: rawQ || undefined,
        verified,
      });

      if (!targetPath.startsWith("/explorer")) {
        const destination = new URL(targetPath, request.url);
        return NextResponse.redirect(destination, 301);
      }
    }

    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Refreshes the auth token if expired so Server Components under /admin stay authenticated
  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: ["/", "/admin", "/admin/:path*", "/explorer"],
};
