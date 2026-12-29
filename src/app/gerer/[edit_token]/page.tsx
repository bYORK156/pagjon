import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ManageListingForm } from "@/components/publish/ManageListingForm";
import { ISLANDS } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gérer ma fiche",
  description: "Modifiez ou supprimez votre fiche Pajkom sans mot de passe.",
  robots: { index: false, follow: false },
};

interface ManageListingPageProps {
  params: Promise<{ edit_token: string }>;
}

export default async function ManageListingPage({
  params,
}: ManageListingPageProps) {
  const { edit_token: editToken } = await params;

  if (!/^[a-f0-9]{16,64}$/.test(editToken)) {
    notFound();
  }

  let listingData = null;
  let locationCity = "";
  let islandShort = "";

  try {
    const admin = createAdminClient();
    let { data, error } = await admin
      .from("listings")
      .select(
        "slug, listing_type, title, description, price_kmf, price_currency, price_eur, accepts_eur, landmark, phone_number, has_whatsapp, image_urls, audio_url, status, expires_at, location_id",
      )
      .eq("edit_token", editToken)
      .maybeSingle();

    if (error && (error.code === "42703" || error.code === "PGRST204")) {
      const fallback = await admin
        .from("listings")
        .select(
          "slug, listing_type, title, description, price_kmf, landmark, phone_number, has_whatsapp, image_urls, audio_url, status, location_id",
        )
        .eq("edit_token", editToken)
        .maybeSingle();
      data = fallback.data
        ? {
            ...fallback.data,
            price_currency: "KMF" as const,
            price_eur: null,
            accepts_eur: false,
            expires_at: null,
          }
        : null;
      error = fallback.error;
    }

    if (data && !error) {
      const { data: loc } = await admin
        .from("locations")
        .select("island, city")
        .eq("id", data.location_id)
        .maybeSingle();

      locationCity = loc?.city ?? "";
      islandShort =
        ISLANDS.find((i) => i.code === loc?.island)?.shortLabel ?? "";
      listingData = data;
    }
  } catch {
    listingData = null;
  }

  if (!listingData) {
    notFound();
  }

  return (
    <ManageListingForm
      editToken={editToken}
      initial={{
        slug: listingData.slug,
        listing_type: listingData.listing_type,
        title: listingData.title,
        description: listingData.description,
        price_kmf: listingData.price_kmf,
        price_currency: listingData.price_currency ?? "KMF",
        price_eur:
          listingData.price_eur !== null && listingData.price_eur !== undefined
            ? Number(listingData.price_eur)
            : null,
        accepts_eur: Boolean(listingData.accepts_eur),
        landmark: listingData.landmark,
        phone_number: listingData.phone_number,
        has_whatsapp: listingData.has_whatsapp,
        image_urls: listingData.image_urls,
        audio_url: listingData.audio_url,
        status: listingData.status,
        expires_at: listingData.expires_at,
        city: locationCity,
        islandShort,
      }}
    />
  );
}
