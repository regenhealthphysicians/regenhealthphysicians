import type { Metadata, Viewport } from "next";
import "../globals.css";
import "./application.css";
import { SITE_ORIGIN, THEME_COLOR } from "@/lib/site";

/**
 * Root layout for the patient application. It is separate from app/(site)/layout.tsx on purpose: Tracking, Google Tag
 * Manager, ChatWidget and NewsletterSignup must never load here. Fonts are served from this site for the same reason,
 * so the page makes no third-party requests. (next/font is avoided: it adds a tag to every page of the main site.) Do not add analytics, chat or other third-party code to this file.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "New Patient Application | Regen Health Physicians",
  robots: { index: false, follow: false, nocache: true },
  referrer: "same-origin",
  icons: { icon: [{ url: "/favicon.ico", sizes: "any" }], apple: [{ url: "/icons/apple-touch-180.png", sizes: "180x180" }] },
};

/** "resizes-content" keeps the question being typed in, and the buttons, above the keyboard on Android. Safari does this by itself. */
export const viewport: Viewport = { themeColor: THEME_COLOR, interactiveWidget: "resizes-content" };

export default function ApplicationLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="pa-body">{children}</body>
    </html>
  );
}
