import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DirectoryView } from "@/components/directory/DirectoryView";
import { buildDirectoryMetadata } from "@/lib/directory-metadata";
import { createClient } from "@/lib/supabase/server";
import { VALID_ISLAND_CODES } from "@/lib/urls";
import type { IslandCode, LocationRow } from "@/types/database";

export const dynamic = "force-dynamic";

interface IslandPageProps {
  params: Promise<{ island: string }>;
  searchParams: Promise<{
    q?: string;
    city?: string;
    verified?: string;
  }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: IslandPageProps): Promise<Metadata> {
  const { island } = await params;
  if (!VALID_ISLAND_CODES.has(island as IslandCode)) {
    return { title: "Zone introuvable" };
  }

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : undefined;
  const city = typeof sp.city === "string" ? sp.city.trim() : undefined;
  const verified = sp.verified === "1" || sp.verified === "true";

  let locations: LocationRow[] = [];
  if (city) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("locations")
      .select("id, island, island_label, city, slug");
    locations = (data ?? []) as LocationRow[];
  }

  return buildDirectoryMetadata({
    island: island as IslandCode,
    q,
    city,
    verified,
    locations,
  });
}

export default async function IslandPage({
  params,
  searchParams,
}: IslandPageProps) {
  const { island } = await params;
  if (!VALID_ISLAND_CODES.has(island as IslandCode)) {
    notFound();
  }

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const city = typeof sp.city === "string" ? sp.city.trim() : "";
  const verified = sp.verified === "1" || sp.verified === "true";

  return (
    <DirectoryView
      island={island as IslandCode}
      q={q}
      city={city}
      verified={verified}
    />
  );
}
