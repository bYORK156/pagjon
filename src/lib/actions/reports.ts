"use server";

import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { createAdminClient } from "@/lib/supabase/admin";

const reportSchema = z.object({
  listingId: z.uuid("Identifiant de fiche invalide"),
  reason: z.enum([
    "faux_numero",
    "arnaque",
    "contenu_inapproprie",
    "deja_vendu",
    "autre",
  ]),
  details: z
    .string()
    .trim()
    .max(500, "Maximum 500 caractères")
    .optional()
    .or(z.literal("")),
});

export interface ReportActionResult {
  success: boolean;
  message: string;
}

export async function submitReportAction(input: {
  listingId: string;
  reason: string;
  details?: string;
}): Promise<ReportActionResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit("submit-report", ip, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      success: false,
      message:
        "Trop de signalements envoyés. Merci de patienter quelques minutes.",
    };
  }

  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Merci de choisir un motif valide.",
    };
  }

  try {
    const admin = createAdminClient();

    // Verify target listing exists, is publicly visible, and is not expired
    let { data: target, error: targetErr } = await admin
      .from("listings")
      .select("id, expires_at")
      .eq("id", parsed.data.listingId)
      .eq("status", "published")
      .maybeSingle();

    if (
      targetErr &&
      (targetErr.code === "42703" || targetErr.code === "PGRST204")
    ) {
      const fallback = await admin
        .from("listings")
        .select("id")
        .eq("id", parsed.data.listingId)
        .eq("status", "published")
        .maybeSingle();
      target = fallback.data ? { ...fallback.data, expires_at: null } : null;
      targetErr = fallback.error;
    }

    if (
      targetErr ||
      !target ||
      (target.expires_at && new Date(target.expires_at).getTime() <= Date.now())
    ) {
      return {
        success: false,
        message: "Cette fiche n'est plus disponible.",
      };
    }

    const { error } = await admin.from("reports").insert({
      listing_id: target.id,
      reason: parsed.data.reason,
      details: parsed.data.details ? parsed.data.details : null,
      status: "open",
    });

    if (error) {
      return {
        success: false,
        message: "Impossible d'enregistrer le signalement pour le moment.",
      };
    }

    return {
      success: true,
      message:
        "Merci, votre signalement a bien été transmis à l'équipe Pajkom.",
    };
  } catch {
    return {
      success: false,
      message: "Erreur réseau. Vérifiez votre connexion et réessayez.",
    };
  }
}
