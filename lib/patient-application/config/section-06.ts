import type { Section } from "../types";
import { files, isYes, longtext, tel, text, yesNo } from "./shared";

/** 06 Parent, Guardian or Representative. */
export const section06: Section = {
  number: "06",
  title: "Parent, Guardian or Representative",
  step: 3,
  rules: ["01.03", "06.01"],
  showIf: { any: [{ derived: "isMinor" }, isYes("s01.representative")] },
  fields: [
    text("s06.name", "Full legal name", ["01.03", "06.01"], { required: true, requiredMessage: "Enter the full legal name of the parent, guardian or representative." }),
    text("s06.relationship", "Relationship to patient", ["06.01"], { required: true, requiredMessage: "Enter the relationship to the patient." }),
    longtext("s06.address", "Mailing address", ["06.01"]),
    tel("s06.primaryPhone", "Primary telephone number", ["06.01"], { half: true }),
    tel("s06.secondaryPhone", "Secondary telephone number", ["06.01"], { half: true }),
    { id: "s06.email", label: "Email address", type: "email", rules: ["06.01"] },
    yesNo("s06.authority", "Legal authority to make medical decisions?", ["01.03", "06.01", "06.02"], {
      required: true,
      requiredMessage: "Choose Yes, No or Unsure.",
      notes: [{
        when: { includes: ["s06.authority", "no", "unsure"] },
        text: "Pending staff verification. A signature can’t be accepted until our staff confirm this authority.",
      }],
    }),
    files("s06.documents", "Supporting guardianship or authorization documentation, if applicable", ["06.01", "32.02"], { source: undefined }),
  ],
};
