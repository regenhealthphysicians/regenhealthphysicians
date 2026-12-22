import { DISCUSS, PREFER_NOT, type Field, type Section } from "../types";
import { OPENS } from "./routing";
import { all, any, anyYes, APPROXIMATE, has, isYes, longtext, not, text, yesNo } from "./shared";

/** 15.01: either way of keeping this private hides every follow-up and never blocks the application. */
export const keptPrivate = any(has("s15.concerns", DISCUSS, PREFER_NOT), isYes("s15.direct"));
const open = not(keptPrivate);

const ask = (id: string, label: string, rules: string[], extra: Partial<Field> = {}): Field =>
  yesNo(id, label, rules, { sensitive: true, showIf: open, ...extra });

export const section15: Section = {
  number: "15",
  title: "Sexual & Hormonal Wellness",
  step: 4,
  rules: ["15.00", "ROUTE.1"],
  showIf: OPENS["15"],
  intro: "Every question here is optional. You can choose to discuss any of it privately with a physician instead.",
  fields: [
    longtext("s15.concerns", "What concerns would you like to discuss?", ["15.01", "15.03"], { sensitive: true }),
    text("s15.onset", "When did these concerns begin?", ["15.03"], { sensitive: true, help: APPROXIMATE, showIf: open }),
    ask("s15.imbalance", "Diagnosed hormonal imbalance?", ["15.02"]),
    ask("s15.libido", "Changes in libido?", ["15.03"]),
    ask("s15.function", "Changes in sexual function?", ["15.03"]),
    ask("s15.menopause", "Symptoms associated with menopause or perimenopause?", ["15.03"]),
    // Asked once: section 12 has the same question.
    ask("s15.hormoneTherapy", "Current hormone replacement therapy?", ["15.02", "19.02"], { showIf: all(open, not(OPENS["12"])) }),
    ask("s15.testosterone", "Previous testosterone therapy?", ["15.02"]),
    ask("s15.treatment", "Previous treatment for sexual health concerns?", ["15.02"]),
    longtext("s15.details", "Diagnosis or treatment details (optional)", ["15.02"], {
      source: "rules",
      sensitive: true,
      help: "Include medication, dose and dates, if known. We won’t ask for this again.",
      showIf: all(open, anyYes("s15.imbalance", "s15.hormoneTherapy", "s15.testosterone", "s15.treatment")),
    }),
    ask("s15.labs", "Recent hormone laboratory results available?", ["15.02"], {
      notes: [{ when: isYes("s15.labs"), text: "You can upload them under “Medical Record Uploads”, near the end. This is optional." }],
    }),
    yesNo("s15.direct", "Would you prefer to discuss these concerns directly with a physician?", ["15.01"], { showIf: not(has("s15.concerns", DISCUSS, PREFER_NOT)) }),
  ],
};
