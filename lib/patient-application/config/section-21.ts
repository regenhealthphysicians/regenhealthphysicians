import type { Section } from "../types";
import { anyYes, APPROXIMATE, longtext, text, yesNo } from "./shared";

const infection = anyYes("s21.active", "s21.fever", "s21.antibiotics", "s21.recurring");
export const confidential = anyYes("s21.hepatitis", "s21.hiv", "s21.transplant", "s21.immuneMedication");
const wound = anyYes("s21.wounds", "s21.hospitalized");
const PRIVATE = { sensitive: true };

export const section21: Section = {
  number: "21",
  title: "Infection & Immune Health",
  step: 6,
  rules: [],
  fields: [
    yesNo("s21.active", "Currently have an active infection?", ["21.01"]),
    yesNo("s21.fever", "Recent fever?", ["21.01"]),
    yesNo("s21.antibiotics", "Recently completed antibiotics?", ["21.01"]),
    yesNo("s21.recurring", "History of recurring infections?", ["21.01"]),
    text("s21.status", "Current status", ["21.01"], { source: "rules", group: "About the infection or fever", half: true, showIf: infection }),
    text("s21.date", "Approximate date", ["21.01"], { source: "rules", group: "About the infection or fever", half: true, showIf: infection }),
    longtext("s21.treatment", "Diagnosis and treatment", ["21.01"], { source: "rules", group: "About the infection or fever", showIf: infection }),
    text("s21.followUp", "Clinician follow-up", ["21.01"], { source: "rules", group: "About the infection or fever", showIf: infection }),
    yesNo("s21.hepatitis", "Diagnosed with hepatitis B or C?", ["21.02"], PRIVATE),
    yesNo("s21.hiv", "Diagnosed with HIV?", ["21.02"], PRIVATE),
    yesNo("s21.wounds", "Open wounds or active skin infections?", ["21.03"]),
    yesNo("s21.hospitalized", "Recent hospitalization due to infection?", ["21.03"]),
    text("s21.woundLocation", "Location", ["21.03"], { source: "rules", group: "About the wound, skin infection or hospitalization", showIf: wound }),
    text("s21.woundDate", "Date", ["21.03"], { source: "rules", group: "About the wound, skin infection or hospitalization", half: true, help: APPROXIMATE, showIf: wound }),
    text("s21.woundStatus", "Status", ["21.03"], { source: "rules", group: "About the wound, skin infection or hospitalization", half: true, help: "For example, healing or healed.", showIf: wound }),
    yesNo("s21.transplant", "Previous organ or tissue transplant?", ["21.02"], PRIVATE),
    yesNo("s21.immuneMedication", "Current immune-suppressing medications?", ["21.02", "19.03"], PRIVATE),
    longtext("s21.confidentialDetails", "Details you would like our clinicians to know (optional)", ["21.02"], { source: "rules", ...PRIVATE, showIf: confidential }),
    text("s21.vaccination", "Date of most recent vaccination", ["21.04"], { ...PRIVATE, help: APPROXIMATE }),
    text("s21.vaccineType", "Type of vaccine (optional)", ["21.04"], { source: "rules", showIf: { answered: "s21.vaccination" } }),
  ],
};
