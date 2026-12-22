import type { Section } from "../types";
import { anyYes, choice, isYes, list, text, yesNo } from "./shared";

/** 20.02: severe reactions to these need priority clarification. */
export const REACTIONS = ["s20.medication", "s20.localAnesthetic", "s20.anesthesia", "s20.injectable", "s20.vaccine"];

export const section20: Section = {
  number: "20",
  title: "Allergies & Adverse Reactions",
  step: 6,
  rules: ["20.01"],
  fields: [
    yesNo("s20.medication", "Medication allergies?", ["20.01"]),
    yesNo("s20.food", "Food allergies?", ["20.01", "20.03"]),
    text("s20.foods", "Specific foods or allergens", ["20.03"], { source: "rules", help: "Include eggs, if this applies.", showIf: isYes("s20.food") }),
    yesNo("s20.latex", "Latex allergy?", ["20.01"]),
    yesNo("s20.localAnesthetic", "Reactions to local anesthetics?", ["20.01"]),
    yesNo("s20.anesthesia", "Reactions to anesthesia?", ["20.01"]),
    yesNo("s20.injectable", "Reactions to injectable medications?", ["20.01"]),
    yesNo("s20.vaccine", "Reactions to vaccines?", ["20.01"]),
    yesNo("s20.anaphylaxis", "History of anaphylaxis?", ["20.01", "20.02"]),
    {
      id: "s20.allergies", label: "Your allergies and reactions", help: "Add one entry for each.", type: "rows", source: "rules", rowLabel: "Allergy",
      rules: ["20.01"], showIf: anyYes(...REACTIONS, "s20.food", "s20.latex", "s20.anaphylaxis"),
      row: [
        text("row.allergen", "Allergen", ["20.01"], { half: true }),
        text("row.reaction", "Type of reaction", ["20.01"], { half: true }),
        choice("row.severity", "Severity", ["20.01", "20.02"], [...list("Mild", "Moderate", "Severe"), { value: "unsure", label: "Unknown", kind: "unsure" }]),
        text("row.date", "Approximate date of reaction", ["20.01"], { help: "“Unknown” is fine." }),
      ],
    },
  ],
};
