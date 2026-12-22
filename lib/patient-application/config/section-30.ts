import type { Section } from "../types";
import { SETTINGS } from "./settings";
import { longtext } from "./shared";

export const section30: Section = {
  number: "30",
  title: "Additional Questions & Comments",
  step: 9,
  rules: ["30.01", "T09"],
  intro: `Emergency notice: ${SETTINGS.emergencyNotice}`,
  fields: [
    longtext("s30.anything", "Anything else for the medical team to know?", ["30.01"]),
    longtext("s30.questions", "Questions for your Patient Advocate?", ["30.01"]),
    longtext("s30.regenerative", "Specific concerns regarding regenerative medicine?", ["30.01"]),
  ],
};
