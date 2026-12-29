"use client";

import { useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getAdminWhatsApp } from "@/lib/constants";
import { cn } from "@/lib/utils";

type ShopCategory = "all" | "annuaire" | "textile" | "papeterie";

interface ShopProduct {
  id: string;
  category: Exclude<ShopCategory, "all" | "annuaire">;
  name: string;
  orderName: string;
  priceLabel: string;
  description: string;
  image: string;
  imageAlt: string;
}

const SHOP_FILTERS: ReadonlyArray<{ value: ShopCategory; label: string }> = [
  { value: "all", label: "Tout (7)" },
  { value: "annuaire", label: "Annuaire" },
  { value: "textile", label: "Textile & Accessoires" },
  { value: "papeterie", label: "Papeterie" },
];

const SHOP_PRODUCTS: readonly ShopProduct[] = [
  {
    id: "totebag",
    category: "textile",
    name: "Totebag Pajkom Comores",
    orderName: "Totebag Pajkom Comores",
    priceLabel: "5 000 KMF",
    description: "Toile coton épaisse · Anses longues",
    image: "/images/shop_totebag.jpg",
    imageAlt: "Tote bag officiel Pajkom Comores",
  },
  {
    id: "casquette",
    category: "textile",
    name: "Casquette brodée Pajkom",
    orderName: "Casquette brodée Pajkom",
    priceLabel: "6 500 KMF",
    description: "Coton noir · Broderie Soleil Comores",
    image: "/images/shop_casquette.jpg",
    imageAlt: "Casquette brodée Pajkom",
  },
  {
    id: "teeshirt",
    category: "textile",
    name: "Tee-shirt Pajkom Comores",
    orderName: "Tee-shirt Pajkom Comores",
    priceLabel: "8 500 KMF",
    description: "Coton respirant · Tailles S à XXL",
    image: "/images/shop_teeshirt.jpg",
    imageAlt: "Tee-shirt officiel Pajkom Comores",
  },
  {
    id: "marquepage",
    category: "papeterie",
    name: "Marque-page Pajkom",
    orderName: "Marque-page Pajkom",
    priceLabel: "1 000 KMF",
    description: "Carton épais pelliculé · Lot de 2",
    image: "/images/shop_marquepage.jpg",
    imageAlt: "Marque-page officiel Pajkom",
  },
  {
    id: "sticker",
    category: "papeterie",
    name: "Pack Stickers Pajkom",
    orderName: "Pack Stickers Pajkom",
    priceLabel: "1 500 KMF",
    description: "Vinyle résistant · 5 autocollants",
    image: "/images/shop_sticker.jpg",
    imageAlt: "Pack de stickers officiels Pajkom",
  },
  {
    id: "cartepostale",
    category: "papeterie",
    name: "Cartes postales Comores",
    orderName: "Cartes postales des Comores",
    priceLabel: "2 000 KMF",
    description: "Lot de 4 · Ngazidja, Ndzuwani, Mwali, Maore",
    image: "/images/shop_cartepostale.jpg",
    imageAlt: "Cartes postales des îles Comores Pajkom",
  },
] as const;

const PICKUP_ZONES = [
  "Ngazidja · Moroni",
  "Ndzuwani · Mutsamudu",
  "Mwali · Fomboni",
  "Maore / Diaspora",
] as const;

