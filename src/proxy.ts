import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  buildDirectoryUrl,
  VALID_ISLAND_CODES,
  VALID_LISTING_TYPES,
} from "@/lib/urls";
import type { IslandCode, ListingType } from "@/types/database";

/**
 * Next.js 16 Proxy:
 * 1. On `/explorer`: issues true HTTP 301 permanent redirects for legacy filter URLs
 *    (`/explorer?type=annonce` -> `/annonces`, `/explorer?island=ngazidja` -> `/iles/ngazidja`, etc.).
 * 2. On `/admin`: refreshes Supabase Auth session cookies.
 * Zero latency added to `/`, `/pros`, `/annonces`, `/entraide`, `/iles/*`, `/categorie/*`, `/fiche/*`.
 */
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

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
  matcher: ["/admin", "/admin/:path*", "/explorer"],
};
