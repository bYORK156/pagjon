"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  checkRateLimit,
  extractSafeStoragePath,
  getClientIp,
} from "@/lib/security";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/constants";
import { notifyIndexNow } from "@/lib/indexnow";
import { buildDirectoryUrl } from "@/lib/urls";
import {
  convertEurToKmf,
  generateListingSlug,
  parsePriceInput,
  phoneSchema,
} from "@/lib/utils";
import type { ListingStatus, ReportStatus } from "@/types/database";

export interface AdminActionResult {
  success: boolean;
  message: string;
}

const loginSchema = z.object({
  email: z.string().trim().pipe(z.email("Adresse e-mail invalide")),
  password: z.string().min(6, "Mot de passe trop court").max(128),
});

const resetEmailSchema = z
  .string()
  .trim()
  .pipe(z.email("Adresse e-mail invalide"));

const uuidSchema = z.uuid("Identifiant invalide");
const listingStatusSchema = z.enum([
  "pending",
  "published",
  "archived",
  "rejected",
]);
const reportStatusSchema = z.enum(["open", "resolved", "dismissed"]);
const booleanSchema = z.boolean();
const featuredDurationSchema = z.union([
  z.literal(0),
  z.literal(30),
  z.literal(90),
]);

const quickSeedSchema = z.object({
  listing_type: z.enum(["pro", "annonce", "entraide"]),
  category_id: z.coerce.number().int().positive("Catégorie requise"),
  location_id: z.coerce.number().int().positive("Ville requise"),
  title: z.string().trim().min(3, "Titre requis (min 3 caractères)").max(100),
  phone_number: phoneSchema,
  has_whatsapp: z.boolean(),
  landmark: z.string().trim().max(160).optional().or(z.literal("")),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  price_currency: z.enum(["KMF", "EUR"]).default("KMF"),
  price_raw: z.string().trim().optional().or(z.literal("")),
  accepts_eur: z.boolean().default(false),
  is_verified: z.boolean(),
  is_claimed: z.boolean(),
});

async function requireAdmin(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;
  return user.app_metadata?.role === "admin";
}

export async function adminSignInAction(
  formData: FormData,
): Promise<AdminActionResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit("admin-login", ip, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      success: false,
      message: "Trop de tentatives. Réessayez dans quelques minutes.",
    };
  }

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

