"use server";

import { z } from "zod";
import { getSiteUrl } from "@/lib/constants";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  displayPhoneNumber,
} from "@/lib/utils";

const revealContactSchema = z.object({
  listingId: z.uuid("Identifiant de fiche invalide"),
  channel: z.enum(["whatsapp", "phone", "reveal"]),
});

const supportContextSchema = z.enum(["home", "footer", "publish"]);

export interface RevealedContact {
  phoneDisplay: string;
  telUrl: string;
  whatsappUrl: string | null;
}

export interface RevealContactResult {
  success: boolean;
  error?: string;
  contact?: RevealedContact;
}

export interface RevealSupportResult {
  success: boolean;
  error?: string;
  whatsappUrl?: string;
}

/**
 * Reveals a published listing's phone number / WhatsApp link strictly on user action,
 * protected by per-IP rate limiting so coordinates are never exposed in SSR HTML.
 */
export async function revealListingContactAction(input: {
  listingId: string;
  channel: "whatsapp" | "phone" | "reveal";
}): Promise<RevealContactResult> {
  const parsed = revealContactSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Demande invalide." };
  }

  const ip = await getClientIp();
  const rate = checkRateLimit("reveal-contact", ip, 25, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      success: false,
      error: "Trop de demandes de contact. Merci de patienter quelques minutes.",
    };
  }

  try {
    const admin = createAdminClient();
    let { data, error } = await admin
      .from("listings")
      .select("id, slug, title, phone_number, has_whatsapp, expires_at")
      .eq("id", parsed.data.listingId)
      .eq("status", "published")
      .maybeSingle();

    // Zero-downtime fallback before P1 SQL migration (`expires_at`)
    if (error && (error.code === "42703" || error.code === "PGRST204")) {
      const fallback = await admin
        .from("listings")
        .select("id, slug, title, phone_number, has_whatsapp")
        .eq("id", parsed.data.listingId)
        .eq("status", "published")
        .maybeSingle();
      data = fallback.data ? { ...fallback.data, expires_at: null } : null;
      error = fallback.error;
    }

    if (error || !data) {
      return {
        success: false,
        error: "Cette fiche n'est plus disponible.",
      };
    }

    if (data.expires_at && new Date(data.expires_at).getTime() <= Date.now()) {
      return {
        success: false,
        error: "Cette annonce a expiré.",
      };
    }

    // Best-effort metric tracking (never blocks contact flow)
    try {
      await admin.rpc("increment_contact_click", {
        p_listing_id: data.id,
      });
    } catch {
      // Ignore metric failures
    }

    const canonicalUrl = `${getSiteUrl()}/fiche/${data.slug}`;
    const waMessage = `Bonjour, j'ai vu votre fiche "${data.title}" sur Pajkom (${canonicalUrl}).`;

    return {
      success: true,
      contact: {
        phoneDisplay: displayPhoneNumber(data.phone_number),
        telUrl: buildTelUrl(data.phone_number),
        whatsappUrl: data.has_whatsapp
          ? buildWhatsAppUrl(data.phone_number, waMessage)
          : null,
      },
    };
  } catch {
    return {
      success: false,
      error: "Impossible de récupérer le numéro pour le moment.",
    };
  }
}

const SUPPORT_MESSAGES: Record<"home" | "footer" | "publish", string> = {
  home: "Bonjour Pajkom, je souhaite envoyer un vocal pour publier ma fiche.",
  footer:
    "Bonjour Pajkom, j'ai besoin d'aide pour utiliser l'annuaire ou publier une fiche.",
  publish:
    "Bonjour Pajkom, je préfère vous envoyer un vocal WhatsApp pour créer ma fiche.",
};

/**
 * Resolves the Pajkom admin support WhatsApp link on click (rate-limited, never rendered in SSR HTML).
 */
export async function revealSupportWhatsAppAction(
  context: "home" | "footer" | "publish",
): Promise<RevealSupportResult> {
  const parsed = supportContextSchema.safeParse(context);
  if (!parsed.success) {
    return { success: false, error: "Contexte invalide." };
  }

  const ip = await getClientIp();
  const rate = checkRateLimit("reveal-support", ip, 20, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      success: false,
      error: "Trop de tentatives. Merci de patienter quelques minutes.",
    };
  }

  const rawPhone = (
    process.env.ADMIN_WHATSAPP ??
    process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ??
    ""
  ).trim();

  if (!rawPhone || rawPhone.includes("X")) {
    return {
      success: false,
      error: "Le support WhatsApp n'est pas encore configuré.",
    };
  }

  return {
    success: true,
    whatsappUrl: buildWhatsAppUrl(rawPhone, SUPPORT_MESSAGES[parsed.data]),
  };
}
