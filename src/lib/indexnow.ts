import { getSiteUrl } from "@/lib/constants";

export const INDEXNOW_KEY = "pajkom-indexnow-2026f9a4b7c1e8d3";

/**
 * Notifies IndexNow (Bing, Copilot, ChatGPT Search, Yandex, Seznam) of new or updated URLs.
 * Runs strictly in production against https://pajkom.com and never throws to callers.
 */
export async function notifyIndexNow(paths: string[]): Promise<void> {
  const siteUrl = getSiteUrl();
  if (!siteUrl.startsWith("https://") || siteUrl.includes("localhost")) {
    return;
  }

  const host = new URL(siteUrl).hostname;
  const urlList = Array.from(
    new Set(
      paths
        .filter(Boolean)
        .map((p) => (p.startsWith("http") ? p : `${siteUrl}${p.startsWith("/") ? p : `/${p}`}`)),
    ),
  );

  if (urlList.length === 0) return;

  try {
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${siteUrl}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Non-blocking SEO ping: never disrupt listing creation or admin actions
  }
}
