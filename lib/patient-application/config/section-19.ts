import type { Field, Section } from "../types";
import { all, any, anyYes, APPROXIMATE, has, isYes, list, longtext, multi, text, yesNo } from "./shared";

const CLASSES = list(
  "Blood thinners or anticoagulants", "Antiplatelet medications", "Corticosteroids", "Immunosuppressants", "Biologic medications", "Pain medications",
  "Diabetes medications", "Hormone replacement therapy", "Human growth hormone", "Peptides", "Vitamins", "Herbal supplements",
  "Other over-the-counter medications",
);
/** 19.02 asks for details of these classes only. */
const DETAILED = [
  "blood-thinners-or-anticoagulants", "antiplatelet-medications", "corticosteroids", "immunosuppressants", "biologic-medications",
  "diabetes-medications", "hormone-replacement-therapy", "human-growth-hormone", "peptides",
];

export const hormoneTherapyKnown = anyYes("s12.hormoneTherapy", "s15.hormoneTherapy");

/** 19.04: current medication reported in another section, or chosen in the list below. */
const reported = any(
  anyYes("s11.immunosuppressive", "s11.biologic", "s13.products", "s14.skincare", "s18.insulin", "s18.otherMedication", "s21.immuneMedication"),
  hormoneTherapyKnown,
  { answered: "s19.classes" },
);
export const medicationConflict = all({ eq: ["s19.taking", "no"] }, reported);

const alreadyTold = (when: ReturnType<typeof isYes>, what: string) => ({
  when,
  text: `You already told us about ${what}. You don’t need to choose it or enter the details again.`,
});

export const section19: Section = {
  number: "19",
  title: "Medications & Supplements",
  step: 6,
  rules: ["19.01"],
  fields: [
    yesNo("s19.taking", "Are you currently taking any medications or supplements?", ["19.01", "19.04"], {
      source: "default",
      notes: [{
        when: medicationConflict,
        text: "You answered No here, but another answer mentions a current medication or supplement. Please change whichever is not right, or explain below.",
      }],
    }),
    longtext("s19.explanation", "Explanation (optional)", ["19.04"], { source: "rules", showIf: medicationConflict }),
    {
      id: "s19.medications", label: "Your current medications and supplements", help: "Add one entry for each. If you don’t know a dose, write “Unknown”.",
      type: "rows", source: "rules", rowLabel: "Medication", rules: ["19.01"], showIf: isYes("s19.taking"),
      row: [
        text("row.name", "Medication name", ["19.01"]),
        text("row.dose", "Dosage", ["19.01"], { half: true }),
        text("row.units", "Units", ["19.01"], { source: "rules", half: true, help: "For example, mg." }),
        text("row.frequency", "Frequency", ["19.01"], { half: true }),
        text("row.reason", "Reason for taking medication", ["19.01"], { half: true }),
      ],
    },
    multi("s19.classes", "Additional medication screening", ["19.02", "19.03"], CLASSES, {
      help: "Select all that you take now.",
      notes: [
        alreadyTold(hormoneTherapyKnown, "hormone replacement therapy"),
        alreadyTold(anyYes("s11.immunosuppressive", "s11.biologic"), "medication for an autoimmune or inflammatory condition"),
        alreadyTold(anyYes("s18.insulin", "s18.otherMedication"), "diabetes medication"),
      ],
    }),
    ...CLASSES.filter((c) => DETAILED.includes(c.value)).flatMap((c): Field[] => {
      const extra = { group: c.label, showIf: has("s19.classes", c.value) };
      return [
        text(`s19.${c.value}.name`, "Medication name", ["19.02"], { source: "rules", ...extra }),
        text(`s19.${c.value}.start`, "When treatment began", ["19.02"], { half: true, help: APPROXIMATE, ...extra }),
        text(`s19.${c.value}.reason`, "Reason prescribed", ["19.02"], { half: true, ...extra }),
      ];
    }),
  ],
};
