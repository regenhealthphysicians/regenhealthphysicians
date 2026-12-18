import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { AI_BOTS, SITE_ORIGIN, isIndexable } from "@/lib/site";

export const dynamic = "force-dynamic";

const DISALLOW = [
  "/consult",
  "/consultation-requested",
  "/joint",
  "/memberships",
  "/sms-opt-in",
  "/sms-terms",
  "/sms-privacy",
  "/qr",
  "/20m-apply",
  "/20m-book",
  "/20m-confirmed",
  "/20m-infusion",
  "/20m-infusion-light-preview",
  "/hero-a",
  "/hero-b",
  "/hero-c",
  "/hero-d",
  "/hero-e",
  "/hero-f",
  "/hero-g",
];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const sitemap = `${SITE_ORIGIN}/sitemap.xml`;
  const host = (await headers()).get("host") || "";
  if (!isIndexable(host)) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
      sitemap,
    };
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOW,
      },
      // A named group replaces the "*" group for that crawler, so repeat the disallow list here.
      // Otherwise AI crawlers would be free to fetch the funnel, SMS and test paths.
      ...AI_BOTS.map((userAgent) => ({ userAgent, allow: "/" as const, disallow: DISALLOW })),
    ],
    sitemap,
  };
}
