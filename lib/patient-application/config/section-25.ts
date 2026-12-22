import type { Section } from "../types";
import { anyYes, isYes, longtext, text, yesNo } from "./shared";

const nicotine = anyYes("s25.smoking", "s25.smoked");
const PRIVATE = { sensitive: true };

export const section25: Section = {
  number: "25",
  title: "Lifestyle & Social History",
  step: 8,
  rules: [],
  fields: [
    yesNo("s25.smoking", "Current smoking or nicotine use?", ["25.01"], PRIVATE),
    yesNo("s25.smoked", "Previous smoking?", ["25.01"], PRIVATE),
    text("s25.products", "Tobacco or nicotine products used", ["25.01"], { half: true, showIf: nicotine }),
    text("s25.nicotineFrequency", "Frequency of use", ["25.01"], { half: true, help: "If you use these now, describe your typical use.", showIf: nicotine }),
    yesNo("s25.alcohol", "Alcohol consumption?", ["25.02"], PRIVATE),
    text("s25.alcoholFrequency", "Frequency of alcohol use", ["25.02"], { ...PRIVATE, showIf: isYes("s25.alcohol") }),
    yesNo("s25.substances", "Recreational substance use?", ["25.02"], PRIVATE),
    text("s25.substanceDetails", "Type and frequency of substance use", ["25.02"], { source: "rules", ...PRIVATE, showIf: isYes("s25.substances") }),
    text("s25.exercise", "Exercise frequency", ["25.03"], { half: true }),
    text("s25.sleep", "Sleep quality", ["25.03"], { half: true }),
    yesNo("s25.diet", "Specific diet?", ["25.03"]),
    text("s25.dietDetails", "Diet details (optional)", ["25.03"], { source: "rules", showIf: isYes("s25.diet") }),
    yesNo("s25.stress", "Significant occupational or personal stress?", ["25.03"]),
    longtext("s25.stressDetails", "Details about stress (optional)", ["25.03"], { source: "rules", showIf: isYes("s25.stress") }),
  ],
};
