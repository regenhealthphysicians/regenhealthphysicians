import { MAIN_WEBSITE_TAG } from "@/lib/consultation";
import { normalizePage } from "@/lib/newsletter";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PARTNER_CLINIC_TYPES = [
  "Wellness",
  "Sports",
  "Physical therapy",
  "Chiropractic",
  "Other",
] as const;

export type PartnerClinicType = (typeof PARTNER_CLINIC_TYPES)[number];

export type PartnerPayload = {
  firstName?: string;
  lastName?: string;
  clinicName?: string;
  clinicType?: string;
  role?: string;
  email?: string;
  phone?: string;
  cityState?: string;
  message?: string;
  website?: string;
  sourcePage?: string;
};

export type PartnerErrors = Record<string, string>;

export function isPartnerClinicType(value: string): value is PartnerClinicType {
  return (PARTNER_CLINIC_TYPES as readonly string[]).includes(value);
}

export function validatePartner(body: PartnerPayload): PartnerErrors {
  const errors: PartnerErrors = {};
  const first = (body.firstName || "").trim();
  const last = (body.lastName || "").trim();
  const clinic = (body.clinicName || "").trim();
  const type = (body.clinicType || "").trim();
  const email = (body.email || "").trim();
  const role = (body.role || "").trim();
  const phone = (body.phone || "").trim();
  const city = (body.cityState || "").trim();
  const message = (body.message || "").trim();

  if (!first) errors.firstName = "Enter a first name.";
  else if (first.length > 80) errors.firstName = "Please keep this shorter.";
  if (!last) errors.lastName = "Enter a last name.";
  else if (last.length > 80) errors.lastName = "Please keep this shorter.";
  if (!clinic) errors.clinicName = "Enter a clinic name.";
  else if (clinic.length > 120) errors.clinicName = "Please keep this shorter.";
  if (!type) errors.clinicType = "Choose a clinic type.";
  else if (!isPartnerClinicType(type)) errors.clinicType = "Choose a clinic type from the list.";
  if (role.length > 80) errors.role = "Please keep this shorter.";
  if (!email) errors.email = "Enter an email address.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
  if (phone && phone.replace(/\D/g, "").length < 7) errors.phone = "Enter a valid phone number.";
  if (city.length > 80) errors.cityState = "Please keep this shorter.";
  if (message.length > 2000) errors.message = "Please keep this shorter.";
  return errors;
}

export function partnerTags(body: PartnerPayload): string[] {
  const type = (body.clinicType || "").trim();
  const tags = [MAIN_WEBSITE_TAG, "partner inquiry"];
  if (isPartnerClinicType(type)) tags.push(`partner: ${type}`);
  return [...new Set(tags)];
}

export function partnerNote(body: PartnerPayload): string {
  const lines = [
    "Partner inquiry from the main website.",
    `Clinic: ${(body.clinicName || "").trim()}`,
    `Type: ${(body.clinicType || "").trim()}`,
  ];
  const role = (body.role || "").trim();
  const city = (body.cityState || "").trim();
  const page = normalizePage(body.sourcePage || "");
  const message = (body.message || "").trim();
  if (role) lines.push(`Role: ${role}`);
  if (city) lines.push(`City / state: ${city}`);
  if (page) lines.push(`Page: ${page}`);
  if (message) lines.push("", message);
  return lines.join("\n");
}
