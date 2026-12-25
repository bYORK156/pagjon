import type { IslandCode } from "@/types/database";

export const SITE_NAME = "Pajkom";
export const SITE_TITLE = "Pajkom — Annuaire & Entraide des Comores";
export const SITE_DESCRIPTION =
  "Pages Jaunes, petites annonces et réseau d'entraide des Comores (Ngazidja, Ndzuwani, Mwali) et de la diaspora.";
export const DEFAULT_SITE_URL = "https://pajkom.com";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, "");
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
    id: "samu",
    label: "SAMU / Urgences médicales",
    description: "Secours médicaux (Comores)",
    phone: "115",
    dial: "115",
  },
  {
    id: "police",
    label: "Police Nationale",
    description: "Police secours (Comores)",
    phone: "117",
    dial: "117",
  },
  {
    id: "fire",
    label: "Sapeurs-pompiers (COSEP)",
    description: "Incendie et secours (ou 112)",
    phone: "111",
    dial: "111",
  },
  {
    id: "gendarmerie",
    label: "Gendarmerie Nationale",
    description: "Secours et sécurité",
    phone: "118",
    dial: "118",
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
