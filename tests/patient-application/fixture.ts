import { compileForm } from "@/lib/patient-application/engine";
import type { FlagDefinition, FormDefinition } from "@/lib/patient-application/types";

const YES_NO_UNSURE = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Unsure", kind: "unsure" as const },
];

/** A small form that exercises every engine feature, so these tests don't depend on the clinic's wording. */
export const definition: FormDefinition = {
  version: "test",
  steps: [
    { number: 1, title: "One" },
    { number: 2, title: "Two" },
    { number: 3, title: "Three" },
  ],
  derived: { always: () => true },
  sections: [
    {
      number: "01", title: "Contact", step: 1, rules: ["01.01"],
      fields: [
        { id: "name", label: "Name", type: "text", rules: ["01.01"], required: true },
        { id: "email", label: "Email", type: "email", rules: ["01.01"] },
        { id: "phone", label: "Phone", type: "tel", rules: ["01.05"], required: { eq: ["contact", "phone"] } },
        {
          id: "contact", label: "Contact by", type: "choice", rules: ["01.05"],
          options: [{ value: "phone", label: "Phone" }, { value: "email", label: "Email" }],
        },
        { id: "dob", label: "Date of birth", type: "date", rules: ["01.02"], constraints: { notFuture: true, maxYearsAgo: 120 } },
      ],
      checks: [
        {
          id: "contact-method", rules: ["01.01"], fieldId: "email",
          mustHold: { any: [{ answered: "email" }, { answered: "phone" }] },
          message: "Enter an email address or a phone number.",
        },
      ],
    },
    {
      number: "02", title: "Extra", step: 2, rules: ["09.00"], showIf: { eq: ["cancer", "yes"] },
      fields: [
        { id: "extra", label: "Extra", type: "text", rules: ["09.01"], required: true },
        { id: "nested", label: "Nested", type: "text", rules: [], showIf: { answered: "extra" }, required: true },
      ],
    },
    {
      number: "03", title: "History", step: 3, rules: [],
      fields: [
        { id: "cancer", label: "Cancer", type: "choice", rules: ["17.01"], options: YES_NO_UNSURE },
        { id: "type", label: "Type of cancer", type: "text", rules: ["17.01"], showIf: { eq: ["cancer", "yes"] }, required: true },
        {
          id: "list", label: "Conditions", type: "multi", rules: [],
          options: [
            { value: "a", label: "A" },
            { value: "b", label: "B" },
            { value: "other", label: "Other", kind: "other" },
            { value: "none", label: "None", kind: "none" },
            { value: "unsure", label: "Unsure", kind: "unsure" },
          ],
        },
        { id: "private", label: "Private", type: "choice", rules: [], sensitive: true, options: YES_NO_UNSURE },
        {
          id: "meds", label: "Medications", type: "rows", rules: ["19.01"],
          row: [
            { id: "row.name", label: "Name", type: "text", rules: [], required: true },
            { id: "row.knowsDose", label: "Dose known?", type: "choice", rules: [], options: YES_NO_UNSURE },
            { id: "row.dose", label: "Dose", type: "text", rules: [], showIf: { eq: ["row.knowsDose", "yes"] }, required: true },
          ],
        },
      ],
    },
  ],
};

export const form = compileForm(definition);
export const ctx = { today: "2026-12-23" };
export const flags: FlagDefinition[] = [
  { id: "17.02", rules: ["17.02"], type: "review", queue: "clinician", when: { includes: ["cancer", "yes", "unsure"] }, message: "Review" },
];
