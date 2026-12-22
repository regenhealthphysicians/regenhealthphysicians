import type { Section } from "../types";
import { OPENS } from "./routing";
import { any, APPROXIMATE, choice, files, isYes, list, multi, not, text, yesNo } from "./shared";

/** Reported in section 16, so section 10 doesn't ask again. */
const reportedLater = isYes("s16.neurological");
const diagnosed = any(isYes("s10.diagnosed"), reportedLater);

export const section10: Section = {
  number: "10",
  title: "Neurological Conditions",
  step: 4,
  rules: ["10.00", "ROUTE.1"],
  showIf: OPENS["10"],
  intro: "These concerns require individual physician review.",
  fields: [
    yesNo("s10.diagnosed", "Do you have a neurological diagnosis?", ["10.01"], { source: "default", showIf: not(reportedLater) }),
    text("s10.diagnosis", "Neurological diagnosis", ["10.01"], { half: true, showIf: diagnosed }),
    text("s10.date", "Date of diagnosis", ["10.01"], { half: true, help: APPROXIMATE, showIf: diagnosed }),
    yesNo("s10.neurologist", "Currently seeing a neurologist?", ["10.01"]),
    choice("s10.course", "Is the condition stable or progressive?", ["10.01", "10.03"], [
      ...list("Stable", "Progressive"),
      { value: "unsure", label: "Unsure", kind: "unsure" },
    ]),
    yesNo("s10.spinal", "Do you have a spinal injury or lesion?", ["10.02"], { source: "default" }),
    text("s10.spinalLocation", "Location of spinal injury or lesion, if applicable", ["10.02"], { help: "Include the level, if known.", showIf: isYes("s10.spinal") }),
    files("s10.spinalRecord", "Supporting record for the spinal injury or lesion (optional)", ["10.02"], { showIf: isYes("s10.spinal") }),
    multi("s10.symptoms", "Current symptoms", ["10.01", "10.03"], list(
      "Changes in vision", "Involuntary eye movements", "Muscle weakness", "Muscle atrophy", "Difficulty walking", "Decreased grip strength",
      "Loss of consciousness", "Seizures", "Difficulty speaking", "Difficulty swallowing", "Tremors", "Numbness or tingling",
      "Involuntary muscle movements", "Spasticity", "Abnormal reflexes", "Balance or coordination problems", "Memory impairment",
      "Cognitive difficulties", "Headaches", "Dizziness", "Sleep disturbances", "Bladder or bowel dysfunction",
    )),
  ],
};
