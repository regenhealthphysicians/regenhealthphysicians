import type { Section } from "../types";
import { inflammatoryDiagnosisElsewhere, OPENS } from "./routing";
import { any, anyYes, APPROXIMATE, files, has, isNoOrUnsure, isYes, longtext, not, recordsHelp, text, yesNo } from "./shared";

const diagnosed = any(isYes("s11.diagnosed"), inflammatoryDiagnosisElsewhere);
/** Unsure is never treated as No (G04), so only "No" hides the follow-ups. */
const mayApply = any(has("s11.diagnosed", "yes", "unsure"), inflammatoryDiagnosisElsewhere);

export const section11: Section = {
  number: "11",
  title: "Autoimmune & Chronic Inflammatory Conditions",
  step: 4,
  rules: ["11.00", "ROUTE.1"],
  showIf: OPENS["11"],
  intro: "These concerns require individual physician review.",
  fields: [
    yesNo("s11.diagnosed", "Have you been diagnosed with an autoimmune or inflammatory disorder?", ["11.01", "16.03"], {
      showIf: not(inflammatoryDiagnosisElsewhere),
      settled: { when: inflammatoryDiagnosisElsewhere, value: "yes" },
    }),
    text("s11.diagnosis", "What is your diagnosis?", ["11.01", "16.03"], { half: true, help: "If you have more than one, list each.", showIf: diagnosed }),
    text("s11.date", "When were you diagnosed?", ["11.01"], { half: true, help: APPROXIMATE, showIf: diagnosed }),
    yesNo("s11.flare", "Are you currently experiencing a flare-up?", ["11.02"], { showIf: mayApply }),
    longtext("s11.flareSymptoms", "Current symptoms", ["11.02"], { source: "rules", showIf: isYes("s11.flare") }),
    longtext("s11.flareDetails", "Date and description of the flare-up", ["11.02"], { source: "rules", help: APPROXIMATE, showIf: isYes("s11.flare") }),
    text("s11.frequency", "How frequently do flare-ups occur?", ["11.01"], { showIf: mayApply }),
    text("s11.organs", "Which organs or areas are affected?", ["11.01"], { showIf: mayApply }),
    yesNo("s11.immunosuppressive", "Are you taking immunosuppressive medications?", ["11.03", "19.03"], { showIf: mayApply }),
    yesNo("s11.biologic", "Are you receiving biologic medications?", ["11.03", "19.03"], { showIf: mayApply }),
    yesNo("s11.corticosteroid", "Have you received corticosteroid treatment?", ["11.03"], { showIf: mayApply }),
    longtext("s11.medication", "Medication details", ["11.03"], {
      source: "rules",
      help: "Name, dose and dates, if known. “Unknown” is fine.",
      showIf: anyYes("s11.immunosuppressive", "s11.biologic", "s11.corticosteroid"),
    }),
    yesNo("s11.hospitalized", "Have you been hospitalized for the condition?", ["11.03"], {
      showIf: mayApply,
      notes: [{ when: isYes("s11.hospitalized"), text: "We’ll ask for the details once, under “Surgical & Hospitalization History”." }],
    }),
    yesNo("s11.labs", "Are recent autoimmune or inflammatory laboratory results available?", ["11.04"], {
      showIf: mayApply,
      notes: [recordsHelp(isNoOrUnsure("s11.labs"))],
    }),
    files("s11.labFiles", "Autoimmune or inflammatory laboratory results (optional)", ["11.04"], { showIf: isYes("s11.labs") }),
  ],
};
