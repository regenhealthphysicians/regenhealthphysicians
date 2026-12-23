import type { Field, Section } from "../types";
import { OPENS } from "./routing";
import { anyYes, APPROXIMATE, isYes, list, longtext, multi, other, text, yesNo } from "./shared";

/** 14.02 */
const procedure = (id: string, label: string, name: string, extra: Partial<Field> = {}): Field[] => [
  yesNo(id, label, ["14.02"], extra),
  text(`${id}.procedure`, "Procedure", ["14.02"], { source: "rules", group: name, half: true, showIf: isYes(id) }),
  text(`${id}.date`, "Date", ["14.02"], { source: "rules", group: name, half: true, help: APPROXIMATE, showIf: isYes(id) }),
];

export const section14: Section = {
  number: "14",
  title: "Skin Health & Aesthetics",
  step: 4,
  rules: ["14.00", "14.01", "ROUTE.1"],
  showIf: OPENS["14"],
  fields: [
    multi("s14.concerns", "Concerns to address", ["14.01", "G05"], [
      ...list(
        "Fine lines and wrinkles", "Loss of skin elasticity", "Uneven skin tone", "Skin texture", "Acne scarring", "Surgical scarring",
        "Sun damage", "Hyperpigmentation", "General skin aging",
      ),
      other("Other concerns"),
    ]),
    yesNo("s14.diagnosed", "Diagnosed skin conditions?", ["14.01"]),
    text("s14.diagnoses", "Skin diagnoses", ["14.01"], { source: "rules", showIf: isYes("s14.diagnosed") }),
    yesNo("s14.scarring", "History of abnormal scarring or keloids?", ["14.01"]),
    ...procedure("s14.injections", "Previous cosmetic injections?", "Cosmetic injections"),
    ...procedure("s14.laser", "Previous laser treatments?", "Laser treatments"),
    ...procedure("s14.surgery", "Previous cosmetic surgery?", "Cosmetic surgery", {
      notes: [{ when: isYes("s14.surgery"), text: "You don’t need to enter this again under “Surgical & Hospitalization History”." }],
    }),
    yesNo("s14.skincare", "Current prescription skincare products?", ["14.01"], {
      notes: [{ when: isYes("s14.skincare"), text: "Please add these to your list under “Medications & Supplements”." }],
    }),
    yesNo("s14.complications", "Complications from previous aesthetic procedures?", ["14.02"], { showIf: anyYes("s14.injections", "s14.laser", "s14.surgery") }),
    longtext("s14.complicationDetails", "Complication details", ["14.02"], {
      source: "rules",
      showIf: isYes("s14.complications"),
      notes: [{ when: isYes("s14.complications"), text: "If this was an allergic reaction, please also add it under “Allergies & Adverse Reactions”." }],
    }),
  ],
};
