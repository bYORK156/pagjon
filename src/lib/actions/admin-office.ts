"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type {
  AdminDocStatus,
  AdminDocType,
  AdminDocumentRow,
  AdminNoteCategory,
  AdminNotePriority,
  AdminNoteRow,
  AdminNoteStatus,
  Json,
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
  doc_type: z.enum(["document", "spreadsheet", "contract", "report"]),
  status: z.enum(["draft", "review", "signed", "archived"]).default("draft"),
  content: z.string().max(100000).default(""),
  sheet_data: z.unknown().nullable().optional(),
  amount_kmf: z.number().int().min(0).max(999999999).nullable().optional(),
  currency: z.enum(["KMF", "EUR"]).default("KMF"),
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

export async function saveAdminDocumentAction(input: {
  id?: string;
  title: string;
  doc_type: AdminDocType;
  status?: AdminDocStatus;
  content?: string;
  sheet_data?: Json | null;
  amount_kmf?: number | null;
  currency?: "KMF" | "EUR";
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
      message: "Nouveau document créé et sauvegardé.",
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
