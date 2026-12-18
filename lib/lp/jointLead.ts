/**
 * New /joint (20M MUSE) lead path. Mirrors the live funnel's NY 2 mapping (regenhealth-utah-20m
 * lib/ny2-contact-mapping.ts + attribution-fields.ts): source "Joint OA Funnel", tag "20m - applied",
 * Lead Source / Treatment Interest / landing / consent / UTM / click-id fields. The funnel assigns no owner
 * (the W20 round robin does that from the tag), so neither does this.
 * GO-LIVE DECISION: "20m - applied" starts published workflows W07, W01 and W20 (see joint-fix/notes.md).
 */
import { attributionFields, attributionNoteLines, leadSourceFrom, NY2_FIELDS, type CustomField } from "@/lib/lp/leadCommon";

export const JOINTS = ["Knee", "Hip", "Shoulder", "Other joint"] as const;
export const MUSE_QUESTIONS = [
  { id: "duration", title: "How long has it bothered you?", opts: ["Under 6 months", "6 months to 2 years", "More than 2 years"] },
  { id: "tried", title: "What have you already tried?", opts: ["Injections (cortisone or gel)", "PT or pain relievers only", "Nothing yet"] },
  {
    id: "budget",
    title: "Which best describes your plans?",
    opts: ["Ready to move forward if I qualify", "Interested, would want financing", "I need a lower-cost option first"],
  },
] as const;
export const LOW_COST = "I need a lower-cost option first";
export const CONSENT_VERSION = "muse-lp-v1";
export const SMS_CONSENT_TEXT =
  "Text me about my consultation. Msg & data rates may apply. Reply STOP to opt out. Not required to book.";

export const JOINT_TAGS = {
  applied: "20m - applied",
  page: "20m - muse lp",
  testInternal: "test: internal",
  plan: {
    "Ready to move forward if I qualify": "muse: plan ready",
    "Interested, would want financing": "muse: plan financing",
    "I need a lower-cost option first": "muse: plan lower-cost",
  } as Record<string, string>,
};

export type JointLeadBody = {
  stage?: "contact" | "qualify";
  joint?: string;
  firstName?: string;
  phone?: string;
  email?: string;
  smsConsent?: boolean;
  answers?: Record<string, string>;
  attribution?: unknown;
  website?: string;
};

export function validateJointLead(b: JointLeadBody, normalizedPhone: string | null): Record<string, string> {
  const e: Record<string, string> = {};
  if (b.stage !== "contact" && b.stage !== "qualify") e.form = "Unknown step.";
  if (!JOINTS.includes((b.joint || "") as (typeof JOINTS)[number])) e.joint = "Pick a joint.";
  const first = (b.firstName || "").trim();
  if (!first || first.length > 80) e.firstName = "Please enter your first name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((b.email || "").trim()) || (b.email || "").length > 254) e.email = "Please enter a valid email address.";
  if (!normalizedPhone) e.phone = "Enter a 10-digit U.S. mobile number.";
  if (b.smsConsent !== undefined && typeof b.smsConsent !== "boolean") e.smsConsent = "Invalid consent value.";
  if (b.stage === "qualify") {
    for (const q of MUSE_QUESTIONS) {
      const v = b.answers?.[q.id];
      if (!v || !(q.opts as readonly string[]).includes(v)) e[q.id] = "Please answer every question.";
    }
  }
  return e;
}

export function mapJointLead(b: JointLeadBody, phone: string) {
  const email = (b.email || "").trim().toLowerCase();
  const { a, fields: attr } = attributionFields(b.attribution, "/joint");
  const fields: CustomField[] = [
    { id: NY2_FIELDS.leadSource.id, key: NY2_FIELDS.leadSource.key, field_value: leadSourceFrom(a, "20M Funnel") },
    { id: NY2_FIELDS.treatmentInterest.id, key: NY2_FIELDS.treatmentInterest.key, field_value: "20M MUSE Infusion" },
    { id: NY2_FIELDS.consentTextVersion.id, key: NY2_FIELDS.consentTextVersion.key, field_value: CONSENT_VERSION },
    { id: NY2_FIELDS.consentPageUrl.id, key: NY2_FIELDS.consentPageUrl.key, field_value: "/joint" },
    ...attr,
  ];
  if (b.smsConsent === true) {
    fields.push({ id: NY2_FIELDS.smsConsent.id, key: NY2_FIELDS.smsConsent.key, field_value: "Yes" });
    fields.push({ id: NY2_FIELDS.consentTimestamp.id, key: NY2_FIELDS.consentTimestamp.key, field_value: new Date().toISOString().slice(0, 10) });
  }
  // Same tags as the live funnel: only '20m - applied' (plus test: internal). The MUSE page and plan answers are recorded in the note and consent version, not as tags, so no workflow filter sees anything new.
  const tags = [JOINT_TAGS.applied];
  if (/\+test/i.test(email)) tags.push(JOINT_TAGS.testInternal);
  const lines = [`20M MUSE landing page (/joint) · ${b.stage === "qualify" ? "step 3, qualify answers" : "step 2, contact details"}`, `Joint: ${b.joint}`];
  if (b.stage === "qualify") {
    const plan = b.answers?.budget || "";
    if (plan === "Interested, would want financing") fields.push({ id: NY2_FIELDS.fundingPath.id, key: NY2_FIELDS.fundingPath.key, field_value: "Financing" });
    for (const q of MUSE_QUESTIONS) lines.push(`${q.title} ${b.answers?.[q.id]}`);
    lines.push(plan === LOW_COST ? "Shown: $299/month joint membership path" : "Shown: Rohit consult calendar (BcuAq05l6tPYrxpbD6ZQ)");
  }
  lines.push(`SMS consent: ${b.smsConsent === true ? `yes (${CONSENT_VERSION}: "${SMS_CONSENT_TEXT}")` : "no"}`);
  const attrLines = attributionNoteLines(a);
  if (attrLines.length) lines.push("Attribution:", ...attrLines);
  return {
    contact: { firstName: (b.firstName || "").trim(), email, phone, source: "Joint OA Funnel" },
    customFields: fields,
    tags,
    note: lines.join("\n"),
  };
}
