import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BoutiqueCatalog } from "@/components/shop/BoutiqueCatalog";
import { getSiteUrl } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Boutique officielle Pajkom Comores",
  description:
    "Boutique officielle Pajkom des Comores : réservez l'annuaire physique des Pages Jaunes et commandez en KMF cartes postales, totebag, marque-page, casquette, tee-shirt et stickers à Moroni, Mutsamudu, Fomboni et pour la diaspora.",
  alternates: { canonical: "/boutique" },
};

export default function BoutiquePage() {
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Store",
        name: "Boutique officielle Pajkom Comores",
        url: `${siteUrl}/boutique`,
        description:
          "Boutique officielle de Pajkom, les Pages Jaunes des Comores : annuaire papier, cartes postales des îles Comores, totebags, casquettes, tee-shirts, marque-pages et stickers.",
        currenciesAccepted: "KMF",
        areaServed: [
          "Ngazidja",
          "Ndzuwani",
          "Mwali",
          "Maore",
          "Diaspora comorienne",
        ],
      },
      {
        "@type": "ItemList",
        itemListElement: [
          {
            "@type": "Product",
            name: "Annuaire physique officiel Pajkom Comores",
            offers: {
              "@type": "Offer",
              priceCurrency: "KMF",
              availability: "https://schema.org/PreOrder",
            },
          },
          {
            "@type": "Product",
            name: "Cartes postales des Comores (Lot de 4)",
            offers: { "@type": "Offer", price: "2000", priceCurrency: "KMF" },
          },
          {
            "@type": "Product",
            name: "Totebag Pajkom Comores",
            offers: { "@type": "Offer", price: "5000", priceCurrency: "KMF" },
          },
          {
            "@type": "Product",
            name: "Casquette brodée Pajkom Comores",
            offers: { "@type": "Offer", price: "6500", priceCurrency: "KMF" },
          },
          {
            "@type": "Product",
            name: "Tee-shirt Pajkom Comores",
            offers: { "@type": "Offer", price: "8500", priceCurrency: "KMF" },
          },
          {
            "@type": "Product",
            name: "Marque-page officiel Pajkom",
            offers: { "@type": "Offer", price: "1000", priceCurrency: "KMF" },
          },
          {
            "@type": "Product",
            name: "Pack Stickers Pajkom Comores",
            offers: { "@type": "Offer", price: "1500", priceCurrency: "KMF" },
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Où acheter l'annuaire physique Pajkom aux Comores ?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "L'annuaire physique officiel des Pages Jaunes aux Comores sera bientôt disponible en vente dans les librairies partenaires, à la poste et sur la boutique officielle Pajkom.",
            },
          },
          {
            "@type": "Question",
            name: "Comment commander les articles et cartes postales Pajkom aux Comores ?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Chaque article (cartes postales des îles, totebag, tee-shirt, casquette, marque-page, stickers) est commandable en francs comoriens (KMF) via WhatsApp avec retrait à Moroni, Mutsamudu, Fomboni ou envoi diaspora.",
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="hero-wash flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader activeTab="none" />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-5 md:gap-8 md:px-6 md:py-8"
      >
        <BoutiqueCatalog />
      </main>

      <SiteFooter activeLink="boutique" />
    </div>
  );
}
