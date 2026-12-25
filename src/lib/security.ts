import { headers } from "next/headers";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const MAX_STORE_ENTRIES = 5_000;
const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Extracts a best-effort client IP from reverse proxy headers (Hostinger / Nginx / Cloudflare).
 */
export async function getClientIp(): Promise<string> {
  try {
    const h = await headers();
    const forwarded = h.get("x-forwarded-for");
    if (forwarded) {
      const first = forwarded.split(",")[0]?.trim();
      if (first) return first.slice(0, 64);
    }
    const realIp = h.get("x-real-ip")?.trim();
    if (realIp) return realIp.slice(0, 64);
    const cfIp = h.get("cf-connecting-ip")?.trim();
    if (cfIp) return cfIp.slice(0, 64);
  } catch {
    // Fallback if called outside a request context
  }
  return "unknown";
}

/**
 * In-memory fixed-window rate limiter for Server Actions.
 * Prevents brute-force logins, spam publications, and edit_token enumeration.
 */
export function checkRateLimit(
  bucket: string,
  identifier: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const key = `${bucket}:${identifier}`;

  // Opportunistic cleanup to keep memory bounded
  if (rateLimitStore.size > MAX_STORE_ENTRIES) {
    for (const [k, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(k);
      }
    }
    if (rateLimitStore.size > MAX_STORE_ENTRIES) {
      rateLimitStore.clear();
    }
  }

  const existing = rateLimitStore.get(key);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Verifies real file magic bytes for uploaded images (JPEG, PNG, WebP).
 */
export function hasValidImageSignature(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 12) return false;

  if (mime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mime === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }

  return false;
}

/**
 * Verifies real file magic bytes for uploaded voice notes (WebM, MP4/M4A, MP3, OGG).
 */
export function hasValidAudioSignature(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 12) return false;

  if (mime === "audio/webm") {
    // EBML header: 1A 45 DF A3
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }

  if (mime === "audio/ogg") {
    return buffer.subarray(0, 4).toString("ascii") === "OggS";
  }

  if (mime === "audio/mp4" || mime === "audio/x-m4a") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }

  if (mime === "audio/mpeg") {
    const isId3 = buffer.subarray(0, 3).toString("ascii") === "ID3";
    const secondByte = buffer[1] ?? 0;
    const isFrameSync = buffer[0] === 0xff && (secondByte & 0xe0) === 0xe0;
    return isId3 || isFrameSync;
  }

  return false;
}

/**
 * Safely extracts an object path from a Supabase Storage public URL,
 * verifying the origin and rejecting path traversal segments.
 */
export function extractSafeStoragePath(
  publicUrl: string,
  bucket: string,
): string | null {
  try {
    const parsed = new URL(publicUrl);
    const configuredSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (configuredSupabase) {
      const expectedOrigin = new URL(configuredSupabase).origin;
      if (parsed.origin !== expectedOrigin) {
        return null;
      }
    }

    const prefix = `/storage/v1/object/public/${bucket}/`;
    if (!parsed.pathname.startsWith(prefix)) {
      return null;
    }

    const objectPath = decodeURIComponent(parsed.pathname.slice(prefix.length));
    if (
      !objectPath ||
      objectPath.startsWith("/") ||
      objectPath.includes("..") ||
      objectPath.includes("\\")
    ) {
      return null;
    }

    return objectPath;
  } catch {
    return null;
  }
}
