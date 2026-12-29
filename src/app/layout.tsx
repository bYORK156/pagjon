import type { Metadata, Viewport } from "next";
import { Urbanist } from "next/font/google";
import type { ReactNode } from "react";
import { CookieConsentClarity } from "@/components/pwa/CookieConsentClarity";
import { InstallPromptBanner } from "@/components/pwa/InstallPromptBanner";
import { OfflineIndicator } from "@/components/pwa/OfflineIndicator";
import { BackToTopButton } from "@/components/ui/BackToTopButton";
import {
  getSiteUrl,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
} from "@/lib/constants";
import "./globals.css";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-urbanist",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE_NAME,
  },
  formatDetection: {
    telephone: true,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png?v=4", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png?v=4", sizes: "512x512", type: "image/png" },
      { url: "/icons/icon.svg?v=4", type: "image/svg+xml" },
    ],
    shortcut: [
      { url: "/icons/icon-192x192.png?v=4", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png?v=4",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  openGraph: {
    type: "website",
    locale: "fr_KM",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#EBFFE5",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={urbanist.variable}>
      <head>
        <link
          rel="preload"
          href="/fonts/material-symbols-outlined.woff2?v=2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-surface-canvas text-[#111111] font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-12 focus:items-center focus:rounded-full focus:bg-deep-charcoal focus:px-5 focus:text-sm focus:font-semibold focus:text-sun-gold"
        >
          Aller au contenu principal
        </a>
        <OfflineIndicator />
        <div className="flex min-h-screen flex-col">{children}</div>
        <BackToTopButton />
        <CookieConsentClarity />
        <InstallPromptBanner />
      </body>
    </html>
  );
}
