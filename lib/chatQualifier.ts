import { digitsOnly } from "@/lib/consultation";
import { normalizePage } from "@/lib/newsletter";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CONCERNS = [
  "Joint or back pain",
  "Sports injury",
  "Hair restoration",
  "Longevity & wellness",
  "Something else",
] as const;
export const DURATION_CHOICES = ["Under 3 months", "3–12 months", "Over a year"] as const;
export const TRIED_CHOICES = ["Physical therapy", "Injections", "Medication", "Nothing yet"] as const;
export const START_CHOICES = ["This week", "This month", "Just researching"] as const;

export const LONGEVITY = "Longevity & wellness";

export type ChatQualifyPayload = {
  stage?: "contact" | "answers";
  firstName?: string;
  phone?: string;
  email?: string;
  smsOptIn?: boolean;
  concern?: string;
  duration?: string;
  tried?: string[];
  start?: string;
  website?: string;
  sourcePage?: string;
};

export type ChatQualifyErrors = Record<string, string>;

function oneOf(value: string | undefined, list: readonly string[]): boolean {
  return Boolean(value) && list.includes(value as string);
}

export function validateChatQualify(body: ChatQualifyPayload): ChatQualifyErrors {
  const errors: ChatQualifyErrors = {};
  const first = (body.firstName || "").trim();
  if (!first) errors.firstName = "Enter your first name.";
  else if (first.length > 80) errors.firstName = "Please keep this shorter.";
  const email = (body.email || "").trim();
  if (!email) errors.email = "Enter an email address.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
  const phone = (body.phone || "").trim();
  const digits = digitsOnly(phone);
  if (!phone) errors.phone = "Enter a mobile phone number.";
  else if (digits.length < 10 || digits.length > 15) errors.phone = "Enter a phone number with at least 10 digits.";
  if (body.stage === "answers") {
    if (!oneOf(body.concern, CONCERNS)) errors.concern = "Choose what brings you in.";
    if (body.concern !== LONGEVITY && body.duration && !oneOf(body.duration, DURATION_CHOICES)) {
      errors.duration = "Choose how long.";
    }
    if (body.tried && (!Array.isArray(body.tried) || body.tried.some((t) => !oneOf(t, TRIED_CHOICES)))) {
      errors.tried = "Choose from the options.";
    }
    if (!oneOf(body.start, START_CHOICES)) errors.start = "Choose when you would like to start.";
  } else if (body.stage !== "contact") {
    errors.stage = "Unknown step.";
  }
  return errors;
}

export function chatQualifyTags(body: ChatQualifyPayload): string[] {
  const tags = ["main website", "website chat"];
  if (body.stage === "answers") {
    if (oneOf(body.concern, CONCERNS)) tags.push(`chat: ${(body.concern as string).toLowerCase()}`);
    if (oneOf(body.start, START_CHOICES)) tags.push(`chat: start ${(body.start as string).toLowerCase()}`);
  }
  if (body.smsOptIn) tags.push("Main website · SMS opt-in requested");
  return [...new Set(tags)];
}

export function chatQualifyNote(body: ChatQualifyPayload, now: Date = new Date()): string {
  const page = normalizePage(body.sourcePage || "");
  const sms = body.smsOptIn
    ? `Yes. Optional text-reminder box was checked in the website chat on ${now.toISOString()} (UTC).`
    : "No. The optional text-reminder box was not checked.";
  const lines: string[] = [];
  if (body.stage === "answers") {
    lines.push("Main website: chat qualifier (answers)");
    if (page) lines.push(`Page: ${page}`);
    lines.push(`What brings them in: ${body.concern}`);
    lines.push(`How long: ${body.duration || (body.concern === LONGEVITY ? "not asked" : "not given")}`);
    lines.push(`Tried: ${body.tried && body.tried.length ? body.tried.join(", ") : "not given"}`);
    lines.push(`When to start: ${body.start}`);
  } else {
    lines.push("Main website: chat qualifier (contact details left, questions not yet answered)");
    if (page) lines.push(`Page: ${page}`);
  }
  lines.push(`SMS opt-in: ${sms}`);
  return lines.join("\n");
}
