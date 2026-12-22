import type { Section } from "../types";
import { OPENS } from "./routing";
import { anyYes, APPROXIMATE, files, isYes, list, longtext, multi, text, yesNo } from "./shared";

const tested = anyYes("s12.hormoneTesting", "s12.labs");

export const section12: Section = {
  number: "12",
  title: "Longevity, Wellness & Physical Performance",
  step: 4,
  rules: ["12.00", "12.01", "ROUTE.1"],
  showIf: OPENS["12"],
  fields: [
    multi("s12.goals", "Primary wellness goals", ["12.01"], list(
      "Improve energy", "Improve sleep quality", "Support healthy aging", "Support cognitive function", "Improve physical performance",
      "Improve recovery time", "Improve mobility", "Support metabolic health", "Maintain muscle mass", "Hormonal concerns",
      "Improve overall quality of life",
    )),
    text("s12.energy", "Current energy levels", ["12.01"], { half: true }),
    text("s12.sleepDuration", "Typical nightly sleep duration", ["12.01"], { half: true }),
    yesNo("s12.rested", "Do you wake feeling rested?", ["12.01"]),
    text("s12.exercise", "How frequently do you exercise?", ["12.01"]),
    text("s12.activity", "Types of physical activity", ["12.01"]),
    yesNo("s12.competitive", "Do you participate in competitive athletics?", ["12.02"]),
    text("s12.sport", "Sport or activity (optional)", ["12.02"], { source: "rules", showIf: isYes("s12.competitive") }),
    longtext("s12.priorities", "Performance and recovery priorities (optional)", ["12.02"], { source: "rules", showIf: isYes("s12.competitive") }),
    yesNo("s12.recovery", "Prolonged recovery after exercise?", ["12.01"]),
    yesNo("s12.hormoneTesting", "Previous hormone testing?", ["12.03"]),
    yesNo("s12.program", "Previous longevity or wellness program?", ["12.04"]),
    longtext("s12.programDetails", "Program details", ["12.04"], { source: "rules", showIf: isYes("s12.program") }),
    yesNo("s12.hormoneTherapy", "Currently receiving hormone replacement therapy?", ["12.04", "19.02"]),
    longtext("s12.hormoneDetails", "Hormone therapy details", ["12.04"], {
      source: "rules",
      help: "Medication, dose and start date, if known. We won’t ask for this again.",
      showIf: isYes("s12.hormoneTherapy"),
    }),
    yesNo("s12.labs", "Recent laboratory results available?", ["12.03"]),
    text("s12.labDate", "Date of the tests or results", ["12.03"], { source: "rules", help: APPROXIMATE, showIf: tested }),
    files("s12.labFiles", "Hormone or laboratory results (optional)", ["12.03"], { showIf: tested }),
  ],
};
