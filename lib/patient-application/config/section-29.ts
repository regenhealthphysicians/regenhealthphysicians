import type { Section } from "../types";
import { isYes, longtext, yesNo } from "./shared";

export const section29: Section = {
  number: "29",
  title: "Treatment Planning & Logistics",
  step: 9,
  rules: [],
  fields: [
    yesNo("s29.exploring", "Currently exploring treatment with other providers?", []),
    yesNo("s29.scheduling", "Scheduling limitations?", ["29.01"]),
    longtext("s29.availability", "Your availability, time zone and any details", ["29.01"], { source: "rules", showIf: isYes("s29.scheduling") }),
    yesNo("s29.companion", "Will someone accompany you?", ["29.01"]),
    longtext("s29.companionNeeds", "Coordination needs for the person accompanying you (optional)", ["29.01"], { source: "rules", showIf: isYes("s29.companion") }),
    yesNo("s29.travel", "Would you require travel assistance?", ["29.02"]),
    yesNo("s29.payment", "Would you like payment option information?", ["29.02"]),
    yesNo("s29.financing", "Would you like financing information?", ["29.02"]),
    longtext("s29.concerns", "Additional concerns affecting ability to proceed?", ["30.01"]),
  ],
};
