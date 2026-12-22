import type { Section } from "../types";
import { isYes, longtext, text, yesNo } from "./shared";

export const needsMobilityHelp = {
  any: [{ eq: ["s08.walks", "no"] as [string, string] }, isYes("s08.walkingHelp"), { answered: "s08.devices" }],
};

/** 08 Mobility & Accessibility. The device list is always shown, because choosing a device also triggers rule 08.01. */
export const section08: Section = {
  number: "08",
  title: "Mobility & Accessibility",
  step: 3,
  rules: [],
  fields: [
    yesNo("s08.walks", "Can you walk independently?", ["08.01"]),
    yesNo("s08.walkingHelp", "Do you require assistance walking?", ["08.01"]),
    {
      id: "s08.devices",
      label: "Assistive devices",
      type: "multi",
      rules: ["08.01", "G05"],
      options: [
        { value: "cane", label: "Cane" },
        { value: "walker", label: "Walker" },
        { value: "crutches", label: "Crutches" },
        { value: "wheelchair", label: "Wheelchair" },
        { value: "scooter", label: "Mobility scooter" },
        { value: "other", label: "Other", kind: "other" },
      ],
    },
    yesNo("s08.transfer", "Do you require assistance transferring to an examination table?", ["08.01"], { showIf: needsMobilityHelp }),
    yesNo("s08.caregiver", "Do you require a caregiver during appointments?", ["08.01"], { showIf: needsMobilityHelp }),
    yesNo("s08.interpreter", "Do you require an interpreter?", ["08.02"]),
    text("s08.interpreterLanguage", "Preferred language for the interpreter", ["08.02"], { source: "rules", showIf: isYes("s08.interpreter") }),
    yesNo("s08.needs", "Any additional accessibility needs?", ["08.02"]),
    longtext("s08.needsDetails", "Accessibility needs details", ["08.02"], { source: "rules", showIf: isYes("s08.needs") }),
  ],
};
