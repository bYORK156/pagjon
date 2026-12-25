"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const reportSchema = z.object({
  listingId: z.string().uuid("Identifiant de fiche invalide"),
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
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Merci de choisir un motif valide.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("reports").insert({
      listing_id: parsed.data.listingId,
      reason: parsed.data.reason,
      details: parsed.data.details ? parsed.data.details : null,
    });

    if (error) {
      return {
        success: false,
        message: "Impossible d'enregistrer le signalement pour le moment.",
      };
    }

    return {
      success: true,
      message: "Merci, votre signalement a bien été transmis à l'équipe Pajkom.",
    };
  } catch {
    return {
      success: false,
      message: "Erreur réseau. Vérifiez votre connexion et réessayez.",
    };
  }
}
