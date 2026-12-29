"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  checkRateLimit,
  extractSafeStoragePath,
  getClientIp,
  hasValidAudioSignature,
  hasValidImageSignature,
} from "@/lib/security";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  convertEurToKmf,
  generateListingSlug,
  parsePriceInput,
  phoneSchema,
} from "@/lib/utils";
import type { ListingStatus } from "@/types/database";

const MAX_IMAGES = 3;
const MAX_IMAGE_BYTES = 204_800; // 200 Ko max serveur (cible compression client WebP < 150 Ko)
const MAX_AUDIO_BYTES = 1_048_576; // 1 Mo
const DEFAULT_AD_EXPIRATION_DAYS = 30;

function computeExpiresAt(listingType: "pro" | "annonce" | "entraide"): string | null {
  if (listingType !== "annonce") return null;
  return new Date(
    Date.now() + DEFAULT_AD_EXPIRATION_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
}

const ALLOWED_IMAGE_TYPES = new Set(["image/webp", "image/jpeg", "image/png"]);
const ALLOWED_AUDIO_TYPES = new Set([
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
  "audio/ogg",
  "audio/x-m4a",
]);

const publishSchema = z.object({
  listing_type: z.enum(["pro", "annonce", "entraide"]),
  category_id: z.coerce.number().int().positive("Choisissez une catégorie"),
  title: z
    .string()
    .trim()
    .min(3, "Le titre doit contenir au moins 3 caractères")
    .max(100, "Maximum 100 caractères"),
  description: z
    .string()
    .trim()
    .max(1000, "Maximum 1000 caractères")
    .optional()
    .or(z.literal("")),
  price_currency: z.enum(["KMF", "EUR"]).default("KMF"),
  price_raw: z.string().trim().optional().or(z.literal("")),
  accepts_eur: z.boolean().default(false),
  location_id: z.coerce.number().int().positive("Choisissez une ville"),
  landmark: z
    .string()
    .trim()
    .max(160, "Maximum 160 caractères")
    .optional()
    .or(z.literal("")),
  phone_number: phoneSchema,
  has_whatsapp: z.boolean(),
  contact_name: z
    .string()
    .trim()
    .max(80, "Maximum 80 caractères")
    .optional()
    .or(z.literal("")),
  website: z.string().optional().default(""),
});

const updateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Le titre doit contenir au moins 3 caractères")
    .max(100, "Maximum 100 caractères"),
  description: z
    .string()
    .trim()
    .max(1000, "Maximum 1000 caractères")
    .optional()
    .or(z.literal("")),
  price_currency: z.enum(["KMF", "EUR"]).default("KMF"),
  price_raw: z.string().trim().optional().or(z.literal("")),
  accepts_eur: z.boolean().default(false),
  landmark: z
    .string()
    .trim()
    .max(160, "Maximum 160 caractères")
    .optional()
    .or(z.literal("")),
  phone_number: phoneSchema,
  has_whatsapp: z.boolean(),
});

const tokenSchema = z
  .string()
  .trim()
  .regex(/^[a-f0-9]{16,64}$/, "Lien de gestion invalide");

const archiveStatusSchema = z.enum(["published", "archived"]);

function getExtensionFromMime(mime: string, fallback: string): string {
  const map: Record<string, string> = {
    "image/webp": "webp",
    "image/jpeg": "jpg",
    "image/png": "png",
    "audio/webm": "webm",
    "audio/mp4": "mp4",
    "audio/x-m4a": "mp4",
    "audio/mpeg": "mp3",
    "audio/ogg": "ogg",
  };
  return map[mime] ?? fallback;
}

function normalizeAudioMime(rawMime: string): string {
  const base = rawMime.split(";")[0]?.trim().toLowerCase() ?? "";
  if (base === "audio/x-m4a") return "audio/mp4";
  return base;
}

export interface PublishedListingSummary {
  slug: string;
  title: string;
  listingType: "pro" | "annonce" | "entraide";
  status: ListingStatus;
  expiresAt: string | null;
  phoneNumber: string;
  islandLabel: string;
  city: string;
  imageUrl: string | null;
  editToken: string;
}

