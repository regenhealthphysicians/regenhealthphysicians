import type { Section } from "../types";
import { all } from "./shared";

/** Word for word from the Patient Application PDF, page 15. Don't edit without clinic approval. */
const STATEMENTS = [
  "I confirm that the information provided is accurate and complete to the best of my knowledge.",
  "I understand that incomplete or inaccurate information may affect my medical evaluation.",
  "I understand that submitting this application does not guarantee eligibility for treatment.",
  "I understand that treatment recommendations must be made by a qualified physician following medical evaluation.",
  "I understand that certain regenerative medicine products offered by Regen Health Physicians are not FDA-approved for the proposed uses.",
  "I understand that treatments may involve risks, complications and limitations in clinical evidence.",
  "I understand that individual outcomes vary and that specific results cannot be guaranteed.",
  "I understand that patient testimonials may not reflect typical outcomes.",
  "I understand that additional medical records, diagnostic testing or specialist evaluations may be requested.",
  "I understand that treatment-specific informed consent must be completed separately before receiving treatment.",
  "I acknowledge that this application is not intended for medical emergencies.",
  "I have been provided access to the Regen Health Physicians Notice of Privacy Practices.",
];
const id = (index: number) => `s31.ack${String(index + 1).padStart(2, "0")}`;

export const allAcknowledged = all(...STATEMENTS.map((_, i) => ({ answered: id(i) })));

export const section31: Section = {
  number: "31",
  title: "Patient Acknowledgments",
  step: 10,
  rules: ["31.01", "31.02"],
  intro: "Please read each statement and tick its box.",
  fields: STATEMENTS.map((label, i) => ({
    id: id(i),
    label,
    type: "checkbox",
    rules: ["31.01"],
    required: true,
    requiredMessage: "Tick this box to continue. If you have a question about it, please call us.",
    notes: i === STATEMENTS.length - 1 ? [{ when: all(), text: "", page: { href: "/policies", label: "Read the Notice of Privacy Practices" } }] : undefined,
  })),
};
