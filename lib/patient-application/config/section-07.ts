import type { Section } from "../types";
import { anyAnswered, tel, text } from "./shared";

export const contactSupplied = anyAnswered("s07.name", "s07.relationship", "s07.primaryPhone", "s07.secondaryPhone");

/** 07 Emergency Contact. May be left blank; once started, it must be usable (07.01). */
export const section07: Section = {
  number: "07",
  title: "Emergency Contact",
  step: 3,
  rules: ["07.01"],
  fields: [
    text("s07.name", "Full name", ["07.01"], { half: true, required: contactSupplied, requiredMessage: "Enter the emergency contact’s full name." }),
    text("s07.relationship", "Relationship to patient", ["07.01"], { half: true, required: contactSupplied, requiredMessage: "Enter the emergency contact’s relationship to the patient." }),
    tel("s07.primaryPhone", "Primary telephone number", ["07.01"], { half: true }),
    tel("s07.secondaryPhone", "Secondary telephone number", ["07.01"], { half: true }),
  ],
  checks: [
    {
      id: "07.01-phone",
      rules: ["07.01"],
      when: contactSupplied,
      mustHold: anyAnswered("s07.primaryPhone", "s07.secondaryPhone"),
      message: "Enter at least one phone number for this contact.",
      fieldId: "s07.primaryPhone",
    },
  ],
};
