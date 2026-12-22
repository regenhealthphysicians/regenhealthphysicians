import type { Field, Section } from "../types";
import { APPROXIMATE, choice, files, isYes, longtext, text, YES_NO_UNSURE, yesNo } from "./shared";

/** 26.01 */
const dated = (question: Field, name: string): Field[] => [
  question,
  text(`${question.id}.date`, `Date of the ${name}`, ["26.01"], { source: "rules", help: APPROXIMATE, showIf: isYes(question.id) }),
];
/** 26.02: offered to everyone, with a "not applicable" answer, and never based on gender. */
const ifApplicable = (id: string, label: string) =>
  choice(id, label, ["26.01", "26.02"], [...YES_NO_UNSURE, { value: "na", label: "N/A" }], { sensitive: true });

export const section26: Section = {
  number: "26",
  title: "Preventative Health & Screening",
  step: 8,
  rules: ["26.02"],
  fields: [
    text("s26.physical", "Date of most recent physical examination", [], { half: true, help: APPROXIMATE }),
    text("s26.bloodwork", "Date of most recent bloodwork", [], { half: true, help: APPROXIMATE }),
    yesNo("s26.recommended", "Recommended preventative cancer screenings completed?", ["26.01"]),
    text("s26.recommendedDetails", "Types and dates of those screenings", ["26.01"], { source: "rules", help: APPROXIMATE, showIf: isYes("s26.recommended") }),
    ...dated(yesNo("s26.colonoscopy", "Colonoscopy?", ["26.01"]), "colonoscopy"),
    ...dated(ifApplicable("s26.mammogram", "Mammogram, if applicable?"), "mammogram"),
    ...dated(ifApplicable("s26.psa", "PSA screening, if applicable?"), "PSA screening"),
    ...dated(yesNo("s26.bone", "Bone density scan?", ["26.01"]), "bone density scan"),
    yesNo("s26.abnormal", "Any abnormal recent screening findings?", ["26.01"]),
    longtext("s26.abnormalDetails", "Abnormal results, if known", ["26.01"], { source: "rules", showIf: isYes("s26.abnormal") }),
    files("s26.abnormalFiles", "Records of the abnormal findings (optional)", ["26.01"], { showIf: isYes("s26.abnormal") }),
  ],
};
