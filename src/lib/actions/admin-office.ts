"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type {
  AdminAssetKind,
  AdminAssetRow,
  AdminDocStatus,
  AdminDocType,
  AdminDocumentRow,
  AdminNoteCategory,
  AdminNotePriority,
  AdminNoteRow,
  AdminNoteStatus,
  Json,
  PrintDirectoryEntryRow,
  PrintEntryStatus,
  PrintFormatTier,
  PrintIslandCode,
  PrintPaymentStatus,
} from "@/types/database";

export interface OfficeActionResult<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
}

async function requireAdminEmail(): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== "admin") {
    return null;
  }
  return user.email ?? "admin@pajkom.com";
}

const uuidSchema = z.uuid("Identifiant invalide");

const saveDocumentSchema = z.object({
  id: z.uuid().optional(),
  title: z.string().trim().min(2, "Titre requis (min 2 caractères)").max(160),
  doc_type: z.enum([
    "document",
    "word",
    "markdown",
    "presentation",
    "spreadsheet",
    "contract",
    "report",
  ]),
  status: z.enum(["draft", "review", "signed", "archived"]).default("draft"),
  content: z.string().max(150000).default(""),
  sheet_data: z.unknown().nullable().optional(),
  amount_kmf: z.number().int().min(0).max(999999999).nullable().optional(),
  currency: z.enum(["KMF", "EUR"]).default("KMF"),
  header_logo_url: z.string().trim().max(1000).nullable().optional(),
  shared_with: z.string().trim().max(300).nullable().optional(),
});

const signDocumentSchema = z.object({
  id: z.uuid("Identifiant document invalide"),
  signature_data_url: z
    .string()
    .startsWith("data:image/png;base64,", "Signature invalide")
    .max(250000, "Signature trop volumineuse"),
  signer_name: z.string().trim().min(2).max(120).optional(),
});

const createNoteSchema = z.object({
  document_id: z.uuid().nullable().optional(),
  category: z.enum(["decision", "task", "note", "alert"]).default("note"),
  priority: z.enum(["high", "normal", "low"]).default("normal"),
  content: z
    .string()
    .trim()
    .min(2, "Le message est trop court")
    .max(2000, "Message trop long"),
});

const printEntrySchema = z.object({
  id: z.uuid().optional(),
  edition_year: z.coerce.number().int().min(2025).max(2050).default(2027),
  company_name: z
    .string()
    .trim()
    .min(2, "Nom commercial requis")
    .max(140),
  contact_person: z.string().trim().max(100).nullable().optional(),
  category_name: z.string().trim().min(2, "Rubrique requise").max(100),
  specialty: z.string().trim().max(140).nullable().optional(),
  island: z.enum(["ngazidja", "ndzuwani", "mwali", "maore", "diaspora"]),
  city: z.string().trim().min(2, "Ville requise").max(100),
  neighborhood: z.string().trim().max(100).nullable().optional(),
  address_landmark: z.string().trim().max(240).nullable().optional(),
  po_box: z.string().trim().max(60).nullable().optional(),
  phone_primary: z
    .string()
    .trim()
    .min(6, "Téléphone principal requis")
    .max(40),
  phone_secondary: z.string().trim().max(40).nullable().optional(),
  whatsapp_number: z.string().trim().max(40).nullable().optional(),
  email: z.string().trim().max(120).nullable().optional(),
  website: z.string().trim().max(200).nullable().optional(),
  social_handle: z.string().trim().max(120).nullable().optional(),
  opening_hours: z.string().trim().max(140).nullable().optional(),
  short_description: z.string().trim().max(500).nullable().optional(),
  services_tags: z.string().trim().max(240).nullable().optional(),
  format_tier: z
    .enum(["standard", "encadre", "quart_page", "demi_page", "pleine_page"])
    .default("standard"),
  print_status: z
    .enum(["a_verifier", "pret_impression", "bon_a_tirer", "exclu"])
    .default("a_verifier"),
  payment_status: z.enum(["gratuit", "devis", "paye"]).default("gratuit"),
  amount_kmf: z.number().int().min(0).max(999999999).nullable().optional(),
  logo_url: z.string().trim().max(1000).nullable().optional(),
  internal_notes: z.string().trim().max(1000).nullable().optional(),
});

