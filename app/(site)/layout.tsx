import type { Metadata, Viewport } from "next";
import "../globals.css";
import "../motion.css";
import "../reveal.css";
import "../mobile-polish.css";
import "../apply-here.css";
import Tracking, { GtmNoscript } from "@/components/Tracking";
import ChatWidget from "@/components/ChatWidget";
import HeaderNav from "@/components/HeaderNav";
import ScrollReveal from "@/components/ScrollReveal";
import DeferredClients from "@/components/DeferredClients";
import NewsletterSignup from "@/components/NewsletterSignup";
import JsonLd from "@/components/JsonLd";
import { robotsMeta } from "@/lib/metadata";
import { siteGraph } from "@/lib/schema";
import { OG_IMAGE_PATH, SITE_NAME, SITE_ORIGIN, THEME_COLOR, absoluteAsset } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: "Regen Health Physicians | Regenerative Medicine in NYC",
    template: "%s | Regen Health Physicians",
  },
  description:
    "Physician-led regenerative medicine on Madison Avenue. Consultations in person or by phone, with a written plan before you commit.",
  robots: robotsMeta(),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    images: [
      {
        url: absoluteAsset(OG_IMAGE_PATH),
        width: 1200,
        height: 630,
        alt: "Regen Health Physicians, a physician-led clinic at 575 Madison Avenue in New York City",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [absoluteAsset(OG_IMAGE_PATH)],
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-180.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=Instrument+Serif:ital@0;1&family=Inter+Tight:ital,wght@0,300;0,700;1,300&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <GtmNoscript />
        <JsonLd data={siteGraph()} />
        {children}
        <DeferredClients>
          <NewsletterSignup />
          <Tracking />
          <ChatWidget />
          <HeaderNav />
          <ScrollReveal />
        </DeferredClients>
      </body>
    </html>
  );
}
