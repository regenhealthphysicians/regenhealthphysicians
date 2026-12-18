export const CARE_AREAS = [
  "Joints and pain",
  "Recovery",
  "Longevity and healthy aging",
  "Hair restoration",
  "Skin and aesthetics",
  "Sexual health",
  "Not sure yet",
] as const;

export const DURATIONS = ["Less than 3 months", "3 to 12 months", "More than a year"] as const;

export const MODES = ["In person on Madison Avenue", "By phone"] as const;

export const CALL_TIMES = ["Weekday mornings", "Weekday afternoons", "Weekday evenings"] as const;

export type ConsultationKind = "book" | "contact";

export type ConsultationPayload = {
  kind: ConsultationKind;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  area?: string;
  duration?: string;
  mode?: string;
  bestTime?: string;
  smsOptIn?: boolean;
  subject?: string;
  message?: string;
  website?: string;
  sourcePage?: string;
  service?: string;
  symptoms?: string;
  priorCare?: string;
  timeline?: string;
  referral?: string;
  questionnaire?: boolean;
  note?: string;
};

export type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function digitsOnly(phone: string): string {
  return (phone || "").replace(/\D/g, "");
}

export function validateConsultation(body: ConsultationPayload): FieldErrors {
  const errors: FieldErrors = {};
  const email = (body.email || "").trim();
  const phone = (body.phone || "").trim();
  const phoneDigits = digitsOnly(phone);

  if (!email) errors.email = "Enter an email address.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";

  if (!phone) errors.phone = "Enter a mobile phone number.";
  else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.phone = "Enter a phone number with at least 10 digits.";
  }

  if (body.kind === "book") {
    const first = (body.firstName || "").trim();
    const last = (body.lastName || "").trim();
    if (!first) errors.firstName = "Enter your first name.";
    if (!last) errors.lastName = "Enter your last name.";
    if (!body.area || !(CARE_AREAS as readonly string[]).includes(body.area)) {
      errors.area = "Choose the closest care area.";
    }
    if (!body.duration || !(DURATIONS as readonly string[]).includes(body.duration)) {
      errors.duration = "Tell us how long this has been going on.";
    }
    if (!body.mode || !(MODES as readonly string[]).includes(body.mode)) {
      errors.mode = "Choose how you would like to meet.";
    }
    if (!body.questionnaire) {
      if (!body.bestTime || !(CALL_TIMES as readonly string[]).includes(body.bestTime)) {
        errors.bestTime = "Choose the best time to call.";
      }
    }
  } else if (body.kind === "contact") {
    const first = (body.firstName || "").trim();
    const last = (body.lastName || "").trim();
    const name = (body.name || "").trim();
    if (first && last) {
      /* preferred: separate names from the Typeform */
    } else if (name) {
      const parts = name.split(/\s+/).filter(Boolean);
      if (parts.length < 2) {
        if (!first) errors.firstName = "Enter your first name.";
        if (!last) errors.lastName = "Enter your last name.";
      }
    } else {
      if (!first) errors.firstName = "Enter your first name.";
      if (!last) errors.lastName = "Enter your last name.";
    }
    const subject = (body.subject || "").trim();
    if (!subject) errors.subject = "Add a subject.";
    const message = (body.message || "").trim();
    if (!message) errors.message = "Add a short message.";
    if (message.length > 4000) errors.message = "Please keep the message under 4,000 characters.";
  } else {
    errors.kind = "Unknown form.";
  }

  return errors;
}

export function publicSummary(body: ConsultationPayload) {
  const phoneDigits = digitsOnly(body.phone || "");
  return {
    kind: body.kind,
    email: (body.email || "").trim().toLowerCase(),
    firstName: (body.firstName || "").trim() || undefined,
    lastName: (body.lastName || "").trim() || undefined,
    name: (body.name || "").trim() || undefined,
    area: body.area,
    duration: body.duration,
    mode: body.mode,
    bestTime: body.bestTime,
    smsOptIn: Boolean(body.smsOptIn),
    subject: (body.subject || "").trim() || undefined,
    sourcePage: (body.sourcePage || "").trim() || undefined,
    service: (body.service || body.area || "").trim() || undefined,
    phoneLast4: phoneDigits.slice(-4) || undefined,
  };
}

