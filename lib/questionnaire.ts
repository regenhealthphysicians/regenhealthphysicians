import { CARE_AREAS, DURATIONS, MODES } from "@/lib/consultation";
import type { TypeformStep } from "@/components/TypeformFlow";

export const SYMPTOMS = [
  "Pain, stiffness, or limited movement",
  "Recovery after sport or a procedure",
  "Hair thinning or hair loss",
  "Skin quality or appearance",
  "Energy, sleep, or healthy aging",
  "Sexual function or comfort",
  "I'm not sure yet — I'd like to talk it through",
] as const;

export const PRIOR_CARE = [
  "Not yet",
  "Yes, conservative or at-home care",
  "Yes, procedures or specialist care",
  "I'd rather discuss this on the consultation",
] as const;

export const TIMELINES = [
  "As soon as it's appropriate",
  "In the next month or two",
  "In the next few months",
  "I'm just exploring for now",
] as const;

export const REFERRALS = [
  "Google or another search",
  "A physician or other clinician",
  "A friend or family member",
  "Instagram or social media",
  "I've been here before",
  "Somewhere else",
] as const;

export const QUESTIONNAIRE_STEPS: TypeformStep[] = [
  {
    id: "area",
    type: "choice",
    title: "What would you like help with?",
    lead: "Choose the closest fit. You can add more on the consultation.",
    options: CARE_AREAS,
    columns: 2,
  },
  {
    id: "symptoms",
    type: "choice",
    title: "What's the main thing you're hoping to improve?",
    lead: "This just helps us prepare. No medical detail is needed here.",
    options: SYMPTOMS,
    columns: 2,
  },
  {
    id: "duration",
    type: "choice",
    title: "How long has this been going on?",
    options: DURATIONS,
    columns: 3,
  },
  {
    id: "priorCare",
    type: "choice",
    title: "Have you already tried care for this?",
    options: PRIOR_CARE,
    columns: 2,
  },
  {
    id: "timeline",
    type: "choice",
    title: "When are you hoping to get started?",
    lead: "There's no pressure to book treatment on the consultation.",
    options: TIMELINES,
    columns: 2,
  },
  {
    id: "mode",
    type: "choice",
    title: "How would you like to meet?",
    options: MODES,
    columns: 2,
  },
  {
    id: "referral",
    type: "choice",
    title: "How did you hear about us?",
    options: REFERRALS,
    columns: 2,
  },
];

export const QUIZ_FIELD_IDS = [
  "area",
  "symptoms",
  "duration",
  "priorCare",
  "timeline",
  "mode",
  "referral",
] as const;

/** HighLevel contact custom-field query keys (the fieldKey without the `contact.` prefix). */
export const QUIZ_CALENDAR_PARAMS = {
  area: "care_area",
  symptoms: "main_symptom",
  duration: "issue_duration",
  priorCare: "already_tried",
  timeline: "start_timeline",
  mode: "meeting_preference",
  referral: "referral_source",
} as const satisfies Record<(typeof QUIZ_FIELD_IDS)[number], string>;

export const QUIZ_COMBINED_PARAM = "website_quiz_answers";

export function questionnaireNote(values: Record<string, string | boolean>): string {
  const lines = [
    "Main website questionnaire",
    `What would you like help with?: ${values.area || ""}`,
    `What's the main thing you're hoping to improve?: ${values.symptoms || ""}`,
    `How long has this been going on?: ${values.duration || ""}`,
    `Have you already tried care for this?: ${values.priorCare || ""}`,
    `When are you hoping to get started?: ${values.timeline || ""}`,
    `How would you like to meet?: ${values.mode || ""}`,
    `How did you hear about us?: ${values.referral || ""}`,
    `SMS opt-in: ${values.smsOptIn ? "yes" : "no"}`,
  ];
  return lines.join("\n");
}