export function BoutiqueCatalog() {
  const [selectedCat, setSelectedCat] = useState<ShopCategory>("all");
  const [orderItem, setOrderItem] = useState<{
    name: string;
    price: string;
  } | null>(null);
  const [pickupZone, setPickupZone] = useState<string>(PICKUP_ZONES[0]);

  const showDirectoryCard =
    selectedCat === "all" || selectedCat === "annuaire";

  const visibleProducts = SHOP_PRODUCTS.filter(
    (product) => selectedCat === "all" || product.category === selectedCat,
  );

  const adminWhatsApp = getAdminWhatsApp();

  function handleConfirmOrder() {
    if (!orderItem) return;
    const msg = `Bonjour Pajkom Comores, je souhaite commander : ${orderItem.name} (${orderItem.price}) — Retrait / livraison : ${pickupZone}.`;
    if (adminWhatsApp) {
      const url = `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      const subject = `Commande Boutique Pajkom — ${orderItem.name}`;
      window.location.href = `mailto:bonjour@pajkom.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`;
    }
    setOrderItem(null);
  }

  return (
    <>
      {/* Hero & Featured Upcoming Physical Directory */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-center gap-4 lg:col-span-6">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sun-gold-soft px-4 py-1.5 text-xs font-semibold text-charcoal-deep">
            <MaterialIcon name="storefront" className="text-[16px]" />
            <span>Boutique officielle des Comores · Pajkom</span>
          </span>

          <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.02em] text-[#111111] text-balance md:text-[42px]">
            Boutique officielle Pajkom des Comores
          </h1>

          <p className="text-base leading-relaxed text-surface-variant-text text-pretty md:text-lg">
            Pensée aux Comores pour les Comores et la diaspora : réservez
            bientôt l&apos;annuaire papier Pages Jaunes et commandez en KMF
            cartes postales, totebag, marque-page, casquette, tee-shirt et
            stickers.
          </p>

          <div
            role="group"
            aria-label="Filtrer par catégorie de la boutique"
            className="flex flex-wrap items-center gap-2"
          >
            {SHOP_FILTERS.map((filter) => {
              const isActive = selectedCat === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedCat(filter.value)}
                  className={cn(
                    "inline-flex min-h-12 items-center justify-center rounded-full px-4 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "bg-deep-charcoal font-semibold text-sun-gold"
                      : "border border-outline-variant bg-white text-[#111111] hover:bg-sun-gold-soft",
                  )}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {showDirectoryCard ? (
          <article className="flex flex-col items-center gap-5 rounded-[28px] bg-deep-charcoal p-5 text-white sm:flex-row md:p-7 lg:col-span-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/shop_annuaire.jpg"
              alt="Annuaire physique officiel Pajkom Pages Jaunes Comores"
              className="h-48 w-full shrink-0 rounded-[20px] object-cover sm:w-48"
            />
            <div className="flex flex-1 flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-sun-gold px-3 py-1 text-xs font-semibold text-charcoal-deep">
                  Bientôt disponible
                </span>
                <span className="text-sm font-semibold text-sun-gold tabular-nums">
                  Édition 2027
                </span>
              </div>
              <h2 className="text-xl font-semibold text-white md:text-2xl">
                Annuaire physique Pajkom
              </h2>
              <p className="text-sm leading-relaxed text-dark-surface-variant-text text-pretty md:text-base">
                Bientôt en vente en librairies, à la poste et ici en ligne.
                Laissez votre numéro pour être prévenu dès sa sortie.
              </p>
              <button
                type="button"
                onClick={() =>
                  setOrderItem({
                    name: "Annuaire physique Pajkom",
                    price: "Bientôt · Précommande",
                  })
                }
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sun-gold px-5 text-sm font-semibold text-charcoal-deep transition-transform duration-150 hover:scale-[1.02] sm:w-fit"
              >
                <MaterialIcon
                  name="notifications_active"
                  className="text-[20px]"
                />
                <span>Me prévenir à la sortie</span>
              </button>
            </div>
          </article>
        ) : null}
      </section>

      {/* Merchandise Grid (6 KMF Products) */}
      {visibleProducts.length > 0 ? (
        <section
          aria-label="Catalogue articles officiels"
          className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
        >
          {visibleProducts.map((product) => (
            <article
              key={product.id}
              className="flex h-full flex-col justify-between gap-4 rounded-[24px] border border-outline-variant bg-white p-4 md:p-5"
            >
              <div className="flex flex-col gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  className="h-48 w-full rounded-[16px] object-cover"
                />
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-semibold text-[#111111] md:text-lg">
                    {product.name}
                  </h3>
                  <span className="shrink-0 text-base font-semibold text-[#111111] tabular-nums md:text-lg">
                    {product.priceLabel}
                  </span>
                </div>
                <p className="text-sm text-surface-variant-text md:text-base">
                  {product.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setOrderItem({
                    name: product.orderName,
                    price: product.priceLabel,
                  })
                }
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-deep-charcoal px-4 text-sm font-semibold text-white transition-colors hover:text-sun-gold md:text-base"
              >
                <MaterialIcon
                  name="shopping_bag"
                  className="text-[20px] text-sun-gold"
                />
                <span>Commander</span>
              </button>
            </article>
          ))}
        </section>
      ) : null}

      {/* Delivery & GEO FAQ Comores */}
      <section
        aria-labelledby="faq-boutique"
        className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
      >
        <article className="flex h-full flex-col justify-between gap-5 rounded-[28px] border border-outline-variant bg-sun-gold-soft p-5 md:p-7 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-deep-charcoal text-sun-gold">
              <MaterialIcon name="local_shipping" className="text-[24px]" />
            </span>
            <h2 className="text-xl font-semibold text-charcoal-deep md:text-2xl">
              Retrait &amp; Livraison Comores
            </h2>
            <p className="text-sm leading-relaxed text-charcoal-deep/90 text-pretty md:text-base">
              Retrait rapide à Moroni, Mutsamudu et Fomboni. Expédition
              inter-îles et vers la diaspora comorienne sur demande WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setOrderItem({
                name: "Information livraison Pajkom",
                price: "Sur devis WhatsApp",
              })
            }
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sun-gold px-5 text-sm font-semibold text-charcoal-deep transition-transform hover:scale-[1.01] md:text-base"
          >
            <MaterialIcon name="chat" className="text-[20px] text-whatsapp" />
            <span>Contacter sur WhatsApp</span>
          </button>
        </article>

        <div className="flex h-full flex-col gap-4 rounded-[28px] border border-outline-variant bg-white p-5 md:p-7 lg:col-span-7">
          <h2
            id="faq-boutique"
            className="text-xl font-semibold text-[#111111] md:text-2xl"
          >
            Questions fréquentes · Comores &amp; Diaspora
          </h2>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5 rounded-[20px] border border-outline-variant bg-surface-canvas p-4 md:p-5">
              <h3 className="text-base font-semibold text-[#111111]">
                Où acheter l&apos;annuaire physique Pajkom aux Comores ?
              </h3>
              <p className="text-sm leading-relaxed text-surface-variant-text text-pretty md:text-base">
                L&apos;annuaire officiel des Pages Jaunes aux Comores sera
                bientôt en vente dans les librairies partenaires, à la poste et
                sur cette boutique officielle Pajkom.
              </p>
            </div>
            <div className="flex flex-col gap-1.5 rounded-[20px] border border-outline-variant bg-surface-canvas p-4 md:p-5">
              <h3 className="text-base font-semibold text-[#111111]">
                Comment commander les articles et cartes postales en KMF ?
              </h3>
              <p className="text-sm leading-relaxed text-surface-variant-text text-pretty md:text-base">
                Chaque article (cartes postales des îles, totebag, casquette,
                tee-shirt, marque-page, stickers) se commande en francs
                comoriens via WhatsApp pour Ngazidja, Ndzuwani, Mwali, Maore et
                la diaspora.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Order Modal */}
      {orderItem ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/60 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOrderItem(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
            className="flex w-full max-w-md flex-col gap-5 rounded-[28px] border border-outline-variant bg-white p-6 md:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-sun-gold px-3.5 py-1 text-xs font-semibold text-charcoal-deep">
                Commande Pajkom
              </span>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setOrderItem(null)}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-surface-canvas text-[#111111]"
              >
                <MaterialIcon name="close" className="text-[22px]" />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <h2
                id="order-modal-title"
                className="text-xl font-semibold text-[#111111]"
              >
                {orderItem.name}
              </h2>
              <p className="text-base font-medium text-surface-variant-text tabular-nums">
                {orderItem.price}
              </p>
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[#111111]">
                Île ou zone de retrait
              </span>
              <select
                value={pickupZone}
                onChange={(e) => setPickupZone(e.target.value)}
                className="min-h-12 rounded-2xl border border-outline-variant bg-surface-canvas px-4 text-base text-[#111111]"
              >
                {PICKUP_ZONES.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleConfirmOrder}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sun-gold px-5 text-base font-semibold text-charcoal-deep"
            >
              <MaterialIcon
                name={adminWhatsApp ? "chat" : "mail"}
                className={
                  adminWhatsApp
                    ? "text-[20px] text-whatsapp"
                    : "text-[20px] text-charcoal-deep"
                }
              />
              <span>
                {adminWhatsApp
                  ? "Confirmer sur WhatsApp"
                  : "Confirmer par e-mail"}
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
