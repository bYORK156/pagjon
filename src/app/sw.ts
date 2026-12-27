import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from "serwist";
import { CacheFirst, ExpirationPlugin, NetworkFirst, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const STATIC_CACHE = "pajkom-static-v4";
const PAGES_CACHE = "pajkom-pages-v4";
const ACTIVE_CACHES = new Set([STATIC_CACHE, PAGES_CACHE]);

const runtimeCaching: RuntimeCaching[] = [
  // Assets statiques (JS, CSS, icônes, logo, polices auto-hébergées) : CacheFirst
  {
    matcher: ({ request, sameOrigin, url }) =>
      sameOrigin &&
      (request.destination === "style" ||
        request.destination === "script" ||
        request.destination === "font" ||
        request.destination === "image" ||
        url.pathname.startsWith("/_next/static/") ||
        url.pathname.startsWith("/icons/") ||
        url.pathname.startsWith("/fonts/") ||
        url.pathname.startsWith("/images/")),
    handler: new CacheFirst({
      cacheName: STATIC_CACHE,
      plugins: [
        new ExpirationPlugin({
          maxEntries: 80,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 jours
          maxAgeFrom: "last-used",
        }),
      ],
    }),
  },
  // Pages de consultation récentes (/, /explorer, /fiche/*) : NetworkFirst avec fallback cache
  {
    matcher: ({ request, sameOrigin, url }) =>
      sameOrigin &&
      request.mode === "navigate" &&
      (url.pathname === "/" ||
        url.pathname.startsWith("/explorer") ||
        url.pathname.startsWith("/fiche/")),
    handler: new NetworkFirst({
      cacheName: PAGES_CACHE,
      networkTimeoutSeconds: 4,
      plugins: [
        new ExpirationPlugin({
          maxEntries: 40,
          maxAgeSeconds: 7 * 24 * 60 * 60, // 7 jours
          maxAgeFrom: "last-used",
        }),
      ],
    }),
  },
  // Autres navigations publiques (ex: /publier) : NetworkFirst court
  // Exclut /admin, /gerer/* (contient edit_token) et /api/* du cache navigateur
  {
    matcher: ({ request, sameOrigin, url }) =>
      sameOrigin &&
      request.mode === "navigate" &&
      !url.pathname.startsWith("/admin") &&
      !url.pathname.startsWith("/gerer/") &&
      !url.pathname.startsWith("/api/"),
    handler: new NetworkFirst({
      cacheName: PAGES_CACHE,
      networkTimeoutSeconds: 4,
      plugins: [
        new ExpirationPlugin({
          maxEntries: 20,
          maxAgeSeconds: 24 * 60 * 60, // 24 heures
          maxAgeFrom: "last-used",
        }),
      ],
    }),
  },
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
  fallbacks: {
    entries: [
      {
        url: "/offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

serwist.addEventListeners();

// Purge les anciens caches runtime (icônes, CSS, pages) à chaque nouvelle mise en production
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("pajkom-") && !ACTIVE_CACHES.has(key),
          )
          .map((key) => caches.delete(key)),
      ),
    ),
  );
});
