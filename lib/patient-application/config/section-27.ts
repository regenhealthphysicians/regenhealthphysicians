import type { Section } from "../types";
import { has, list, multi, other, text } from "./shared";

const CONDITIONS = [
  ...list(
    "Diabetes", "Heart disease", "Stroke", "Hypertension", "Cancer", "Leukemia", "Kidney disease", "Thyroid disorders", "Autoimmune conditions",
    "Neurological disorders", "Arthritis", "Blood clotting disorders", "Hormonal disorders", "Respiratory disease", "Mental health disorders",
  ),
  other("Other hereditary medical conditions"),
];

export const section27: Section = {
  number: "27",
  title: "Family Medical History",
  step: 8,
  rules: ["27.01"],
  fields: [
    // Rule 27.01 needs "none" and "Unknown", which the PDF's list leaves out.
    multi("s27.conditions", "Immediate biological family history", ["27.01", "G05", "G06"], [
      ...CONDITIONS,
      { value: "none", label: "None", kind: "none" },
      { value: "unsure", label: "Unknown", kind: "unsure" },
    ]),
    ...CONDITIONS.flatMap((c) => {
      const extra = { source: "rules" as const, group: c.label, half: true, showIf: has("s27.conditions", c.value) };
      const id = c.value === "other" ? "other-conditions" : c.value;
      return [
        text(`s27.${id}.relative`, "Relative or relationship", ["27.01"], { ...extra, help: "“Unknown” is fine." }),
        text(`s27.${id}.details`, "Details (optional)", ["27.01"], extra),
      ];
    }),
  ],
};
