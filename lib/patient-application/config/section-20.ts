import type { Derived, Section } from "../types";
import { isEmpty } from "../validators";
import { anyYes, choice, entries, isYes, list, text, yesNo } from "./shared";

/** 20.02: severe reactions to these need priority clarification. */
const REACTIONS = ["s20.medication", "s20.localAnesthetic", "s20.anesthesia", "s20.injectable", "s20.vaccine"];

const REPORTED = [...REACTIONS, "s20.food", "s20.latex"];

/**
 * 20.02 depends on the severity, so a missing one is never read as "not severe". An entry doesn't say which question it
 * answers, so the entries that give a severity are counted against the questions answered Yes.
 */
export const severityMissing: Derived = (get) => {
  const list = entries(get("s20.allergies")).filter((row) => Object.values(row).some((v) => !isEmpty(v)));
  const rated = list.filter((row) => !isEmpty(row["row.severity"])).length;
  const yes = REPORTED.filter((id) => get(id) === "yes").length;
  return rated < list.length || rated < Math.max(yes, get("s20.anaphylaxis") === "yes" ? 1 : 0);
};

export const section20: Section = {
  number: "20",
  title: "Allergies & Adverse Reactions",
  step: 6,
  rules: ["20.01"],
  reminder: {
    when: { derived: "severityMissing" },
    title: "Add how severe each reaction was?",
    message: "You told us about an allergy or reaction. Please add an entry for each one and choose its severity, or “Unknown”. You can also continue without it.",
    stay: "Add severity",
    leave: "Continue without it",
    focus: "s20.allergies",
  },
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
      rules: ["20.01"], showIf: anyYes(...REPORTED, "s20.anaphylaxis"),
      row: [
        text("row.allergen", "Allergen", ["20.01"], { half: true }),
        text("row.reaction", "Type of reaction", ["20.01"], { half: true }),
        choice("row.severity", "Severity", ["20.01", "20.02"], [...list("Mild", "Moderate", "Severe"), { value: "unsure", label: "Unknown", kind: "unsure" }]),
        text("row.date", "Approximate date of reaction", ["20.01"], { help: "“Unknown” is fine." }),
      ],
    },
  ],
};
