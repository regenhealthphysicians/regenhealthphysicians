import type { Condition, Field, Option, Section } from "../types";
import { choseNeurological } from "./routing";
import { all, APPROXIMATE, has, isYes, list, longtext, multi, not, other, text, yesNo } from "./shared";

const DETAILS = ["16.01", "16.02"];

/** The four details the PDF asks for "for each selected condition". */
const details = (prefix: string, extra: Partial<Field> = {}): Field[] => [
  text(`${prefix}.date`, "Date of diagnosis", DETAILS, { half: true, help: APPROXIMATE, ...extra }),
  text(`${prefix}.status`, "Current status", DETAILS, { half: true, help: "For example, active or resolved.", ...extra }),
  text(`${prefix}.treatment`, "Current treatment", DETAILS, extra),
  longtext(`${prefix}.complications`, "Relevant complications", DETAILS, extra),
];

/**
 * 16.03: diagnoses that another section describes. Their details are asked there only. The note tells the patient where.
 */
const ELSEWHERE: Record<string, { unless?: Condition; /** The date is asked in the other section. */ dated?: true; text: string; link?: string }> = {
  "autoimmune-disorders": { text: "Please give the details of your autoimmune disorder once, under “Autoimmune & Chronic Inflammatory Conditions”.", link: "11" },
  "inflammatory-bowel-disease": { dated: true, text: "Please name this diagnosis and give its date once, under “Autoimmune & Chronic Inflammatory Conditions”.", link: "11" },
  diabetes: { text: "We’ll ask about your diabetes once, under “Diabetes & Metabolic Health” below." },
  "hormonal-imbalances": { unless: isYes("s15.imbalance"), text: "You already told us about a hormonal imbalance under “Sexual & Hormonal Wellness”. You can change it there.", link: "15" },
};
const DESCRIBED_ELSEWHERE = ["autoimmune-disorders", "diabetes"];

function group(id: string, label: string, options: Option[], extra: Partial<Field> = {}): Field[] {
  const field = `s16.${id}`;
  return [
    multi(field, label, ["16.01", "16.02", "16.04"], options, {
      notes: options.flatMap((o) => {
        const note = ELSEWHERE[o.value];
        if (!note) return [];
        const chosen = has(field, o.value);
        return [{ when: note.unless ? all(chosen, note.unless) : chosen, text: note.text, link: note.link }];
      }),
      ...extra,
    }),
    ...options
      .filter((o) => !DESCRIBED_ELSEWHERE.includes(o.value))
      .flatMap((o) => {
        const chosen = has(field, o.value);
        const { unless, dated } = ELSEWHERE[o.value] ?? {};
        return details(`${field}.${o.value === "other" ? "other-diagnoses" : o.value}`, { group: o.label, showIf: unless ? all(chosen, not(unless)) : chosen })
          .filter((f) => !(dated && f.id.endsWith(".date")));
      }),
  ];
}

export const section16: Section = {
  number: "16",
  title: "General Medical & Chronic Health History",
  step: 5,
  rules: ["16.01", "16.02"],
  intro: "Choose any conditions you have or have had. We only ask for details of the ones you choose.",
  fields: [
    ...group("cardiovascular", "Cardiovascular", list("Heart disease", "Heart attack", "Arrhythmia", "Heart failure", "High blood pressure", "Low blood pressure")),
    ...group("circulatory", "Circulatory", list("Blood clots", "DVT", "Pulmonary embolism", "Peripheral artery disease", "Varicose veins")),
    ...group("pulmonary", "Pulmonary", list("Asthma", "COPD", "Emphysema", "Bronchitis", "Tuberculosis", "Sleep apnea")),
    ...group("gastrointestinal", "Gastrointestinal", list("Acid reflux", "Ulcers", "Inflammatory bowel disease", "Chronic diarrhea", "Gallbladder disease")),
    ...group("liver", "Liver", list("Hepatitis", "Fatty liver disease", "Cirrhosis", "Jaundice")),
    ...group("kidney", "Kidney", list("Chronic kidney disease", "Kidney failure", "Dialysis", "Stones")),
    ...group("endocrine", "Endocrine", list("Diabetes", "Thyroid disease", "Adrenal disorders", "Hormonal imbalances")),
    ...group("hematological", "Hematological", list("Anemia", "Bleeding disorders", "Clotting disorders", "Low platelet count")),
    ...group("immune", "Immune", list("Immune deficiency", "Autoimmune disorders", "Recurrent infections")),
    ...group("mental", "Mental health", [...list("Depression", "Anxiety", "PTSD"), other("Other diagnoses")], { sensitive: true }),
    // Rule 10.00 opens section 10 when a neurological concern is disclosed, and the PDF has no question here that could.
    yesNo("s16.neurological", "Have you been diagnosed with a neurological condition?", ["10.00"], {
      source: "default",
      showIf: not(choseNeurological),
      notes: [{ when: isYes("s16.neurological"), text: "Please answer the questions under “Neurological Conditions”.", link: "10" }],
    }),
    yesNo("s16.hasOther", "Other significant medical conditions", ["16.01"]),
    {
      id: "s16.others", label: "Your other conditions", help: "Add one entry for each condition.", type: "rows", source: "rules", rowLabel: "Condition",
      rules: ["16.01"], showIf: isYes("s16.hasOther"),
      row: [text("row.name", "Condition", ["16.01"]), ...details("row")],
    },
  ],
};
