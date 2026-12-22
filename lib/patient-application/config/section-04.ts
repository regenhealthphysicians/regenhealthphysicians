import type { Section } from "../types";
import { anyYes, APPROXIMATE, isYes, longtext, text, yesNo } from "./shared";

const treated = anyYes("s04.currentTreatment", "s04.priorTreatment");
const NOT_APPLICABLE = "Write “N/A” if this doesn’t apply.";

/** 04 Primary Diagnosis & Treatment Goals. Shown to everyone, so rules 03.02 and 04.04 always hold. */
export const section04: Section = {
  number: "04",
  title: "Primary Diagnosis & Treatment Goals",
  step: 2,
  rules: ["03.02", "04.04"],
  fields: [
    yesNo("s04.diagnosed", "Have you been diagnosed with a medical condition related to your main concern?", ["04.01"], { source: "default" }),
    text("s04.concern", "Primary medical diagnosis or health concern", ["04.01"]),
    text("s04.onset", "When did symptoms first begin?", ["04.01"], { help: APPROXIMATE }),
    text("s04.diagnosisDate", "When were you officially diagnosed?", ["04.01"], { help: APPROXIMATE, showIf: isYes("s04.diagnosed") }),
    text("s04.diagnosedBy", "Who diagnosed your condition?", ["04.01"], { showIf: isYes("s04.diagnosed") }),
    longtext("s04.symptoms", "Current symptoms", ["04.01", "04.04"], { help: NOT_APPLICABLE }),
    {
      id: "s04.trajectory",
      label: "Have symptoms improved, worsened or remained unchanged?",
      type: "choice",
      rules: ["04.04"],
      options: [
        { value: "improved", label: "Improved" },
        { value: "worsened", label: "Worsened" },
        { value: "unchanged", label: "Remained unchanged" },
        { value: "unsure", label: "Unsure", kind: "unsure" },
        { value: "na", label: "N/A" },
      ],
    },
    text("s04.frequency", "How frequently do you experience symptoms?", ["04.04"], { help: NOT_APPLICABLE }),
    longtext("s04.impact", "How does the condition affect daily life?", ["04.04"], { help: NOT_APPLICABLE }),
    yesNo("s04.currentTreatment", "Are you currently receiving treatment for this condition?", ["04.02"]),
    longtext("s04.currentDetails", "Current treatment details", ["04.02"], { source: "rules", showIf: isYes("s04.currentTreatment") }),
    yesNo("s04.priorTreatment", "Have you previously had treatment for this condition?", ["04.02"], { source: "default" }),
    longtext("s04.tried", "What treatments have you previously tried?", ["04.02"], { showIf: isYes("s04.priorTreatment") }),
    text("s04.treatmentDates", "Treatment dates", ["04.02"], { source: "rules", help: APPROXIMATE, showIf: treated }),
    longtext("s04.effectiveness", "How effective were those treatments?", ["04.02"], { showIf: treated }),
    longtext("s04.complications", "Treatment complications", ["04.02"], { source: "rules", help: NOT_APPLICABLE, showIf: treated }),
    yesNo("s04.surgery", "Have you been recommended for surgery?", ["04.03"]),
    text("s04.surgeryProcedure", "Recommended procedure (optional)", ["04.03"], { source: "rules", half: true, showIf: isYes("s04.surgery") }),
    text("s04.surgeryTiming", "Timing (optional)", ["04.03"], { source: "rules", half: true, showIf: isYes("s04.surgery") }),
    longtext("s04.goals", "Primary goals for seeking care", ["04.04"]),
    longtext("s04.activities", "Activities you would like to return to", ["04.04"], { help: NOT_APPLICABLE }),
    longtext("s04.improvement", "What would you consider a meaningful improvement?", ["04.04"]),
    longtext("s04.teamConcerns", "Specific concerns for the medical team", ["04.04"]),
  ],
};
