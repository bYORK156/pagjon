"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { generateListingSlug, phoneSchema } from "@/lib/utils";
import type { ListingStatus, ReportStatus } from "@/types/database";

export interface AdminActionResult {
  success: boolean;
  message: string;
}

const loginSchema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide"),
  password: z.string().min(6, "Mot de passe trop court"),
});

const uuidSchema = z.string().uuid("Identifiant invalide");

const quickSeedSchema = z.object({
  listing_type: z.enum(["pro", "annonce", "entraide"]),
  category_id: z.coerce.number().int().positive("Catégorie requise"),
  location_id: z.coerce.number().int().positive("Ville requise"),
  title: z.string().trim().min(3, "Titre requis (min 3 caractères)").max(100),
  phone_number: phoneSchema,
  has_whatsapp: z.boolean(),
  landmark: z.string().trim().max(160).optional().or(z.literal("")),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  price_kmf: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((val) => {
      if (!val) return null;
      const digits = val.replace(/\D/g, "");
      if (!digits) return null;
      const parsed = Number.parseInt(digits, 10);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
    }),
  is_verified: z.boolean(),
});

async function requireAdmin(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;
  return user.app_metadata?.role === "admin";
}

function extractStoragePath(publicUrl: string, bucket: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return publicUrl.slice(idx + marker.length);
}

export async function adminSignInAction(
  formData: FormData,
): Promise<AdminActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Identifiants invalides.",
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return {
        success: false,
        message: "E-mail ou mot de passe incorrect.",
      };
    }

    if (data.user.app_metadata?.role !== "admin") {
      await supabase.auth.signOut();
      return {
        success: false,
        message: "Ce compte n'a pas les droits d'administrateur.",
      };
    }

    revalidatePath("/admin");
    return { success: true, message: "Connexion réussie." };
  } catch {
    return {
      success: false,
      message: "Erreur de connexion. Merci de réessayer.",
    };
  }
}

export async function adminSignOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/admin");
}

export async function toggleVerifyListingAction(
  listingId: string,
  nextVerified: boolean,
): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(listingId);
  if (!idCheck.success) {
    return { success: false, message: "Identifiant de fiche invalide." };
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("listings")
      .update({ is_verified: nextVerified })
      .eq("id", idCheck.data)
      .select("slug")
      .maybeSingle();

    if (error || !data) {
      return { success: false, message: "Impossible de mettre à jour le badge." };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath(`/fiche/${data.slug}`);

    return {
      success: true,
      message: nextVerified ? "Fiche marquée vérifiée ✓" : "Badge vérifié retiré.",
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function setListingStatusAction(
  listingId: string,
  nextStatus: ListingStatus,
): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(listingId);
  if (!idCheck.success) {
    return { success: false, message: "Identifiant de fiche invalide." };
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("listings")
      .update({ status: nextStatus })
      .eq("id", idCheck.data)
      .select("slug")
      .maybeSingle();

    if (error || !data) {
      return { success: false, message: "Impossible de modifier le statut." };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath(`/fiche/${data.slug}`);

    return {
      success: true,
      message:
        nextStatus === "published"
          ? "Fiche remise en ligne."
          : nextStatus === "archived"
            ? "Fiche masquée / archivée."
            : "Statut mis à jour.",
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function deleteListingByAdminAction(
  listingId: string,
): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(listingId);
  if (!idCheck.success) {
    return { success: false, message: "Identifiant de fiche invalide." };
  }

  try {
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("listings")
      .select("id, slug, image_urls, audio_url")
      .eq("id", idCheck.data)
      .maybeSingle();

    if (!existing) {
      return { success: false, message: "Fiche introuvable." };
    }

    const imagePaths = existing.image_urls
      .map((url) => extractStoragePath(url, "listing-images"))
      .filter((p): p is string => Boolean(p));

    if (imagePaths.length > 0) {
      await admin.storage.from("listing-images").remove(imagePaths);
    }

    if (existing.audio_url) {
      const audioPath = extractStoragePath(existing.audio_url, "listing-audio");
      if (audioPath) {
        await admin.storage.from("listing-audio").remove([audioPath]);
      }
    }

    const { error } = await admin
      .from("listings")
      .delete()
      .eq("id", existing.id);

    if (error) {
      return { success: false, message: "Impossible de supprimer la fiche." };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath(`/fiche/${existing.slug}`);

    return { success: true, message: "Fiche supprimée définitivement." };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function updateReportStatusAction(
  reportId: string,
  nextStatus: ReportStatus,
): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(reportId);
  if (!idCheck.success) {
    return { success: false, message: "Identifiant de signalement invalide." };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("reports")
      .update({ status: nextStatus })
      .eq("id", idCheck.data);

    if (error) {
      return { success: false, message: "Impossible de traiter le signalement." };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message:
        nextStatus === "resolved"
          ? "Signalement marqué résolu."
          : "Signalement classé sans suite.",
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function quickSeedListingAction(
  formData: FormData,
): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const parsed = quickSeedSchema.safeParse({
    listing_type: formData.get("listing_type"),
    category_id: formData.get("category_id"),
    location_id: formData.get("location_id"),
    title: formData.get("title"),
    phone_number: formData.get("phone_number"),
    has_whatsapp: formData.get("has_whatsapp") === "true",
    landmark: formData.get("landmark") ?? "",
    description: formData.get("description") ?? "",
    price_kmf: formData.get("price_kmf") ?? "",
    is_verified: formData.get("is_verified") === "true",
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Vérifiez les champs.",
    };
  }

  try {
    const admin = createAdminClient();
    const slug = generateListingSlug(parsed.data.title);
    const editToken = randomBytes(16).toString("hex");

    const { error } = await admin.from("listings").insert({
      slug,
      listing_type: parsed.data.listing_type,
      category_id: parsed.data.category_id,
      location_id: parsed.data.location_id,
      title: parsed.data.title,
      phone_number: parsed.data.phone_number,
      has_whatsapp: parsed.data.has_whatsapp,
      landmark: parsed.data.landmark ? parsed.data.landmark : null,
      description: parsed.data.description ? parsed.data.description : null,
      price_kmf: parsed.data.price_kmf,
      image_urls: [],
      audio_url: null,
      edit_token: editToken,
      status: "published",
      is_verified: parsed.data.is_verified,
    });

    if (error) {
      return { success: false, message: "Impossible d'ajouter cette fiche." };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");

    return {
      success: true,
      message: `« ${parsed.data.title} » ajoutée en ligne !`,
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}
