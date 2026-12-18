import { MAIN_WEBSITE_TAG } from "@/lib/consultation";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type NewsletterPayload = {
  email?: string;
  firstName?: string;
  website?: string;
  sourcePage?: string;
};

export type NewsletterErrors = Record<string, string>;

export function normalizePage(raw: string): string {
  const value = (raw || "").trim();
  if (!value) return "";
  try {
    const path = value.startsWith("http") ? new URL(value).pathname : value;
    const clean = path.split("?")[0].split("#")[0];
    if (!clean.startsWith("/")) return "";
    return clean.slice(0, 80);
  } catch {
    return "";
  }
}

export function validateNewsletter(body: NewsletterPayload): NewsletterErrors {
  const errors: NewsletterErrors = {};
  const email = (body.email || "").trim();
  if (!email) errors.email = "Enter an email address.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
  const first = (body.firstName || "").trim();
  if (first.length > 80) errors.firstName = "Please keep this shorter.";
  return errors;
}

export function newsletterTags(body: NewsletterPayload): string[] {
  const tags = [MAIN_WEBSITE_TAG, "newsletter"];
  const page = normalizePage(body.sourcePage || "");
  if (page) tags.push(`Page: ${page}`);
  return [...new Set(tags)];
}

export function newsletterNote(body: NewsletterPayload, now: Date = new Date()): string {
  const page = normalizePage(body.sourcePage || "");
  return [
    "Main website: email signup (\"The practice, by email\")",
    page ? `Page: ${page}` : "",
    `Signed up: ${now.toISOString()} (UTC)`,
    "Email only. No SMS consent was asked or given on this form.",
  ]
    .filter(Boolean)
    .join("\n");
}
