import type { Field, Section } from "../types";
import { OPENS } from "./routing";
import { APPROXIMATE, choice, files, isYes, list, text, yesNo } from "./shared";

/** 13.02 */
const treatment = (id: string, label: string, name: string, section: string): Field[] => [
  yesNo(id, label, ["13.02"]),
  text(`${id}.type`, "Type", ["13.02"], { source: "rules", group: name, showIf: isYes(id) }),
  text(`${id}.date`, "Date", ["13.02"], { source: "rules", group: name, half: true, help: APPROXIMATE, showIf: isYes(id) }),
  text(`${id}.outcome`, "Outcome", ["13.02"], {
    source: "rules", group: name, half: true, help: "For example, whether it helped.", showIf: isYes(id),
    notes: [{ when: isYes(id), text: `You don’t need to enter this again under “${section}”.` }],
  }),
];

export const section13: Section = {
  number: "13",
  title: "Hair Restoration",
  step: 4,
  rules: ["13.00", "13.01", "ROUTE.1"],
  showIf: OPENS["13"],
  fields: [
    text("s13.onset", "When did you first notice hair thinning or loss?", ["13.01"], { help: APPROXIMATE }),
    text("s13.areas", "Which areas are affected?", ["13.01"]),
    choice("s13.pace", "Gradual or sudden hair loss?", ["13.01"], [...list("Gradual", "Sudden"), { value: "unsure", label: "Unsure", kind: "unsure" }]),
    yesNo("s13.family", "Family history of hair loss?", ["13.01"]),
    yesNo("s13.alopecia", "Diagnosed with alopecia?", ["13.01"]),
    yesNo("s13.hormonal", "Recent hormonal changes?", ["13.01"]),
    yesNo("s13.illness", "Recent illness or significant stress?", ["13.01"]),
    ...treatment("s13.products", "Current hair restoration products or medications?", "Hair products or medications", "Medications & Supplements"),
    ...treatment("s13.prp", "Previous PRP for hair restoration?", "PRP for hair restoration", "Previous Regenerative Medicine Treatments"),
    ...treatment("s13.transplant", "Previous hair transplant?", "Hair transplant", "Surgical & Hospitalization History"),
    yesNo("s13.scalp", "Any scalp conditions?", ["13.01"]),
    yesNo("s13.photos", "Comfortable providing photographs through a secure portal for physician evaluation?", ["13.03"]),
    files("s13.photoFiles", "Photographs (optional)", ["13.03"], { showIf: isYes("s13.photos") }),
  ],
};