const BLOCKED_HOST_PARTS = ["regenhealthny.com"];
const BLOCKED_PATH_PARTS = ["/api/intake", "/joint", "/20m-"];
const GHL_WEBHOOK_HOSTS = ["leadconnectorhq.com", "msgsndr.com"];
const GHL_WEBHOOK_PATH = /\/(hooks|triggers\/webhook|inbound-webhook)\//i;
const GHL_BLOCKED_PATH = /\/(forms|funnels|surveys|campaigns)\//i;

function isHighLevelInboundWebhook(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  const isGhl = GHL_WEBHOOK_HOSTS.some((part) => host === part || host.endsWith(`.${part}`));
  if (!isGhl) return false;
  if (GHL_BLOCKED_PATH.test(url.pathname)) return false;
  return GHL_WEBHOOK_PATH.test(url.pathname);
}

export function webhookIsBlocked(raw: string): boolean {
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();
    if (BLOCKED_HOST_PARTS.some((part) => host === part || host.endsWith(`.${part}`))) return true;
    const href = `${url.hostname}${url.pathname}`.toLowerCase();
    if (BLOCKED_PATH_PARTS.some((part) => href.includes(part))) return true;
    const isGhl = GHL_WEBHOOK_HOSTS.some((part) => host === part || host.endsWith(`.${part}`));
    if (isGhl && !isHighLevelInboundWebhook(url)) return true;
    return false;
  } catch {
    return true;
  }
}


export const MAIN_WEBSITE_TAG = "Main website";

function normalizeSourcePage(raw: string): string {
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

export function consultationTags(body: ConsultationPayload): string[] {
  const tags = [MAIN_WEBSITE_TAG];
  tags.push(body.kind === "contact" ? "Main website · contact" : "Main website · request");
  const page = normalizeSourcePage(body.sourcePage || "");
  if (page) tags.push(`Page: ${page}`);
  const service = (body.service || body.area || body.subject || "").trim();
  if (service) tags.push(`Service: ${service.slice(0, 80)}`);
  if (body.questionnaire) tags.push("Main website · questionnaire");
  if (body.smsOptIn) tags.push("Main website · SMS opt-in requested");
  return [...new Set(tags)];
}

function clean(value: string | undefined, max = 200): string {
  return (value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

/**
 * HighLevel contact note: only what the form already collects.
 * The SMS line records the opt-in (HighLevel's contact API has no separate consent field).
 */
export function consultationNote(body: ConsultationPayload, now: Date = new Date()): string {
  const page = normalizeSourcePage(body.sourcePage || "");
  const sms = body.smsOptIn
    ? `Yes. Optional text-reminder box was checked on the website form on ${now.toISOString()} (UTC).`
    : "No. The optional text-reminder box was not checked.";
  const lines: string[] = [];
  if (body.kind === "contact") {
    lines.push("Main website: contact form message");
    if (page) lines.push(`Page: ${page}`);
    lines.push(`Subject: ${clean(body.subject, 200)}`);
    lines.push("Message:", (body.message || "").trim().slice(0, 4000));
  } else {
    lines.push(body.questionnaire ? "Main website: consultation request (after the questions)" : "Main website: consultation request");
    if (page) lines.push(`Page: ${page}`);
    lines.push(`Care area: ${clean(body.area)}`);
    lines.push(`How long: ${clean(body.duration)}`);
    lines.push(`How to meet: ${clean(body.mode)}`);
    lines.push(`Best time to call: ${clean(body.bestTime) || "not given"}`);
    if (body.symptoms) lines.push(`Main thing to improve: ${clean(body.symptoms)}`);
    if (body.priorCare) lines.push(`Already tried care: ${clean(body.priorCare)}`);
    if (body.timeline) lines.push(`When to start: ${clean(body.timeline)}`);
    if (body.referral) lines.push(`How they heard about us: ${clean(body.referral)}`);
  }
  lines.push(`SMS opt-in: ${sms}`);
  return lines.join("\n");
}
