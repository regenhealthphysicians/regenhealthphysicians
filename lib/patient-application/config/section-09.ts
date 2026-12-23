import type { Field, Section } from "../types";
import { OPENS } from "./routing";
import { anyYes, APPROXIMATE, choice, has, isYes, list, longtext, multi, other, text, yesNo } from "./shared";

const AREAS = [
  ...list("Neck", "Shoulder", "Elbow", "Wrist", "Hand or fingers", "Upper back", "Lower back", "Hip", "Knee", "Ankle", "Foot", "Multiple joints"),
  other("Other"),
];
const SIDES = [...list("Left", "Right", "Both", "Midline"), { value: "na", label: "N/A" }];
const PAIN = [...Array.from({ length: 11 }, (_, n) => ({ value: String(n), label: String(n) })), { value: "na", label: "N/A" }];

/** 09.04: the date and outcome of an earlier treatment. Surgery is described once, in section 22. */
const treatment = (id: string, label: string, name: string): Field[] => [
  yesNo(id, label, ["09.04"]),
  text(`${id}.date`, "Treatment date", ["09.04"], { source: "rules", group: name, half: true, help: APPROXIMATE, showIf: isYes(id) }),
  text(`${id}.outcome`, "Outcome", ["09.04"], { source: "rules", group: name, half: true, help: "For example, whether it helped.", showIf: isYes(id) }),
];

export const section09: Section = {
  number: "09",
  title: "Orthopedic, Joint & Musculoskeletal Conditions",
  step: 4,
  rules: ["09.00", "ROUTE.1"],
  showIf: OPENS["09"],
  fields: [
    multi("s09.areas", "Affected body areas", ["09.01", "G05"], AREAS),
    multi("s09.diagnoses", "Diagnosed conditions", ["09.01", "G05"], [
      ...list(
        "Osteoarthritis", "Rheumatoid arthritis", "Degenerative disc disease", "Herniated disc", "Spinal stenosis", "Tendinitis", "Bursitis",
        "Rotator cuff injury", "Meniscus injury", "Ligament injury", "Cartilage damage", "Muscle injury", "Sports-related injury", "Avascular necrosis",
      ),
      other("Other orthopedic conditions"),
    ]),
    ...AREAS.flatMap((area): Field[] => {
      const extra = { group: area.label, showIf: has("s09.areas", area.value) };
      return [
        choice(`s09.side.${area.value}`, "Which side of your body is affected?", ["09.01"], SIDES, extra),
        longtext(`s09.symptoms.${area.value}`, "Symptoms", ["09.01"], { source: "rules", ...extra }),
        longtext(`s09.limitations.${area.value}`, "Functional limitations", ["09.01"], { source: "rules", help: "For example, movements or tasks that are difficult.", ...extra }),
      ];
    }),
    yesNo("s09.injury", "Was the condition caused by an injury?", ["09.02"]),
    text("s09.injuryDate", "When did the injury occur?", ["09.02"], { help: APPROXIMATE, showIf: isYes("s09.injury") }),
    longtext("s09.injuryDetails", "Description of the injury", ["09.02"], { source: "rules", showIf: isYes("s09.injury") }),
    longtext("s09.painDescription", "How would you describe the pain?", ["09.03"], { help: "Write “N/A” if you have no pain." }),
    choice("s09.painLevel", "Average pain level (0-10)", ["09.03"], PAIN, { help: "0 means no pain." }),
    longtext("s09.worse", "Activities that worsen symptoms", ["09.03"]),
    yesNo("s09.swelling", "Swelling or inflammation?", ["09.03"]),
    yesNo("s09.stiffness", "Stiffness?", ["09.03"]),
    yesNo("s09.motion", "Reduced range of motion?", ["09.03"]),
    yesNo("s09.sleep", "Does the condition interfere with sleep?", ["09.03"]),
    ...treatment("s09.therapy", "Previous physical therapy?", "Physical therapy"),
    ...treatment("s09.steroid", "Previous corticosteroid injections?", "Corticosteroid injections"),
    ...treatment("s09.hyaluronic", "Previous hyaluronic acid injections?", "Hyaluronic acid injections"),
    yesNo("s09.surgery", "Previous orthopedic surgery?", ["09.04"], {
      notes: [{ when: isYes("s09.surgery"), text: "We’ll ask for the date and outcome once, under “Surgical & Hospitalization History”." }],
    }),
    yesNo("s09.imaging", "Have you had an MRI, CT scan or X-ray?", ["09.05"], {
      notes: [{ when: isYes("s09.imaging"), text: "You can upload reports and images under “Medical Record Uploads”, near the end. This is optional." }],
    }),
    multi("s09.imagingType", "Type of imaging", ["09.05"], list("MRI", "CT scan", "X-ray"), { source: "rules", showIf: isYes("s09.imaging") }),
    text("s09.imagingDate", "Date of most recent imaging", ["09.05"], { help: APPROXIMATE, showIf: anyYes("s09.imaging") }),
  ],
};