export interface PublishActionResult {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  listing?: PublishedListingSummary;
}

export async function publishListingAction(
  formData: FormData,
): Promise<PublishActionResult> {
  // Anti-spam honeypot
  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot.length > 0) {
    return {
      success: false,
      error: "Requête rejetée.",
    };
  }

  const ip = await getClientIp();
  const rate = checkRateLimit("publish-listing", ip, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      success: false,
      error:
        "Trop de publications rapprochées. Merci de patienter quelques minutes.",
    };
  }

  const parsed = publishSchema.safeParse({
    listing_type: formData.get("listing_type"),
    category_id: formData.get("category_id"),
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    price_currency: formData.get("price_currency") === "EUR" ? "EUR" : "KMF",
    price_raw: formData.get("price_amount") ?? formData.get("price_kmf") ?? "",
    accepts_eur: formData.get("accepts_eur") === "true",
    location_id: formData.get("location_id"),
    landmark: formData.get("landmark") ?? "",
    phone_number: formData.get("phone_number"),
    has_whatsapp: formData.get("has_whatsapp") === "true",
    contact_name: formData.get("contact_name") ?? "",
    website: honeypot,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Vérifiez les champs du formulaire.",
      fieldErrors,
    };
  }

  const data = parsed.data;

  try {
    const admin = createAdminClient();
    const slug = generateListingSlug(data.title);
    const editToken = randomBytes(16).toString("hex");

    // Pre-validate location and category before uploading any media to Storage
    const [locRes, catRes] = await Promise.all([
      admin
        .from("locations")
        .select("island_label, city")
        .eq("id", data.location_id)
        .maybeSingle(),
      admin
        .from("categories")
        .select("id")
        .eq("id", data.category_id)
        .maybeSingle(),
    ]);

    const loc = locRes.data;
    if (!loc) {
      return { success: false, error: "Ville invalide." };
    }
    if (!catRes.data) {
      return { success: false, error: "Catégorie invalide." };
    }

    // Upload up to 3 compressed images
    const imageFiles = formData
      .getAll("images")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0)
      .slice(0, MAX_IMAGES);

    const imageUrls: string[] = [];
    const uploadedImagePaths: string[] = [];

    for (let i = 0; i < imageFiles.length; i += 1) {
      const file = imageFiles[i];
      if (!file) continue;

      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        return {
          success: false,
          error: "Format photo non accepté (WebP, JPEG ou PNG uniquement).",
        };
      }
      if (file.size > MAX_IMAGE_BYTES) {
        return {
          success: false,
          error: "Chaque photo doit faire moins de 200 Ko (format WebP compressé).",
        };
      }

      const ext = getExtensionFromMime(file.type, "webp");
      const storagePath = `${slug}/${Date.now()}-${i}.${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());

      if (!hasValidImageSignature(buffer, file.type)) {
        return {
          success: false,
          error: "Fichier image invalide ou corrompu.",
        };
      }

      const { error: uploadError } = await admin.storage
        .from("listing-images")
        .upload(storagePath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        if (uploadedImagePaths.length > 0) {
          await admin.storage.from("listing-images").remove(uploadedImagePaths);
        }
        return {
          success: false,
          error: "Échec de l'envoi d'une photo. Réessayez.",
        };
      }

      uploadedImagePaths.push(storagePath);
      const { data: publicData } = admin.storage
        .from("listing-images")
        .getPublicUrl(storagePath);
      imageUrls.push(publicData.publicUrl);
    }

    // Upload optional voice note
    let audioUrl: string | null = null;
    let uploadedAudioPath: string | null = null;
    const rawAudio = formData.get("audio");
    if (rawAudio instanceof File && rawAudio.size > 0) {
      const normalizedMime = normalizeAudioMime(rawAudio.type);
      if (!ALLOWED_AUDIO_TYPES.has(normalizedMime)) {
        return {
          success: false,
          error: "Format audio non supporté.",
        };
      }
      if (rawAudio.size > MAX_AUDIO_BYTES) {
        return {
          success: false,
          error: "La note vocale dépasse la taille maximale (1 Mo).",
        };
      }

      const ext = getExtensionFromMime(normalizedMime, "webm");
      const audioPath = `${slug}/${Date.now()}.${ext}`;
      const audioBuffer = Buffer.from(await rawAudio.arrayBuffer());

      if (!hasValidAudioSignature(audioBuffer, normalizedMime)) {
        return {
          success: false,
          error: "Fichier audio invalide ou corrompu.",
        };
      }

      const { error: audioUploadError } = await admin.storage
        .from("listing-audio")
        .upload(audioPath, audioBuffer, {
          contentType: normalizedMime,
          upsert: false,
        });

      if (audioUploadError) {
        if (uploadedImagePaths.length > 0) {
          await admin.storage.from("listing-images").remove(uploadedImagePaths);
        }
        return {
          success: false,
          error: "Échec de l'envoi de la note vocale. Réessayez.",
        };
      }

      uploadedAudioPath = audioPath;
      const { data: publicAudio } = admin.storage
        .from("listing-audio")
        .getPublicUrl(audioPath);
      audioUrl = publicAudio.publicUrl;
    }

    // Insert listing in manual moderation queue (`pending`) by default at launch;
    // petites annonces get an automatic 30-day expiration date.
    const expiresAt = computeExpiresAt(data.listing_type);
    const parsedAmount = parsePriceInput(data.price_raw ?? "", data.price_currency);
    const priceEur = data.price_currency === "EUR" ? parsedAmount : null;
    const priceKmf =
      data.price_currency === "EUR"
        ? priceEur !== null
          ? convertEurToKmf(priceEur)
          : null
        : parsedAmount;
    const acceptsEur = data.price_currency === "EUR" ? true : data.accepts_eur;

    const baseInsert = {
      slug,
      listing_type: data.listing_type,
      category_id: data.category_id,
      title: data.title,
      description: data.description ? data.description : null,
      price_kmf: priceKmf,
      location_id: data.location_id,
      landmark: data.landmark ? data.landmark : null,
      phone_number: data.phone_number,
      has_whatsapp: data.has_whatsapp,
      contact_name: data.contact_name ? data.contact_name : null,
      image_urls: imageUrls,
      audio_url: audioUrl,
      edit_token: editToken,
      status: "pending" as const,
      is_verified: false,
    };

    let { error: insertError } = await admin.from("listings").insert({
      ...baseInsert,
      price_currency: data.price_currency,
      price_eur: priceEur,
      accepts_eur: acceptsEur,
      expires_at: expiresAt,
    });

    // Zero-downtime fallback if newer SQL migrations have not yet been applied
    if (
      insertError &&
      (insertError.code === "42703" || insertError.code === "PGRST204")
    ) {
      ({ error: insertError } = await admin.from("listings").insert(baseInsert));
    }

    if (insertError) {
      if (uploadedImagePaths.length > 0) {
        await admin.storage.from("listing-images").remove(uploadedImagePaths);
      }
      if (uploadedAudioPath) {
        await admin.storage.from("listing-audio").remove([uploadedAudioPath]);
      }
      return {
        success: false,
        error: "Impossible de publier votre fiche pour le moment.",
      };
    }

    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath("/admin");

    return {
      success: true,
      listing: {
        slug,
        title: data.title,
        listingType: data.listing_type,
        status: "pending",
        expiresAt,
        phoneNumber: data.phone_number,
        islandLabel: loc.island_label,
        city: loc.city,
        imageUrl: imageUrls[0] ?? null,
        editToken,
      },
    };
  } catch {
    return {
      success: false,
      error: "Erreur serveur lors de la publication. Vérifiez votre connexion.",
    };
  }
}

export interface ManageActionResult {
  success: boolean;
  message: string;
  status?: ListingStatus;
  audioUrl?: string | null;
  expiresAt?: string | null;
}

export async function updateListingAction(
  editToken: string,
  formData: FormData,
): Promise<ManageActionResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit("manage-listing", ip, 20, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      success: false,
      message: "Trop de requêtes. Merci de réessayer dans quelques minutes.",
    };
  }

  const tokenCheck = tokenSchema.safeParse(editToken);
  if (!tokenCheck.success) {
    return { success: false, message: "Lien de gestion invalide." };
  }

  const parsed = updateSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    price_currency: formData.get("price_currency") === "EUR" ? "EUR" : "KMF",
    price_raw: formData.get("price_amount") ?? formData.get("price_kmf") ?? "",
    accepts_eur: formData.get("accepts_eur") === "true",
    landmark: formData.get("landmark") ?? "",
    phone_number: formData.get("phone_number"),
    has_whatsapp: formData.get("has_whatsapp") === "true",
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Vérifiez vos modifications.",
    };
  }

  try {
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("listings")
      .select("id, slug, audio_url")
      .eq("edit_token", tokenCheck.data)
      .maybeSingle();

    if (!existing) {
      return { success: false, message: "Fiche introuvable." };
    }

    let audioUrl = existing.audio_url;
    const rawAudio = formData.get("audio");
    if (rawAudio instanceof File && rawAudio.size > 0) {
      const normalizedMime = normalizeAudioMime(rawAudio.type);
      if (!ALLOWED_AUDIO_TYPES.has(normalizedMime)) {
        return { success: false, message: "Format audio non supporté." };
      }
      if (rawAudio.size > MAX_AUDIO_BYTES) {
        return {
          success: false,
          message: "La note vocale dépasse 1 Mo.",
        };
      }

      const ext = getExtensionFromMime(normalizedMime, "webm");
      const audioPath = `${existing.slug}/${Date.now()}.${ext}`;
      const audioBuffer = Buffer.from(await rawAudio.arrayBuffer());

      if (!hasValidAudioSignature(audioBuffer, normalizedMime)) {
        return { success: false, message: "Fichier audio invalide ou corrompu." };
      }

      const { error: uploadError } = await admin.storage
        .from("listing-audio")
        .upload(audioPath, audioBuffer, {
          contentType: normalizedMime,
          upsert: false,
        });

      if (uploadError) {
        return {
          success: false,
          message: "Impossible d'envoyer la nouvelle note vocale.",
        };
      }

      const { data: publicAudio } = admin.storage
        .from("listing-audio")
        .getPublicUrl(audioPath);
      audioUrl = publicAudio.publicUrl;
    }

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

    const baseUpdate = {
      title: parsed.data.title,
      description: parsed.data.description ? parsed.data.description : null,
      price_kmf: priceKmf,
      landmark: parsed.data.landmark ? parsed.data.landmark : null,
      phone_number: parsed.data.phone_number,
      has_whatsapp: parsed.data.has_whatsapp,
      audio_url: audioUrl,
    };

    let { error: updateError } = await admin
      .from("listings")
      .update({
        ...baseUpdate,
        price_currency: parsed.data.price_currency,
        price_eur: priceEur,
        accepts_eur: acceptsEur,
      })
      .eq("id", existing.id);

    if (
      updateError &&
      (updateError.code === "42703" || updateError.code === "PGRST204")
    ) {
      ({ error: updateError } = await admin
        .from("listings")
        .update(baseUpdate)
        .eq("id", existing.id));
    }

    if (updateError) {
      return {
        success: false,
        message: "Impossible d'enregistrer les modifications.",
      };
    }

    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath("/pros");
    revalidatePath("/annonces");
    revalidatePath("/entraide");
    revalidatePath(`/fiche/${existing.slug}`);
    revalidatePath(`/gerer/${tokenCheck.data}`);

    return {
      success: true,
      message: "Modifications enregistrées avec succès.",
      audioUrl,
    };
  } catch {
    return {
      success: false,
      message: "Erreur serveur. Merci de réessayer.",
    };
  }
}

export async function toggleListingArchiveAction(
  editToken: string,
  nextStatus: "published" | "archived",
): Promise<ManageActionResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit("manage-listing", ip, 20, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      success: false,
      message: "Trop de requêtes. Merci de réessayer dans quelques minutes.",
    };
  }

  const tokenCheck = tokenSchema.safeParse(editToken);
  const statusCheck = archiveStatusSchema.safeParse(nextStatus);
  if (!tokenCheck.success || !statusCheck.success) {
    return { success: false, message: "Paramètres de gestion invalides." };
  }

  try {
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("listings")
      .select("id, slug, status")
      .eq("edit_token", tokenCheck.data)
      .maybeSingle();

    if (!existing) {
      return { success: false, message: "Fiche introuvable." };
    }

    // Prevent an author from bypassing moderation (pending / rejected) via edit_token
    if (existing.status !== "published" && existing.status !== "archived") {
      return {
        success: false,
        message:
          "Cette fiche est en cours de modération ou a été refusée et ne peut pas changer de statut.",
      };
    }

    const { error } = await admin
      .from("listings")
      .update({ status: statusCheck.data })
      .eq("id", existing.id);

    if (error) {
      return {
        success: false,
        message: "Impossible de changer le statut.",
      };
    }

    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath("/pros");
    revalidatePath("/annonces");
    revalidatePath("/entraide");
    revalidatePath(`/fiche/${existing.slug}`);
    revalidatePath(`/gerer/${tokenCheck.data}`);

    return {
      success: true,
      status: statusCheck.data,
      message:
        statusCheck.data === "archived"
          ? "Votre fiche est maintenant marquée comme vendue / indisponible."
          : "Votre fiche est de nouveau en ligne.",
    };
  } catch {
    return { success: false, message: "Erreur serveur. Merci de réessayer." };
  }
}

export async function renewListingExpirationAction(
  editToken: string,
): Promise<ManageActionResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit("manage-listing", ip, 20, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      success: false,
      message: "Trop de requêtes. Merci de réessayer dans quelques minutes.",
    };
  }

  const tokenCheck = tokenSchema.safeParse(editToken);
  if (!tokenCheck.success) {
    return { success: false, message: "Lien de gestion invalide." };
  }

  try {
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("listings")
      .select("id, slug, listing_type, status")
      .eq("edit_token", tokenCheck.data)
      .maybeSingle();

    if (!existing) {
      return { success: false, message: "Fiche introuvable." };
    }

    if (existing.status !== "published" && existing.status !== "archived") {
      return {
        success: false,
        message: "Cette fiche doit être validée avant d'être prolongée.",
      };
    }

    if (existing.listing_type !== "annonce") {
      return {
        success: false,
        message: "Cette fiche n'a pas de date d'expiration.",
      };
    }

    const nextExpiresAt = computeExpiresAt("annonce");
    const { error } = await admin
      .from("listings")
      .update({ expires_at: nextExpiresAt })
      .eq("id", existing.id);

    if (error) {
      return {
        success: false,
        message: "Impossible de prolonger cette annonce pour le moment.",
      };
    }

    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath("/pros");
    revalidatePath("/annonces");
    revalidatePath("/entraide");
    revalidatePath(`/fiche/${existing.slug}`);
    revalidatePath(`/gerer/${tokenCheck.data}`);

    return {
      success: true,
      expiresAt: nextExpiresAt,
      message: "Votre annonce a été prolongée de 30 jours.",
    };
  } catch {
    return { success: false, message: "Erreur serveur. Merci de réessayer." };
  }
}

export async function deleteListingAction(
  editToken: string,
): Promise<ManageActionResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit("manage-listing", ip, 20, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      success: false,
      message: "Trop de requêtes. Merci de réessayer dans quelques minutes.",
    };
  }

  const tokenCheck = tokenSchema.safeParse(editToken);
  if (!tokenCheck.success) {
    return { success: false, message: "Lien de gestion invalide." };
  }

  try {
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("listings")
      .select("id, slug, image_urls, audio_url")
      .eq("edit_token", tokenCheck.data)
      .maybeSingle();

    if (!existing) {
      return { success: false, message: "Fiche introuvable." };
    }

    // Best-effort media cleanup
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
      return {
        success: false,
        message: "Impossible de supprimer la fiche.",
      };
    }

    revalidatePath("/");
    revalidatePath("/explorer");
    revalidatePath(`/fiche/${existing.slug}`);

    return {
      success: true,
      message: "Votre fiche a été supprimée définitivement.",
    };
  } catch {
    return { success: false, message: "Erreur serveur. Merci de réessayer." };
  }
}
