"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  checkRateLimit,
  extractSafeStoragePath,
  getClientIp,
  hasValidImageSignature,
} from "@/lib/security";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const uuidSchema = z.uuid("Identifiant de bannière invalide");
const booleanSchema = z.boolean();

const MAX_BANNER_BYTES = 256_000; // 250 Ko max
const ALLOWED_IMAGE_TYPES = new Set(["image/webp", "image/jpeg", "image/png"]);

const safeUrlSchema = z
  .string()
  .trim()
  .min(1, "Lien requis")
  .max(500, "URL trop longue")
  .refine((val) => {
    if (val.startsWith("/") && !val.startsWith("//")) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL invalide (utilisez https://... ou un chemin interne /...)");

const createBannerSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Titre requis (min 3 caractères)")
    .max(120, "Maximum 120 caractères"),
  target_url: safeUrlSchema,
  image_url: safeUrlSchema.optional().or(z.literal("")),
  placement: z.enum(["home_top", "category_top"]),
  category_id: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((val) => {
      if (!val) return null;
      const parsed = Number.parseInt(val, 10);
      return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
    }),
  starts_at: z.string().trim().optional().or(z.literal("")),
  ends_at: z.string().trim().optional().or(z.literal("")),
  is_active: z.boolean(),
});

export interface BannerActionResult {
  success: boolean;
  message: string;
}

async function requireAdmin(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  return user.app_metadata?.role === "admin";
}

function getExtensionFromMime(mime: string): string {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  return "webp";
}

function parseOptionalIsoDate(raw?: string): string | null {
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/**
 * Public rate-limited click tracker for direct-sold banners (calls `increment_banner_click` via `service_role`).
 */
export async function trackBannerClickAction(bannerId: string): Promise<void> {
  const parsed = uuidSchema.safeParse(bannerId);
  if (!parsed.success) return;

  const ip = await getClientIp();
  const rate = checkRateLimit("banner-click", ip, 30, 5 * 60 * 1000);
  if (!rate.allowed) return;

  try {
    const admin = createAdminClient();
    await admin.rpc("increment_banner_click", {
      p_banner_id: parsed.data,
    });
  } catch {
    // Non-blocking metric
  }
}

export async function createAdBannerAction(
  formData: FormData,
): Promise<BannerActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const parsed = createBannerSchema.safeParse({
    title: formData.get("title"),
    target_url: formData.get("target_url"),
    image_url: formData.get("image_url") ?? "",
    placement: formData.get("placement"),
    category_id: formData.get("category_id") ?? "",
    starts_at: formData.get("starts_at") ?? "",
    ends_at: formData.get("ends_at") ?? "",
    is_active: formData.get("is_active") === "true",
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Vérifiez les champs.",
    };
  }

  try {
    const admin = createAdminClient();
    let finalImageUrl = parsed.data.image_url || "";
    let uploadedPath: string | null = null;

    const rawFile = formData.get("image_file");
    if (rawFile instanceof File && rawFile.size > 0) {
      if (!ALLOWED_IMAGE_TYPES.has(rawFile.type)) {
        return {
          success: false,
          message: "Format d'image invalide (WebP, JPEG ou PNG uniquement).",
        };
      }
      if (rawFile.size > MAX_BANNER_BYTES) {
        return {
          success: false,
          message: "L'image de la bannière doit faire moins de 250 Ko.",
        };
      }

      const buffer = Buffer.from(await rawFile.arrayBuffer());
      if (!hasValidImageSignature(buffer, rawFile.type)) {
        return { success: false, message: "Fichier image invalide ou corrompu." };
      }

      const ext = getExtensionFromMime(rawFile.type);
      const storagePath = `banner-${Date.now()}.${ext}`;
      const { error: uploadError } = await admin.storage
        .from("ad-banners")
        .upload(storagePath, buffer, {
          contentType: rawFile.type,
          upsert: false,
        });

      if (uploadError) {
        return {
          success: false,
          message:
            "Échec de l'envoi de l'image (vérifiez que la migration SQL P3 est appliquée).",
        };
      }

      uploadedPath = storagePath;
      const { data: pub } = admin.storage
        .from("ad-banners")
        .getPublicUrl(storagePath);
      finalImageUrl = pub.publicUrl;
    }

    if (!finalImageUrl) {
      return {
        success: false,
        message: "Ajoutez une image ou renseignez une URL d'image valide.",
      };
    }

    const startsAt = parseOptionalIsoDate(parsed.data.starts_at);
    const endsAt = parseOptionalIsoDate(parsed.data.ends_at);
    if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) {
      return {
        success: false,
        message: "La date de fin doit être postérieure à la date de début.",
      };
    }

    const { error } = await admin.from("ad_banners").insert({
      title: parsed.data.title,
      image_url: finalImageUrl,
      target_url: parsed.data.target_url,
      placement: parsed.data.placement,
      category_id:
        parsed.data.placement === "category_top"
          ? parsed.data.category_id
          : null,
      is_active: parsed.data.is_active,
      starts_at: startsAt,
      ends_at: endsAt,
    });

    if (error) {
      if (uploadedPath) {
        await admin.storage.from("ad-banners").remove([uploadedPath]);
      }
      return {
        success: false,
        message:
          "Impossible de créer la bannière (vérifiez que la migration SQL P3 est appliquée).",
      };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");

    return {
      success: true,
      message: `Bannière « ${parsed.data.title} » enregistrée.`,
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function toggleAdBannerActiveAction(
  bannerId: string,
  nextActive: boolean,
): Promise<BannerActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(bannerId);
  const activeCheck = booleanSchema.safeParse(nextActive);
  if (!idCheck.success || !activeCheck.success) {
    return { success: false, message: "Paramètres invalides." };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("ad_banners")
      .update({ is_active: activeCheck.data })
      .eq("id", idCheck.data);

    if (error) {
      return {
        success: false,
        message: "Impossible de modifier l'état de la bannière.",
      };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");

    return {
      success: true,
      message: activeCheck.data
        ? "Bannière activée."
        : "Bannière mise en pause.",
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function deleteAdBannerAction(
  bannerId: string,
): Promise<BannerActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(bannerId);
  if (!idCheck.success) {
    return { success: false, message: "Identifiant de bannière invalide." };
  }

  try {
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("ad_banners")
      .select("id, image_url")
      .eq("id", idCheck.data)
      .maybeSingle();

    if (!existing) {
      return { success: false, message: "Bannière introuvable." };
    }

    const storagePath = extractSafeStoragePath(existing.image_url, "ad-banners");
    if (storagePath) {
      await admin.storage.from("ad-banners").remove([storagePath]);
    }

    const { error } = await admin
      .from("ad_banners")
      .delete()
      .eq("id", existing.id);

    if (error) {
      return { success: false, message: "Impossible de supprimer la bannière." };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");

    return { success: true, message: "Bannière supprimée." };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}
