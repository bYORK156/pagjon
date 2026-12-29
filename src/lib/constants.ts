import type { IslandCode } from "@/types/database";

export const SITE_NAME = "Pajkom";
export const SITE_TITLE = "Pajkom — Annuaire & Entraide des Comores";
export const SITE_DESCRIPTION =
  "Les Pages Jaunes officielles des îles Comores";
export const DEFAULT_SITE_URL = "https://pajkom.com";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, "");
}

/**
 * Returns the configured official Pajkom WhatsApp number (digits only, e.g. "269XXXXXXX"),
 * or null if not yet configured or still set to a placeholder.
 */
export function getAdminWhatsApp(): string | null {
  const raw = (
    process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ??
    process.env.ADMIN_WHATSAPP ??
    ""
  ).trim();
  if (!raw || /x/i.test(raw)) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 7 || digits === "2697730000") return null;
  return digits;
}

export interface IslandOption {
  code: IslandCode;
  label: string;
  shortLabel: string;
}

export const ISLANDS: readonly IslandOption[] = [
  { code: "ngazidja", label: "Grande Comore (Ngazidja)", shortLabel: "Ngazidja" },
  { code: "ndzuwani", label: "Anjouan (Ndzuwani)", shortLabel: "Ndzuwani" },
  { code: "mwali", label: "Mohéli (Mwali)", shortLabel: "Mwali" },
  { code: "diaspora", label: "Diaspora", shortLabel: "Diaspora" },
] as const;

export interface EmergencyContact {
  id: string;
  label: string;
  description: string;
  phone: string;
  dial: string;
}

export const COMOROS_EMERGENCY_CONTACTS: readonly EmergencyContact[] = [
  {
    id: "police",
    label: "Police secours",
    description: "Urgence police (ou 117)",
    phone: "17",
    dial: "17",
  },
  {
    id: "fire",
    label: "Pompiers / COSEP",
    description: "Incendie et secours (ou 111 / 112)",
    phone: "18",
    dial: "18",
  },
  {
    id: "samu",
    label: "Hôpital / SAMU",
    description: "Urgences médicales (ou 115)",
    phone: "+269 773 25 25",
    dial: "+2697732525",
  },
  {
    id: "el-maarouf",
    label: "Hôpital El-Maarouf (Moroni)",
    description: "Grande Comore (Ngazidja)",
    phone: "+269 773 26 03",
    dial: "+2697732603",
  },
  {
    id: "hombo",
    label: "Hôpital de Hombo (Mutsamudu)",
    description: "Anjouan (Ndzuwani)",
    phone: "+269 771 00 34",
    dial: "+2697710034",
  },
  {
    id: "fomboni",
    label: "Hôpital Régional de Fomboni",
    description: "Mohéli (Mwali)",
    phone: "+269 772 03 73",
    dial: "+2697720373",
  },
] as const;

export const PWA_INSTALL_DISMISS_KEY = "pajkom_pwa_install_dismissed_at";
export const PWA_INSTALL_DISMISS_DAYS = 7;
