/** Public canonical origin. Apex is primary: www.regenhealthny.com 308s to this host on the live Vercel project. */
export const SITE_ORIGIN = "https://regenhealthny.com";
export const SITE_NAME = "Regen Health Physicians";
export const LEGAL_NAME = "Dhaliwal PLLC";
export const EMAIL = "admin@rhpny.com";
export const PHONE_DISPLAY = "(917) 905-9661";
export const PHONE_E164 = "+19179059661";
export const PHONE_SCHEMA = "+1-917-905-9661";
export const OG_IMAGE_PATH = "/images/og-default.jpg";
export const LOGO_PATH = "/images/logo-square.png";
export const THEME_COLOR = "#0f4a56";
export const CLINIC_IMAGE_PATH = "/images/clinic/madison-entrance.webp";

export const ADDRESS = {
  streetAddress: "575 Madison Ave, Suite 2300",
  addressLocality: "New York",
  addressRegion: "NY",
  postalCode: "10022",
  addressCountry: "US",
} as const;

export const ADDRESS_LINE = "575 Madison Avenue, Suite 2300, New York, NY 10022";

export const HOURS_DISPLAY = "Monday–Friday 10 AM–8 PM";

export const WEEKDAY_HOURS = { opens: "10:00", closes: "20:00" } as const;
/** Rating shown on the site as “4.8 on Google”. Count and date are not displayed. Not used in JSON-LD. */
export const GOOGLE_REVIEWS = {
  rating: 4.8,
  count: 37,
  source: "Google",
  dated: "November 2026",
} as const;

export const ENTITY_BLURB =
  "Regen Health Physicians is a physician-led regenerative medicine practice at 575 Madison Avenue, Suite 2300, New York, NY 10022. Consultations are in person or by phone at (917) 905-9661, Monday–Friday 10 AM–8 PM.";

export const FDA_DISCLAIMER =
  "Stem cell, MUSE cell and exosome products are not approved by the FDA to treat any condition. PRP is prepared with FDA-cleared devices, but its use for the purposes described here is not FDA-approved. Information on this site is educational and is not medical advice. Individual results vary, and no outcome is guaranteed.";

/** Verified official profiles (confirmed by the owner). Facebook is intentionally absent until the official page is confirmed. */
export const SOCIAL_PROFILES = [
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/regenhealthphysicians/" },
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/regenhealth-physicians" },
] as const;

export const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
] as const;

export const INDEXABLE_HOSTS = new Set(["regenhealthny.com", "www.regenhealthny.com"]);

const NOINDEX_EXACT = new Set([
  "/patient-application",
  "/consult",
  "/private-consult",
  "/consultation-requested",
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
]);

/** Paths that must stay out of the index even when the main site is open to crawlers. */
export const ALWAYS_NOINDEX = NOINDEX_EXACT;

export function isNoindexPath(path: string): boolean {
  const p = (path.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  if (NOINDEX_EXACT.has(p)) return true;
  if (p.startsWith("/consult/") || p.startsWith("/joint") || p.startsWith("/memberships/")) return true;
  if (p.startsWith("/sms-") || p.startsWith("/hero-") || p.startsWith("/20m-") || p.startsWith("/qr/")) return true;
  if (p.includes("confirmed") || p.includes("thank-you") || p.includes("consultation-requested")) return true;
  return false;
}

/**
 * Host-aware indexing. Production hosts are indexable even if a later deploy
 * is built without the ALLOW_INDEXING production env (a preview aliased to
 * the live domain was how indexing dropped after launch). Preview/app hosts
 * stay noindex unless ALLOW_INDEXING is explicitly true.
 * Set ALLOW_INDEXING=false to force noindex on every host.
 */
export function isIndexable(host?: string): boolean {
  if (process.env.ALLOW_INDEXING === "false") return false;
  if (host) {
    const hostname = host.split(":")[0].toLowerCase();
    return INDEXABLE_HOSTS.has(hostname);
  }
  if (process.env.ALLOW_INDEXING === "true") return true;
  return process.env.VERCEL_ENV === "production";
}

export function absoluteUrl(path = "/"): string {
  if (path.startsWith("http")) return path;
  if (path === "/" || path === "") return SITE_ORIGIN;
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}

export function absoluteAsset(path: string): string {
  if (!path) return absoluteUrl(OG_IMAGE_PATH);
  if (path.startsWith("http")) return path;
  return absoluteUrl(path);
}
