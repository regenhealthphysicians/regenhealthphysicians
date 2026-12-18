import { attributionFields, attributionNoteLines, leadSourceFrom, NY2_FIELDS, type CustomField } from "@/lib/lp/leadCommon";

export const PC_AREAS = ["Knee", "Hip", "Shoulder", "Lower back or neck", "Elbow, wrist or ankle", "More than one area", "Not sure"] as const;
export const PC_TYPES = ["In person", "Phone"] as const;
export const PC_TIMES = ["Morning", "Afternoon", "Evening"] as const;
export const PC_CONSENT_VERSION = "private-consult-v1";
export const PC_CONSENT_TEXT =
  "I agree that Regen Health Physicians may call or text me at the number above about my consultation request, including by automated means. Consent is not a condition of purchase. Message and data rates may apply; reply STOP to opt out. See our privacy policy and SMS terms.";

export type PrivateConsultBody = {
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  area?: string;
  consultType?: string;
  bestTime?: string;
  consent?: boolean;
  attribution?: unknown;
  website?: string;
};

export function validatePrivateConsult(b: PrivateConsultBody, phone: string | null): Record<string, string> {
  const e: Record<string, string> = {};
  if (!(b.firstName || "").trim() || (b.firstName || "").length > 80) e.firstName = "First name";
  if (!(b.lastName || "").trim() || (b.lastName || "").length > 80) e.lastName = "Last name";
  if (!phone) e.phone = "Mobile phone";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((b.email || "").trim()) || (b.email || "").length > 254) e.email = "Email";
  if (!PC_AREAS.includes((b.area || "") as (typeof PC_AREAS)[number])) e.area = "Area of concern";
  if (!PC_TYPES.includes((b.consultType || "") as (typeof PC_TYPES)[number])) e.consultType = "Preferred consultation";
  if (!PC_TIMES.includes((b.bestTime || "") as (typeof PC_TIMES)[number])) e.bestTime = "Best time to reach you";
  if (b.consent !== undefined && typeof b.consent !== "boolean") e.consent = "Consent";
  return e;
}

export function mapPrivateConsult(b: PrivateConsultBody) {
  const { a, fields: attr } = attributionFields(b.attribution, "/private-consult");
  const fields: CustomField[] = [
    { id: NY2_FIELDS.leadSource.id, key: NY2_FIELDS.leadSource.key, field_value: leadSourceFrom(a, "Website") },
    { id: NY2_FIELDS.consentPageUrl.id, key: NY2_FIELDS.consentPageUrl.key, field_value: "/private-consult" },
    { id: NY2_FIELDS.consentTextVersion.id, key: NY2_FIELDS.consentTextVersion.key, field_value: PC_CONSENT_VERSION },
    ...attr,
  ];
  if (b.consent === true) {
    fields.push({ id: NY2_FIELDS.smsConsent.id, key: NY2_FIELDS.smsConsent.key, field_value: "Yes" });
    fields.push({ id: NY2_FIELDS.consentTimestamp.id, key: NY2_FIELDS.consentTimestamp.key, field_value: new Date().toISOString().slice(0, 10) });
  }
  const tags = ["main website", "google ads lp", "private consult", `concern: ${(b.area || "").toLowerCase()}`];
  if (b.consent === true) tags.push("private consult: call/text consent");
  if (/\+test/i.test(b.email || "")) tags.push("test: internal");
  const lines = [
    "Google Ads landing page (/private-consult) · private consultation request",
    `Area of concern: ${b.area}`,
    `Preferred consultation: ${b.consultType}`,
    `Best time to reach: ${b.bestTime}`,
    `Call/text consent: ${b.consent === true ? `yes (${PC_CONSENT_VERSION})` : "no"}`,
  ];
  const al = attributionNoteLines(a);
  if (al.length) lines.push("Attribution:", ...al);
  return { tags, customFields: fields, note: lines.join("\n"), source: "Main website · Google Ads LP" };
}
