import { sanitizeAttribution, type Attribution } from "@/lib/lp/attribution";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Same rules as the funnel's normalizeIntakePhone. */
export function normalizePhone(phone: string): string | null {
  const text = (phone || "").trim();
  const digits = text.replace(/[^0-9]/g, "");
  if (/[^+0-9\s().-]/.test(text)) return null;
  if (text.startsWith("+") && /^[1-9][0-9]{7,14}$/.test(digits)) return `+${digits}`;
  if (/^[2-9][0-9]{9}$/.test(digits)) return `+1${digits}`;
  if (/^1[2-9][0-9]{9}$/.test(digits)) return `+${digits}`;
  return null;
}

export type CustomField = { id: string; key: string; field_value: string };

/** NY 2 custom fields, same ids the live /joint funnel writes (lib/ny2-contact-mapping.ts, lib/attribution-fields.ts). */
export const NY2_FIELDS = {
  leadSource: { id: "CKyGx4juL3MqQcryPZpN", key: "contact.lead_source" },
  landingPageUrl: { id: "ogKWDFJE3JdFMDLe7zV0", key: "contact.landing_page_url" },
  fundingPath: { id: "oEJGzU00KpSvTuGzvOJa", key: "contact.funding_path" },
  smsConsent: { id: "6mJ9bLcnheK5KDxpgO66", key: "contact.sms_consent" },
  consentTimestamp: { id: "f0hmiTq7qOf7E18bkyeX", key: "contact.consent_timestamp" },
  consentTextVersion: { id: "aWoxnryzTcTHrCU3ncWY", key: "contact.consent_text_version" },
  consentPageUrl: { id: "XD8LDIBViRB7DTZ3e36B", key: "contact.consent_page_url" },
  treatmentInterest: { id: "GS3tEbDTE8OYeEIyJ1aZ", key: "contact.treatment_interest" },
  utmSource: { id: "gU7rQjH5y4pzlD1e8r66", key: "contact.utm_source" },
  utmMedium: { id: "zQdBvljwyN9GJtBlcrTS", key: "contact.utm_medium" },
  utmCampaign: { id: "nhLu596qG5l2052GhKll", key: "contact.utm_campaign" },
  utmContent: { id: "4NWzWOKZ6lKVNGaIw7HD", key: "contact.utm_content" },
  utmTerm: { id: "ivbYM8w2s8YcJ38uDRHe", key: "contact.utm_term" },
  gclid: { id: "dM8a3mAhuhRx1xiPVVSL", key: "contact.google_click_id" },
  fbclid: { id: "5SlGMww0wTiqc8d9RkWu", key: "contact.fbclid" },
  referrer: { id: "RfLMjGAAr7VRCF3Z2jCu", key: "contact.referrer" },
  gbraid: { id: "8qfxM867oJI7a7Q9wcyT", key: "contact.gbraid" },
  wbraid: { id: "Ht3jqOK4Sha7o70uUuT2", key: "contact.wbraid" },
} as const;

const LEAD_SOURCE_OPTIONS = ["Meta", "Google", "Website", "20M Funnel", "Phone", "Referral", "Event", "Reactivation"];

/** Funnel rule: paid-click evidence wins, otherwise the page's default option. */
export function leadSourceFrom(a: Attribution, fallback: string): string {
  const src = (a.utm_source || "").toLowerCase();
  if (a.gclid || a.gbraid || a.wbraid || /^(google|adwords|googleads)$/.test(src)) return "Google";
  if (a.fbclid || /^(facebook|fb|instagram|ig|meta)$/.test(src)) return "Meta";
  return LEAD_SOURCE_OPTIONS.includes(fallback) ? fallback : "Website";
}

/** Attribution fields exactly as the funnel maps them (UTMs, click ids, referrer, full landing URL). */
export function attributionFields(raw: unknown, defaultLanding: string): { a: Attribution; fields: CustomField[] } {
  const a = sanitizeAttribution(raw);
  const fields: CustomField[] = [];
  const add = (f: { id: string; key: string }, v?: string) => {
    if (v) fields.push({ id: f.id, key: f.key, field_value: v });
  };
  add(NY2_FIELDS.utmSource, a.utm_source);
  add(NY2_FIELDS.utmMedium, a.utm_medium);
  add(NY2_FIELDS.utmCampaign, a.utm_campaign);
  add(NY2_FIELDS.utmTerm, a.utm_term);
  add(NY2_FIELDS.utmContent, a.utm_content);
  add(NY2_FIELDS.gclid, a.gclid);
  add(NY2_FIELDS.fbclid, a.fbclid);
  add(NY2_FIELDS.gbraid, a.gbraid);
  add(NY2_FIELDS.wbraid, a.wbraid);
  add(NY2_FIELDS.referrer, a.referrer);
  const landing = a.landing_url || (a.landing_page ? `https://regenhealthny.com${a.landing_page}` : `https://regenhealthny.com${defaultLanding}`);
  fields.push({ id: NY2_FIELDS.landingPageUrl.id, key: NY2_FIELDS.landingPageUrl.key, field_value: landing });
  return { a, fields };
}

export function attributionNoteLines(a: Attribution): string[] {
  const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "fbclid"] as const;
  const lines = keys.filter((k) => a[k]).map((k) => `${k}: ${a[k]}`);
  if (a.landing_url || a.landing_page) lines.push(`landing: ${a.landing_url || a.landing_page}`);
  if (a.referrer) lines.push(`referrer: ${a.referrer}`);
  return lines;
}

export function isLiveEnvironment(): { live: boolean; reason: string } {
  if (process.env.VERCEL_ENV !== "production") return { live: false, reason: "preview-dry-run" };
  if (process.env.CONSULTATION_DRY_RUN === "true") return { live: false, reason: "dry-run-flag" };
  if (!(process.env.HIGHLEVEL_NY2_TOKEN || "").trim()) return { live: false, reason: "missing-token" };
  return { live: true, reason: "production" };
}
