import type { Section } from "../types";
import { APPROXIMATE, choice, files, isNoOrUnsure, isYes, list, longtext, other, recordsHelp, text, yesNo } from "./shared";

export const section23: Section = {
  number: "23",
  title: "Previous Regenerative Medicine Treatments",
  step: 7,
  rules: ["23.01"],
  fields: [
    yesNo("s23.any", "Have you previously received regenerative medicine treatments?", ["23.01"]),
    {
      id: "s23.treatments", label: "Your previous treatments", help: "Add one entry for each.", type: "rows", source: "rules", rowLabel: "Treatment",
      rules: ["23.01"], showIf: isYes("s23.any"),
      row: [
        choice("row.type", "Treatment type", ["23.01", "G05"], [
          ...list("Stem cell therapy", "MUSE cell therapy", "Exosome therapy", "PRP therapy", "Bone marrow aspirate concentrate", "Peptide therapy"),
          other("Other biologic therapies"),
        ], { display: "select" }),
        text("row.date", "Treatment date", ["23.01"], { half: true, help: APPROXIMATE }),
        text("row.clinic", "Clinic or provider", ["23.01"], { half: true }),
        text("row.country", "Country where treatment occurred", ["23.01"], { half: true }),
        text("row.condition", "Condition being addressed", ["23.01"], { half: true }),
        text("row.method", "Administration method, if known", ["23.01"], { half: true }),
        text("row.number", "Number of treatments received", ["23.01"], { half: true }),
        longtext("row.changes", "Changes in symptoms?", ["23.01"]),
        text("row.duration", "Duration of symptom changes", ["23.01"]),
        yesNo("row.adverse", "Adverse reactions or complications?", ["23.01", "23.02"]),
        longtext("row.adverseDetails", "Details of the reactions or complications", ["23.01"], { source: "rules", showIf: isYes("row.adverse") }),
        yesNo("row.records", "Previous treatment records available?", ["23.02"], { notes: [recordsHelp(isNoOrUnsure("row.records"))] }),
      ],
    },
    files("s23.recordFiles", "Previous treatment records (optional)", ["23.02"], { showIf: { derived: "treatmentRecords" } }),
  ],
};
