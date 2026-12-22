import type { Section } from "../types";
import { SETTINGS } from "./settings";
import { APPROXIMATE, isYes, text, yesNo } from "./shared";

/** 02 Referral & Consultation Preferences. */
export const section02: Section = {
  number: "02",
  title: "Referral & Consultation Preferences",
  step: 1,
  rules: [],
  fields: [
    {
      id: "s02.source",
      label: "How did you hear about Regen Health Physicians?",
      type: "multi",
      rules: ["02.01", "G05"],
      options: [
        { value: "google", label: "Google" },
        { value: "facebook", label: "Facebook" },
        { value: "instagram", label: "Instagram" },
        { value: "tiktok", label: "TikTok" },
        { value: "youtube", label: "YouTube" },
        { value: "physician", label: "Physician referral" },
        { value: "previous-patient", label: "Previous patient" },
        { value: "friend-family", label: "Friend or family member" },
        { value: "athlete-public-figure", label: "Professional athlete or public figure" },
        { value: "other", label: "Other", kind: "other" },
      ],
    },
    text("s02.referrer", "Who referred you, if applicable?", ["02.01"], {
      showIf: { includes: ["s02.source", "physician", "previous-patient", "friend-family", "athlete-public-figure"] },
    }),
    yesNo("s02.previousPatient", "Have you previously been a patient of Regen Health Physicians?", ["02.02"]),
    text("s02.priorVisitDate", "Prior visit date (optional)", ["02.02"], { source: "rules", help: APPROXIMATE, showIf: isYes("s02.previousPatient") }),
    text("s02.priorClinic", "Prior visit clinic (optional)", ["02.02"], { source: "rules", showIf: isYes("s02.previousPatient") }),
    {
      id: "s02.clinic",
      label: "Preferred clinic location",
      type: "choice",
      rules: ["02.03"],
      options: SETTINGS.clinics.map(({ value, label }) => ({ value, label })),
      notes: SETTINGS.clinics.map((c) => ({ when: { eq: ["s02.clinic", c.value] }, text: c.timeZoneNote })),
    },
    {
      id: "s02.method",
      label: "Preferred consultation method",
      type: "choice",
      rules: ["02.03"],
      options: [
        { value: "in-person", label: "In person" },
        { value: "telephone", label: "Telephone" },
        { value: "no-preference", label: "No preference" },
      ],
    },
    {
      id: "s02.unavailable",
      label: "This clinic doesn’t offer that consultation method. What would you prefer?",
      type: "choice",
      rules: ["02.03", "02.04"],
      source: "rules",
      showIf: { derived: "clinicUnavailable" },
      options: [
        { value: "call-back", label: "Call-back" },
        { value: "alternate-clinic", label: "Alternate clinic" },
      ],
    },
    yesNo("s02.travel", "Are you willing to travel for treatment if recommended?", ["02.04"]),
    text("s02.begin", "When are you hoping to begin treatment, if eligible?", []),
  ],
};