export async function saveAdminDocumentAction(input: {
  id?: string;
  title: string;
  doc_type: AdminDocType;
  status?: AdminDocStatus;
  content?: string;
  sheet_data?: Json | null;
  amount_kmf?: number | null;
  currency?: "KMF" | "EUR";
  header_logo_url?: string | null;
  shared_with?: string | null;
}): Promise<OfficeActionResult<AdminDocumentRow>> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const parsed = saveDocumentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Données invalides.",
    };
  }

  try {
    const admin = createAdminClient();
    const now = new Date().toISOString();

    if (parsed.data.id) {
      const { data, error } = await admin
        .from("admin_documents")
        .update({
          title: parsed.data.title,
          doc_type: parsed.data.doc_type,
          status: parsed.data.status,
          content: parsed.data.content,
          sheet_data: (parsed.data.sheet_data ?? null) as Json | null,
          amount_kmf: parsed.data.amount_kmf ?? null,
          currency: parsed.data.currency,
          header_logo_url: parsed.data.header_logo_url || null,
          shared_with: parsed.data.shared_with || null,
          updated_by: adminEmail,
          updated_at: now,
        })
        .eq("id", parsed.data.id)
        .select("*")
        .single();

      if (error || !data) {
        return {
          success: false,
          message: "Impossible d'enregistrer les modifications du document.",
        };
      }

      revalidatePath("/admin");
      return {
        success: true,
        message: "Document enregistré.",
        data: data as AdminDocumentRow,
      };
    }

    const { data, error } = await admin
      .from("admin_documents")
      .insert({
        title: parsed.data.title,
        doc_type: parsed.data.doc_type,
        status: parsed.data.status,
        content: parsed.data.content,
        sheet_data: (parsed.data.sheet_data ?? null) as Json | null,
        amount_kmf: parsed.data.amount_kmf ?? null,
        currency: parsed.data.currency,
        header_logo_url: parsed.data.header_logo_url || null,
        shared_with: parsed.data.shared_with || null,
        created_by: adminEmail,
        updated_by: adminEmail,
      })
      .select("*")
      .single();

    if (error || !data) {
      return {
        success: false,
        message: "Impossible de créer le document.",
      };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message: "Nouveau fichier créé et sauvegardé.",
      data: data as AdminDocumentRow,
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function signAdminDocumentAction(input: {
  id: string;
  signature_data_url: string;
  signer_name?: string;
}): Promise<OfficeActionResult<AdminDocumentRow>> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const parsed = signDocumentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Signature invalide.",
    };
  }

  try {
    const admin = createAdminClient();
    const now = new Date().toISOString();
    const signerLabel = parsed.data.signer_name
      ? `${parsed.data.signer_name} (${adminEmail})`
      : adminEmail;

    const { data, error } = await admin
      .from("admin_documents")
      .update({
        status: "signed",
        signature_data_url: parsed.data.signature_data_url,
        signed_by: signerLabel,
        signed_at: now,
        updated_by: adminEmail,
        updated_at: now,
      })
      .eq("id", parsed.data.id)
      .select("*")
      .single();

    if (error || !data) {
      return { success: false, message: "Impossible d'apposer la signature." };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message: "Document signé et horodaté ✓",
      data: data as AdminDocumentRow,
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function updateAdminDocumentStatusAction(
  id: string,
  status: AdminDocStatus,
): Promise<OfficeActionResult> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(id);
  const statusCheck = z
    .enum(["draft", "review", "signed", "archived"])
    .safeParse(status);

  if (!idCheck.success || !statusCheck.success) {
    return { success: false, message: "Paramètres invalides." };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("admin_documents")
      .update({
        status: statusCheck.data,
        updated_by: adminEmail,
        updated_at: new Date().toISOString(),
      })
      .eq("id", idCheck.data);

    if (error) {
      return { success: false, message: "Impossible de changer le statut." };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message:
        statusCheck.data === "archived"
          ? "Document archivé."
          : "Statut du document mis à jour.",
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function deleteAdminDocumentAction(
  id: string,
): Promise<OfficeActionResult> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { success: false, message: "Identifiant invalide." };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("admin_documents")
      .delete()
      .eq("id", idCheck.data);

    if (error) {
      return { success: false, message: "Suppression impossible." };
    }

    revalidatePath("/admin");
    return { success: true, message: "Document supprimé." };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function createAdminNoteAction(input: {
  document_id?: string | null;
  category: AdminNoteCategory;
  priority: AdminNotePriority;
  content: string;
}): Promise<OfficeActionResult<AdminNoteRow>> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const parsed = createNoteSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Note invalide.",
    };
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("admin_notes")
      .insert({
        document_id: parsed.data.document_id ?? null,
        author_email: adminEmail,
        category: parsed.data.category,
        priority: parsed.data.priority,
        status: "open",
        content: parsed.data.content,
      })
      .select("*")
      .single();

    if (error || !data) {
      return { success: false, message: "Impossible d'ajouter la note." };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message: "Note collaborative publiée.",
      data: data as AdminNoteRow,
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function updateAdminNoteStatusAction(
  id: string,
  status: AdminNoteStatus,
): Promise<OfficeActionResult> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(id);
  const statusCheck = z.enum(["open", "in_progress", "done"]).safeParse(status);
  if (!idCheck.success || !statusCheck.success) {
    return { success: false, message: "Paramètres invalides." };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("admin_notes")
      .update({ status: statusCheck.data })
      .eq("id", idCheck.data);

    if (error) {
      return { success: false, message: "Mise à jour impossible." };
    }

    revalidatePath("/admin");
    return { success: true, message: "Statut mis à jour." };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function deleteAdminNoteAction(
  id: string,
): Promise<OfficeActionResult> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { success: false, message: "Identifiant invalide." };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("admin_notes")
      .delete()
      .eq("id", idCheck.data);

    if (error) {
      return { success: false, message: "Suppression impossible." };
    }

    revalidatePath("/admin");
    return { success: true, message: "Note supprimée." };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

// =============================================================================
// GALERIE ADMIN (Logos, Photos, Templates & Brouillons)
// =============================================================================

const MAX_ASSET_BYTES = 10 * 1024 * 1024; // 10 Mo

export async function uploadAdminAssetAction(
  formData: FormData,
): Promise<OfficeActionResult<AdminAssetRow>> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { success: false, message: "Veuillez sélectionner un fichier." };
  }

  if (file.size > MAX_ASSET_BYTES) {
    return {
      success: false,
      message: "Fichier trop volumineux (limite 10 Mo).",
    };
  }

  const rawKind = String(formData.get("asset_kind") ?? "photo");
  const kindParsed = z
    .enum(["logo", "photo", "template", "other"])
    .safeParse(rawKind);
  const assetKind: AdminAssetKind = kindParsed.success
    ? kindParsed.data
    : "photo";

  const customName = String(formData.get("name") ?? "").trim();
  const displayName = (customName || file.name).slice(0, 140);
  const description = String(formData.get("description") ?? "")
    .trim()
    .slice(0, 400);
  const tags = String(formData.get("tags") ?? "")
    .trim()
    .slice(0, 200);

  const ext = (file.name.split(".").pop() ?? "bin")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 10);
  const storagePath = `${assetKind}/${Date.now()}-${randomBytes(4).toString("hex")}.${ext || "bin"}`;

  try {
    const admin = createAdminClient();
    const buffer = Buffer.from(await file.arrayBuffer());
    const contentType = file.type || "application/octet-stream";

    const { error: uploadError } = await admin.storage
      .from("admin-assets")
      .upload(storagePath, buffer, {
        contentType,
        upsert: false,
      });

    if (uploadError) {
      return {
        success: false,
        message: "Échec de l'envoi dans le stockage Supabase.",
      };
    }

    const {
      data: { publicUrl },
    } = admin.storage.from("admin-assets").getPublicUrl(storagePath);

    const { data, error: dbError } = await admin
      .from("admin_assets")
      .insert({
        name: displayName,
        asset_kind: assetKind,
        mime_type: contentType,
        file_size_bytes: file.size,
        storage_path: storagePath,
        public_url: publicUrl,
        description: description || null,
        tags: tags || null,
        uploaded_by: adminEmail,
      })
      .select("*")
      .single();

    if (dbError || !data) {
      await admin.storage.from("admin-assets").remove([storagePath]);
      return {
        success: false,
        message: "Fichier envoyé mais impossible de l'enregistrer en base.",
      };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message: `« ${displayName} » ajouté à votre galerie ✓`,
      data: data as AdminAssetRow,
    };
  } catch {
    return { success: false, message: "Erreur serveur lors de l'envoi." };
  }
}

export async function deleteAdminAssetAction(
  id: string,
): Promise<OfficeActionResult> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { success: false, message: "Identifiant invalide." };
  }

  try {
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("admin_assets")
      .select("storage_path")
      .eq("id", idCheck.data)
      .maybeSingle();

    const { error } = await admin
      .from("admin_assets")
      .delete()
      .eq("id", idCheck.data);

    if (error) {
      return { success: false, message: "Suppression impossible." };
    }

    if (existing?.storage_path) {
      await admin.storage.from("admin-assets").remove([existing.storage_path]);
    }

    revalidatePath("/admin");
    return { success: true, message: "Élément supprimé de la galerie." };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

// =============================================================================
// CONSTRUCTEUR ANNUAIRE PAPIER PAGES JAUNES
// =============================================================================

export async function savePrintDirectoryEntryAction(input: {
  id?: string;
  edition_year?: number;
  company_name: string;
  contact_person?: string | null;
  category_name: string;
  specialty?: string | null;
  island: PrintIslandCode;
  city: string;
  neighborhood?: string | null;
  address_landmark?: string | null;
  po_box?: string | null;
  phone_primary: string;
  phone_secondary?: string | null;
  whatsapp_number?: string | null;
  email?: string | null;
  website?: string | null;
  social_handle?: string | null;
  opening_hours?: string | null;
  short_description?: string | null;
  services_tags?: string | null;
  format_tier: PrintFormatTier;
  print_status: PrintEntryStatus;
  payment_status: PrintPaymentStatus;
  amount_kmf?: number | null;
  logo_url?: string | null;
  internal_notes?: string | null;
}): Promise<OfficeActionResult<PrintDirectoryEntryRow>> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const parsed = printEntrySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Données contact invalides.",
    };
  }

  const payload = {
    edition_year: parsed.data.edition_year,
    company_name: parsed.data.company_name,
    contact_person: parsed.data.contact_person || null,
    category_name: parsed.data.category_name,
    specialty: parsed.data.specialty || null,
    island: parsed.data.island,
    city: parsed.data.city,
    neighborhood: parsed.data.neighborhood || null,
    address_landmark: parsed.data.address_landmark || null,
    po_box: parsed.data.po_box || null,
    phone_primary: parsed.data.phone_primary,
    phone_secondary: parsed.data.phone_secondary || null,
    whatsapp_number: parsed.data.whatsapp_number || null,
    email: parsed.data.email || null,
    website: parsed.data.website || null,
    social_handle: parsed.data.social_handle || null,
    opening_hours: parsed.data.opening_hours || null,
    short_description: parsed.data.short_description || null,
    services_tags: parsed.data.services_tags || null,
    format_tier: parsed.data.format_tier,
    print_status: parsed.data.print_status,
    payment_status: parsed.data.payment_status,
    amount_kmf: parsed.data.amount_kmf ?? null,
    logo_url: parsed.data.logo_url || null,
    internal_notes: parsed.data.internal_notes || null,
    updated_by: adminEmail,
    updated_at: new Date().toISOString(),
  };

  try {
    const admin = createAdminClient();
    if (parsed.data.id) {
      const { data, error } = await admin
        .from("print_directory_entries")
        .update(payload)
        .eq("id", parsed.data.id)
        .select("*")
        .single();

      if (error || !data) {
        return { success: false, message: "Mise à jour impossible." };
      }

      revalidatePath("/admin");
      return {
        success: true,
        message: `Contact « ${parsed.data.company_name} » mis à jour ✓`,
        data: data as PrintDirectoryEntryRow,
      };
    }

    const { data, error } = await admin
      .from("print_directory_entries")
      .insert({
        ...payload,
        created_by: adminEmail,
      })
      .select("*")
      .single();

    if (error || !data) {
      return { success: false, message: "Impossible d'ajouter ce contact." };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message: `« ${parsed.data.company_name} » ajouté à l'annuaire papier ✓`,
      data: data as PrintDirectoryEntryRow,
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function deletePrintDirectoryEntryAction(
  id: string,
): Promise<OfficeActionResult> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { success: false, message: "Identifiant invalide." };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("print_directory_entries")
      .delete()
      .eq("id", idCheck.data);

    if (error) {
      return { success: false, message: "Suppression impossible." };
    }

    revalidatePath("/admin");
    return { success: true, message: "Contact retiré de l'annuaire papier." };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}

export async function importListingsToPrintDirectoryAction(
  editionYear = 2027,
): Promise<OfficeActionResult> {
  const adminEmail = await requireAdminEmail();
  if (!adminEmail) {
    return { success: false, message: "Accès non autorisé." };
  }

  try {
    const admin = createAdminClient();
    const [listingsRes, categoriesRes, locationsRes, existingRes] =
      await Promise.all([
        admin
          .from("listings")
          .select(
            "id, title, description, listing_type, category_id, location_id, landmark, phone_number, has_whatsapp, contact_name, is_featured",
          )
          .eq("status", "published")
          .eq("listing_type", "pro")
          .limit(500),
        admin.from("categories").select("id, name_fr"),
        admin.from("locations").select("id, island, city"),
        admin
          .from("print_directory_entries")
          .select("source_listing_id")
          .eq("edition_year", editionYear)
          .not("source_listing_id", "is", null),
      ]);

    const existingIds = new Set(
      (existingRes.data ?? [])
        .map((r) => r.source_listing_id)
        .filter((x): x is string => Boolean(x)),
    );
    const catMap = new Map(
      (categoriesRes.data ?? []).map((c) => [c.id, c.name_fr]),
    );
    const locMap = new Map(
      (locationsRes.data ?? []).map((l) => [l.id, l]),
    );

    const toInsert = (listingsRes.data ?? [])
      .filter((l) => !existingIds.has(l.id))
      .map((l) => {
        const loc = locMap.get(l.location_id);
        return {
          source_listing_id: l.id,
          edition_year: editionYear,
          company_name: l.title,
          contact_person: l.contact_name ?? null,
          category_name: catMap.get(l.category_id) ?? "Professionnels",
          island: (loc?.island ?? "ngazidja") as PrintIslandCode,
          city: loc?.city ?? "Moroni",
          address_landmark: l.landmark ?? null,
          phone_primary: l.phone_number,
          whatsapp_number: l.has_whatsapp ? l.phone_number : null,
          short_description: l.description ? l.description.slice(0, 480) : null,
          format_tier: (l.is_featured ? "encadre" : "standard") as PrintFormatTier,
          print_status: "a_verifier" as PrintEntryStatus,
          payment_status: (l.is_featured ? "paye" : "gratuit") as PrintPaymentStatus,
          created_by: adminEmail,
          updated_by: adminEmail,
        };
      });

    if (toInsert.length === 0) {
      return {
        success: true,
        message: "Toutes les fiches Pros en ligne sont déjà dans l'annuaire papier.",
      };
    }

    const { error } = await admin
      .from("print_directory_entries")
      .insert(toInsert);

    if (error) {
      return {
        success: false,
        message: "Erreur lors de l'import des fiches Pros.",
      };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message: `${toInsert.length} entreprise(s) importée(s) depuis les fiches Pros du site ✓`,
    };
  } catch {
    return { success: false, message: "Erreur serveur." };
  }
}