export async function adminRequestPasswordResetAction(
  formData: FormData,
): Promise<AdminActionResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit("admin-reset", ip, 3, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      success: false,
      message: "Trop de demandes. Réessayez dans quelques minutes.",
    };
  }

  const parsed = resetEmailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Adresse e-mail invalide.",
    };
  }

  try {
    const supabase = await createClient();
    const redirectTo = `${getSiteUrl()}/auth/callback?next=/admin/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo,
    });

    if (error) {
      return {
        success: false,
        message:
          "Impossible d'envoyer l'e-mail de réinitialisation pour le moment.",
      };
    }

    return {
      success: true,
      message:
        "Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé. Vérifiez votre boîte de réception (et vos spams).",
    };
  } catch {
    return {
      success: false,
      message: "Erreur réseau lors de la demande. Merci de réessayer.",
    };
  }
}

export async function toggleVerifyListingAction(
  listingId: string,
  nextVerified: boolean,
): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(listingId);
  const verifiedCheck = booleanSchema.safeParse(nextVerified);
  if (!idCheck.success || !verifiedCheck.success) {
    return { success: false, message: "Paramètres invalides." };
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("listings")
      .update({ is_verified: verifiedCheck.data })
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

const DEFAULT_AD_EXPIRATION_DAYS = 30;

function computeAdExpiresAt(): string {
  return new Date(
    Date.now() + DEFAULT_AD_EXPIRATION_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
}

export async function approveListingAction(
  listingId: string,
  verify = false,
): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(listingId);
  const verifyCheck = booleanSchema.safeParse(verify);
  if (!idCheck.success || !verifyCheck.success) {
    return { success: false, message: "Paramètres invalides." };
  }

  try {
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("listings")
      .select("id, slug, listing_type")
      .eq("id", idCheck.data)
      .maybeSingle();

    if (!existing) {
      return { success: false, message: "Fiche introuvable." };
    }

    const baseUpdate: {
      status: "published";
      is_verified?: boolean;
      expires_at?: string;
    } = {
      status: "published",
    };
    if (verifyCheck.data) {
      baseUpdate.is_verified = true;
    }
    if (existing.listing_type === "annonce") {
      baseUpdate.expires_at = computeAdExpiresAt();
    }

    let { error } = await admin
      .from("listings")
      .update(baseUpdate)
      .eq("id", existing.id);

    if (error && (error.code === "42703" || error.code === "PGRST204")) {
      const { expires_at: _unused, ...fallbackUpdate } = baseUpdate;
      void _unused;
      ({ error } = await admin
        .from("listings")
        .update(fallbackUpdate)
        .eq("id", existing.id));
    }

    if (error) {
      return { success: false, message: "Impossible d'approuver la fiche." };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath("/pros");
    revalidatePath("/annonces");
    revalidatePath("/entraide");
    revalidatePath("/plan-du-site");
    revalidatePath(`/fiche/${existing.slug}`);

    void notifyIndexNow([
      `/fiche/${existing.slug}`,
      buildDirectoryUrl({ type: existing.listing_type }),
      "/",
    ]);

    return {
      success: true,
      message: verifyCheck.data
        ? "Fiche approuvée, publiée et marquée vérifiée ✓"
        : "Fiche approuvée et mise en ligne !",
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function setListingFeaturedAction(
  listingId: string,
  durationDays: 0 | 30 | 90,
): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(listingId);
  const durCheck = featuredDurationSchema.safeParse(durationDays);
  if (!idCheck.success || !durCheck.success) {
    return { success: false, message: "Paramètres invalides." };
  }

  try {
    const admin = createAdminClient();
    const isFeatured = durCheck.data > 0;
    const featuredUntil = isFeatured
      ? new Date(
          Date.now() + durCheck.data * 24 * 60 * 60 * 1000,
        ).toISOString()
      : null;

    const { data, error } = await admin
      .from("listings")
      .update({
        is_featured: isFeatured,
        featured_until: featuredUntil,
      })
      .eq("id", idCheck.data)
      .select("slug")
      .maybeSingle();

    if (error || !data) {
      return {
        success: false,
        message:
          "Impossible de mettre à jour le sponsoring (vérifiez la migration SQL P3).",
      };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath(`/fiche/${data.slug}`);

    return {
      success: true,
      message: isFeatured
        ? `Fiche sponsorisée pour ${durCheck.data} jours.`
        : "Sponsoring désactivé.",
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function markListingClaimedAction(
  listingId: string,
  nextClaimed: boolean,
): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(listingId);
  const claimedCheck = booleanSchema.safeParse(nextClaimed);
  if (!idCheck.success || !claimedCheck.success) {
    return { success: false, message: "Paramètres invalides." };
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("listings")
      .update({ is_claimed: claimedCheck.data })
      .eq("id", idCheck.data)
      .select("slug")
      .maybeSingle();

    if (error || !data) {
      return {
        success: false,
        message: "Impossible de mettre à jour le statut de revendication.",
      };
    }

    revalidatePath("/admin");
    revalidatePath(`/fiche/${data.slug}`);

    return {
      success: true,
      message: claimedCheck.data
        ? "Fiche marquée comme revendiquée par son gérant."
        : "Fiche remise en état « à revendiquer ».",
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function extendListingExpirationAction(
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
    const { data, error } = await admin
      .from("listings")
      .update({ expires_at: computeAdExpiresAt() })
      .eq("id", idCheck.data)
      .select("slug")
      .maybeSingle();

    if (error || !data) {
      return {
        success: false,
        message: "Impossible de prolonger la date d'expiration.",
      };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath(`/fiche/${data.slug}`);

    return { success: true, message: "Expiration prolongée de 30 jours." };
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
  const statusCheck = listingStatusSchema.safeParse(nextStatus);
  if (!idCheck.success || !statusCheck.success) {
    return { success: false, message: "Paramètres invalides." };
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("listings")
      .update({ status: statusCheck.data })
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
            : nextStatus === "rejected"
              ? "Fiche refusée."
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
      .map((url) => extractSafeStoragePath(url, "listing-images"))
      .filter((p): p is string => Boolean(p));

    if (imagePaths.length > 0) {
      await admin.storage.from("listing-images").remove(imagePaths);
    }

    if (existing.audio_url) {
      const audioPath = extractSafeStoragePath(
        existing.audio_url,
        "listing-audio",
      );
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
  const statusCheck = reportStatusSchema.safeParse(nextStatus);
  if (!idCheck.success || !statusCheck.success) {
    return { success: false, message: "Paramètres invalides." };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("reports")
      .update({ status: statusCheck.data })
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
    price_currency: formData.get("price_currency") === "EUR" ? "EUR" : "KMF",
    price_raw: formData.get("price_amount") ?? formData.get("price_kmf") ?? "",
    accepts_eur: formData.get("accepts_eur") === "true",
    is_verified: formData.get("is_verified") === "true",
    is_claimed: formData.get("is_unclaimed") !== "true",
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

    const parsedAmount = parsePriceInput(
      parsed.data.price_raw ?? "",
      parsed.data.price_currency,
    );
    const priceEur = parsed.data.price_currency === "EUR" ? parsedAmount : null;
    const priceKmf =
      parsed.data.price_currency === "EUR"
        ? priceEur !== null
          ? convertEurToKmf(priceEur)
          : null
        : parsedAmount;
    const acceptsEur =
      parsed.data.price_currency === "EUR" ? true : parsed.data.accepts_eur;

    const baseInsert = {
      slug,
      listing_type: parsed.data.listing_type,
      category_id: parsed.data.category_id,
      location_id: parsed.data.location_id,
      title: parsed.data.title,
      phone_number: parsed.data.phone_number,
      has_whatsapp: parsed.data.has_whatsapp,
      landmark: parsed.data.landmark ? parsed.data.landmark : null,
      description: parsed.data.description ? parsed.data.description : null,
      price_kmf: priceKmf,
      image_urls: [],
      audio_url: null,
      edit_token: editToken,
      status: "published" as const,
      is_verified: parsed.data.is_verified,
    };

    const expiresAt =
      parsed.data.listing_type === "annonce" ? computeAdExpiresAt() : null;

    let { error } = await admin.from("listings").insert({
      ...baseInsert,
      price_currency: parsed.data.price_currency,
      price_eur: priceEur,
      accepts_eur: acceptsEur,
      expires_at: expiresAt,
      is_claimed: parsed.data.is_claimed,
    });

    if (error && (error.code === "42703" || error.code === "PGRST204")) {
      ({ error } = await admin.from("listings").insert(baseInsert));
    }

    if (error) {
      return { success: false, message: "Impossible d'ajouter cette fiche." };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath("/pros");
    revalidatePath("/annonces");
    revalidatePath("/entraide");
    revalidatePath("/plan-du-site");

    void notifyIndexNow([
      `/fiche/${slug}`,
      buildDirectoryUrl({ type: parsed.data.listing_type }),
      "/",
    ]);

    return {
      success: true,
      message: `« ${parsed.data.title} » ajoutée en ligne !`,
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

const adminEditListingSchema = z.object({
  id: z.uuid("Identifiant invalide"),
  title: z.string().trim().min(3, "Titre trop court (min 3 caractères)").max(100),
  description: z.string().trim().max(1000).nullable().optional(),
  landmark: z.string().trim().max(160).nullable().optional(),
  contact_name: z.string().trim().max(80).nullable().optional(),
  phone_number: phoneSchema,
  price_currency: z.enum(["KMF", "EUR"]).default("KMF"),
  price_raw: z.string().trim().optional().or(z.literal("")),
  accepts_eur: z.boolean().default(false),
});

export async function adminUpdateListingDetailsAction(input: {
  id: string;
  title: string;
  description?: string | null;
  landmark?: string | null;
  contact_name?: string | null;
  phone_number: string;
  price_currency: "KMF" | "EUR";
  price_raw?: string;
  accepts_eur: boolean;
}): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const parsed = adminEditListingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Données invalides.",
    };
  }

  const parsedAmount = parsePriceInput(
    parsed.data.price_raw ?? "",
    parsed.data.price_currency,
  );
  const priceEur =
    parsed.data.price_currency === "EUR" ? parsedAmount : null;
  const priceKmf =
    parsed.data.price_currency === "EUR"
      ? parsedAmount !== null
        ? convertEurToKmf(parsedAmount)
        : null
      : parsedAmount;
  const acceptsEur =
    parsed.data.price_currency === "EUR" ? true : parsed.data.accepts_eur;

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("listings")
      .update({
        title: parsed.data.title,
        description: parsed.data.description || null,
        landmark: parsed.data.landmark || null,
        contact_name: parsed.data.contact_name || null,
        phone_number: parsed.data.phone_number,
        price_kmf: priceKmf,
        price_eur: priceEur,
        price_currency: parsed.data.price_currency,
        accepts_eur: acceptsEur,
        updated_at: new Date().toISOString(),
      })
      .eq("id", parsed.data.id)
      .select("slug")
      .maybeSingle();

    if (error || !data) {
      return { success: false, message: "Impossible de modifier la fiche." };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath(`/fiche/${data.slug}`);

    return { success: true, message: "Fiche mise à jour avec succès ✓" };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function adminBulkUpdateListingsStatusAction(
  ids: string[],
  status: ListingStatus,
): Promise<AdminActionResult> {
  if (!(await requireAdmin())) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idsCheck = z.array(uuidSchema).min(1).max(100).safeParse(ids);
  const statusCheck = listingStatusSchema.safeParse(status);
  if (!idsCheck.success || !statusCheck.success) {
    return { success: false, message: "Sélection invalide." };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("listings")
      .update({
        status: statusCheck.data,
        updated_at: new Date().toISOString(),
      })
      .in("id", idsCheck.data);

    if (error) {
      return {
        success: false,
        message: "Impossible d'appliquer l'action groupée.",
      };
    }

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath("/pros");
    revalidatePath("/annonces");
    revalidatePath("/entraide");

    return {
      success: true,
      message: `${idsCheck.data.length} fiche(s) passée(s) en statut « ${statusCheck.data} ».`,
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}
