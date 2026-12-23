import type { Section } from "../types";
import { any, anyYes, APPROXIMATE, has, isYes, longtext, not, text, yesNo } from "./shared";

/** 16.03: diabetes chosen in section 16 is not asked about again. */
const chosenAbove = has("s16.endocrine", "diabetes");
const diabetes = any(isYes("s18.diabetes"), chosenAbove);

export const section18: Section = {
  number: "18",
  title: "Diabetes & Metabolic Health",
  step: 5,
  rules: ["18.01", "18.04"],
  fields: [
    yesNo("s18.diabetes", "Diagnosed with diabetes?", ["18.01", "18.04", "16.03"], {
      showIf: not(chosenAbove),
      settled: { when: chosenAbove, value: "yes" },
    }),
    text("s18.type", "Type of diabetes", ["18.01"], { half: true, showIf: diabetes }),
    text("s18.date", "Date of diagnosis", ["18.01"], { half: true, help: APPROXIMATE, showIf: diabetes }),
    yesNo("s18.insulin", "Currently using insulin?", ["18.02"], { showIf: diabetes }),
    yesNo("s18.otherMedication", "Other diabetes medications?", ["18.02"], { showIf: diabetes }),
    longtext("s18.medication", "Diabetes medication, dose and frequency, if known", ["18.02"], {
      source: "rules",
      help: "“Unknown” is fine. We won’t ask for this again.",
      showIf: anyYes("s18.insulin", "s18.otherMedication"),
    }),
    text("s18.hba1c", "Most recent HbA1c, if known", ["18.01", "18.03"], { half: true, showIf: diabetes }),
    text("s18.hba1cDate", "Date of that HbA1c", ["18.03"], { source: "rules", half: true, help: APPROXIMATE, showIf: { answered: "s18.hba1c" } }),
    yesNo("s18.complications", "Diabetic complications?", ["18.03"], { showIf: diabetes }),
    longtext("s18.complicationDetails", "Description of the complications", ["18.03"], { source: "rules", showIf: isYes("s18.complications") }),
    yesNo("s18.neuropathy", "History of diabetic neuropathy?", ["18.01"], { showIf: diabetes }),
    yesNo("s18.wounds", "Non-healing wounds or ulcers?", ["18.03"], { showIf: diabetes }),
    longtext("s18.woundDetails", "Description of the wounds or ulcers", ["18.03"], { source: "rules", showIf: isYes("s18.wounds") }),
  ],
};
