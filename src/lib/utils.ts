import { z } from "zod";
import type { PriceCurrency } from "@/types/database";

const COMOROS_COUNTRY_CODE = "269";

/**
 * Normalizes a Comoros or diaspora phone number to international E.164-like format.
 * Examples:
 * - "331 23 45" -> "+2693312345"
 * - "00269 3312345" -> "+2693312345"
 * - "+33 6 12 34 56 78" -> "+33612345678"
 * - "+262 639 12 34 56" -> "+262639123456"
 */
export function formatComorosPhone(rawInput: string): string {
  const cleaned = rawInput.trim().replace(/[^\d+]/g, "");
  if (!cleaned) return "";

  if (cleaned.startsWith("00")) {
    return `+${cleaned.slice(2)}`;
  }

  if (cleaned.startsWith("+")) {
    return cleaned;
  }

  const digits = cleaned.replace(/\D/g, "");

  // Local Comoros 7-digit number (e.g. 3312345, 7732603)
  if (digits.length === 7) {
    return `+${COMOROS_COUNTRY_CODE}${digits}`;
  }

  // Already prefixed with 269 without +
  if (digits.startsWith(COMOROS_COUNTRY_CODE) && digits.length === 10) {
    return `+${digits}`;
  }

  // Default: return with leading + if it looks like an international number
  if (digits.length >= 10) {
    return `+${digits}`;
  }

  return `+${COMOROS_COUNTRY_CODE}${digits}`;
}

/**
 * Formats a normalized phone number for readable display on mobile.
 * Example: "+2693312345" -> "+269 331 23 45"
 */
export function displayPhoneNumber(phone: string): string {
  const normalized = formatComorosPhone(phone);
  const match = normalized.match(/^\+269(\d{3})(\d{2})(\d{2})$/);
  if (match) {
    return `+269 ${match[1]} ${match[2]} ${match[3]}`;
  }
  return normalized;
}

/**
 * Validates Comoros (+269 + 7 digits), France (+33), or Mayotte/La Réunion (+262) phone numbers.
 */
export const phoneSchema = z
  .string()
  .trim()
  .min(7, "Numéro de téléphone trop court")
  .transform(formatComorosPhone)
  .refine(
    (value) => /^\+(269\d{7}|33\d{9}|262\d{9}|[1-9]\d{7,14})$/.test(value),
    "Format de numéro invalide (ex : 331 23 45 ou +269 331 23 45)",
  );

/**
 * Builds an official `https://wa.me/...` link with digits only and URL-encoded message.
 */
export function buildWhatsAppUrl(phone: string, message?: string): string {
  const normalized = formatComorosPhone(phone);
  const digitsOnly = normalized.replace(/\D/g, "");
  const baseUrl = `https://wa.me/${digitsOnly}`;

  if (!message || !message.trim()) {
    return baseUrl;
  }

  return `${baseUrl}?text=${encodeURIComponent(message.trim())}`;
}

/**
 * Builds a `tel:` link for direct dialing.
 */
export function buildTelUrl(phone: string): string {
  return `tel:${formatComorosPhone(phone)}`;
}

/**
 * Generates a URL-safe slug from French/Comorian text (removes accents and symbols).
 */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Generates a unique listing slug with a short random suffix.
 */
export function generateListingSlug(title: string): string {
  const base = slugify(title) || "fiche";
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base}-${suffix}`;
}

/**
 * Official fixed parity between Euro and Comorian Franc (Banque Centrale des Comores).
 */
export const EUR_TO_KMF_RATE = 491.96775;

/**
 * Formats a price in Comorian Francs (KMF).
 */
export function formatKmfPrice(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(Math.round(amount))} KMF`;
}

/**
 * Formats a price in Euros (EUR).
 */
export function formatEurPrice(amount: number): string {
  const isWhole = Math.abs(amount - Math.round(amount)) < 0.005;
  return `${new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  }).format(amount)} €`;
}

/**
 * Converts Euros to Comorian Francs using the official fixed parity.
 */
export function convertEurToKmf(eur: number): number {
  return Math.round(eur * EUR_TO_KMF_RATE);
}

/**
 * Converts Comorian Francs to Euros using the official fixed parity.
 */
export function convertKmfToEur(kmf: number): number {
  const raw = kmf / EUR_TO_KMF_RATE;
  if (raw > 0 && raw < 10) {
    return Math.round(raw * 10) / 10;
  }
  return Math.round(raw);
}

/**
 * Parses a user-entered numeric price string according to the chosen currency.
 */
export function parsePriceInput(
  raw: string,
  currency: PriceCurrency,
): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (currency === "EUR") {
    const cleaned = trimmed
      .replace(/\s+/g, "")
      .replace(/€/g, "")
      .replace(",", ".");
    if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) {
      const digitsOnly = cleaned.replace(/[^\d.]/g, "");
      if (!digitsOnly) return null;
      const parsed = Number.parseFloat(digitsOnly);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10_000_000) {
        return null;
      }
      return Math.round(parsed * 100) / 100;
    }
    const parsed = Number.parseFloat(cleaned);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10_000_000) {
      return null;
    }
    return Math.round(parsed * 100) / 100;
  }

  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 2_000_000_000) {
    return null;
  }
  return parsed;
}

/**
 * Formats a listing's primary price and its automatic fixed-rate equivalent.
 */
export function formatListingPrice(listing: {
  price_kmf: number | null;
  price_currency?: PriceCurrency | null;
  price_eur?: number | null;
}): { primary: string; secondary: string | null } | null {
  if (
    listing.price_currency === "EUR" &&
    listing.price_eur !== null &&
    listing.price_eur !== undefined
  ) {
    const eur = Number(listing.price_eur);
    if (!Number.isFinite(eur)) return null;
    const kmf =
      listing.price_kmf !== null && listing.price_kmf !== undefined
        ? Number(listing.price_kmf)
        : convertEurToKmf(eur);
    return {
      primary: formatEurPrice(eur),
      secondary: eur > 0 ? `≈ ${formatKmfPrice(kmf)}` : null,
    };
  }

  if (listing.price_kmf !== null && listing.price_kmf !== undefined) {
    const kmf = Number(listing.price_kmf);
    if (!Number.isFinite(kmf)) return null;
    const eur = convertKmfToEur(kmf);
    return {
      primary: formatKmfPrice(kmf),
      secondary: kmf > 0 ? `≈ ${formatEurPrice(eur)}` : null,
    };
  }

  return null;
}

/**
 * Returns true if a listing has an active paid/sponsored promotion right now.
 */
export function isActivelyFeatured(listing: {
  is_featured?: boolean | null;
  featured_until?: string | null;
}): boolean {
  if (!listing.is_featured) return false;
  if (!listing.featured_until) return true;
  const endTs = new Date(listing.featured_until).getTime();
  return Number.isFinite(endTs) && endTs > Date.now();
}

/**
 * Returns the Comoros-flag radiant gradient wash class for an island code or short label.
 */
export function getIslandBadgeWashClass(islandOrLabel: string): string {
  const normalized = islandOrLabel.trim().toLowerCase();
  if (normalized.includes("ngazidja") || normalized.includes("grande comore")) {
    return "ngazidja-yellow-wash text-[#111111]";
  }
  if (normalized.includes("ndzuwani") || normalized.includes("anjouan")) {
    return "ndzuwani-red-wash text-[#111111]";
  }
  if (normalized.includes("mwali") || normalized.includes("mohéli") || normalized.includes("moheli")) {
    return "mwali-blue-wash text-[#111111]";
  }
  return "bg-surface-variant text-surface-variant-text";
}

/**
 * Joins CSS class names safely.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
