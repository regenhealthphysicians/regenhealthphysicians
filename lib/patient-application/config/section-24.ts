import type { Section } from "../types";
import { OPENS } from "./routing";
import { any, has, not, yesNo } from "./shared";

const PRIVATE = { sensitive: true };

/** 24.01: offered to everyone and optional. Whether it applies is never guessed from sex or gender. */
export const section24: Section = {
  number: "24",
  title: "Reproductive Health",
  step: 8,
  rules: ["24.01"],
  intro: "These questions are offered to everyone and are optional. Skip any that don’t apply, or choose to discuss them privately.",
  fields: [
    yesNo("s24.pregnant", "Pregnant or possibly pregnant?", ["24.02"], PRIVATE),
    yesNo("s24.breastfeeding", "Currently breastfeeding?", ["24.02"], PRIVATE),
    yesNo("s24.planning", "Planning to become pregnant?", ["24.01"], PRIVATE),
    yesNo("s24.menopause", "Experienced menopause?", ["24.01"], PRIVATE),
    yesNo("s24.fertility", "Receiving fertility treatments?", ["24.02"], PRIVATE),
    // Asked once: sections 12, 15 and 19 ask the same.
    yesNo("s24.hormoneTherapy", "Receiving hormone replacement therapy?", ["24.01", "19.02"], {
      ...PRIVATE,
      showIf: not(any(OPENS["12"], OPENS["15"], has("s19.classes", "hormone-replacement-therapy"))),
    }),
  ],
};
