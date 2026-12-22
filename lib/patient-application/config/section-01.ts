import { PREFER_NOT, type Option, type Section } from "../types";
import { COUNTRIES, TIME_ZONES } from "./places";
import { SETTINGS } from "./settings";
import { all, tel, text, yesNo } from "./shared";

const inUS = { eq: ["s01.country", "US"] as [string, string] };
const outsideUS = { all: [{ answered: "s01.country" }, { not: inUS }] };

/** The PDF gives no choices for these three questions. The clinic still has to approve the lists (docs/OPEN_QUESTIONS.md, item 8). */
const PREFER_NOT_OPTION: Option = { value: PREFER_NOT, label: "Prefer not to answer" };

/** 01 Patient Information. Country comes before state and ZIP, unlike the PDF, because it changes their labels. */
export const section01: Section = {
  number: "01",
  title: "Patient Information",
  step: 1,
  rules: ["01.01"],
  fields: [
    text("s01.firstName", "Legal first name", ["01.01"], { required: true, requiredMessage: "Enter the patient’s legal first name.", half: true, autoComplete: "given-name" }),
    text("s01.middleName", "Legal middle name", ["01.01"], { half: true, autoComplete: "additional-name" }),
    text("s01.lastName", "Legal last name", ["01.01"], { required: true, requiredMessage: "Enter the patient’s legal last name.", half: true, autoComplete: "family-name" }),
    text("s01.preferredName", "Preferred name", ["01.01"], { half: true, autoComplete: "nickname" }),
    {
      id: "s01.dob",
      label: "Date of birth",
      type: "date",
      rules: ["01.01", "01.02", "01.03"],
      required: true,
      requiredMessage: "Enter the patient’s date of birth.",
      constraints: { notFuture: true, maxYearsAgo: 120 },
    },
    {
      id: "s01.sexAtBirth", label: "Sex assigned at birth", type: "choice", rules: ["01.01", "G10"], display: "select", half: true,
      options: [
        { value: "female", label: "Female" },
        { value: "male", label: "Male" },
        { value: "intersex", label: "Intersex" },
        PREFER_NOT_OPTION,
      ],
    },
    {
      id: "s01.genderIdentity", label: "Gender identity (optional)", type: "choice", rules: ["G10"], display: "select", half: true,
      options: [
        { value: "woman", label: "Woman" },
        { value: "man", label: "Man" },
        { value: "non-binary", label: "Non-binary" },
        { value: "self-describe", label: "Self-describe" },
        PREFER_NOT_OPTION,
      ],
    },
    text("s01.genderDescription", "Describe your gender identity (optional)", ["G10"], {
      source: "default",
      showIf: { eq: ["s01.genderIdentity", "self-describe"] },
    }),
    {
      id: "s01.heightUnit",
      label: "Height",
      help: "Choose the units first.",
      type: "choice",
      rules: ["01.01", "01.06"],
      options: [
        { value: "ft-in", label: "Feet and inches" },
        { value: "cm", label: "Centimeters" },
      ],
    },
    {
      id: "s01.heightFt", label: "Height: feet", type: "number", rules: ["01.06"], half: true,
      showIf: { eq: ["s01.heightUnit", "ft-in"] },
      required: { answered: "s01.heightIn" },
      requiredMessage: "Enter the number of feet.",
      constraints: { moreThan: 0 },
    },
    {
      id: "s01.heightIn", label: "Height: inches", type: "number", rules: ["01.06"], half: true,
      showIf: { eq: ["s01.heightUnit", "ft-in"] },
      constraints: { min: 0, max: 11.99 },
    },
    {
      id: "s01.heightCm", label: "Height in centimeters", type: "number", rules: ["01.06"],
      showIf: { eq: ["s01.heightUnit", "cm"] },
      constraints: { moreThan: 0 },
    },
    {
      id: "s01.weightUnit",
      label: "Weight",
      help: "Choose the units first.",
      type: "choice",
      rules: ["01.01", "01.06"],
      options: [
        { value: "lb", label: "Pounds" },
        { value: "kg", label: "Kilograms" },
      ],
    },
    {
      id: "s01.weight", label: "Weight", type: "number", rules: ["01.06"],
      labelWhen: [
        { when: { eq: ["s01.weightUnit", "lb"] }, label: "Weight in pounds" },
        { when: { eq: ["s01.weightUnit", "kg"] }, label: "Weight in kilograms" },
      ],
      showIf: { answered: "s01.weightUnit" },
      constraints: { moreThan: 0 },
    },
    text("s01.street", "Street address", ["01.01"], { autoComplete: "address-line1" }),
    text("s01.apartment", "Apartment or unit number", ["01.01"], { half: true, autoComplete: "address-line2" }),
    text("s01.city", "City", ["01.01"], { half: true, autoComplete: "address-level2" }),
    { id: "s01.country", label: "Country", type: "choice", rules: ["01.01", "01.04"], options: COUNTRIES, display: "select", half: true, autoComplete: "country" },
    text("s01.state", "State or province", ["01.04"], {
      half: true,
      autoComplete: "address-level1",
      labelWhen: [{ when: inUS, label: "State" }, { when: outsideUS, label: "Province or region" }],
    }),
    text("s01.postalCode", "ZIP or postal code", ["01.04"], {
      half: true,
      autoComplete: "postal-code",
      labelWhen: [{ when: inUS, label: "ZIP code" }, { when: outsideUS, label: "Postal code" }],
      notes: [{ when: outsideUS, text: "Leave this blank if your address has no postal code." }],
    }),
    { id: "s01.timeZone", label: "Time zone", type: "choice", rules: ["01.01"], options: TIME_ZONES, display: "select" },
    tel("s01.primaryPhone", "Primary telephone number", ["01.01", "01.05"], {
      help: "Outside the United States, include the country code.",
      required: { includes: ["s01.contactMethod", "phone", "text"] },
      requiredMessage: "Enter a phone number, because you chose to be contacted by phone or text.",
      autoComplete: "tel",
    }),
    tel("s01.secondaryPhone", "Secondary telephone number", ["01.01"]),
    {
      id: "s01.email", label: "Email address", type: "email", rules: ["01.01", "01.05"],
      required: { eq: ["s01.contactMethod", "email"] },
      requiredMessage: "Enter an email address, because you chose to be contacted by email.",
      autoComplete: "email",
    },
    {
      id: "s01.contactMethod", label: "Preferred contact method", type: "choice", rules: ["01.05"],
      options: [
        { value: "phone", label: "Phone" },
        { value: "email", label: "Email" },
        { value: "text", label: "Text" },
      ],
    },
    {
      id: "s01.smsConsent", label: SETTINGS.smsConsent, type: "checkbox", rules: ["01.05"],
      notes: [{ when: all(), text: "", page: { href: "/policies", label: "SMS terms" } }],
      source: "rules",
      showIf: { eq: ["s01.contactMethod", "text"] },
    },
    text("s01.contactTime", "Preferred time to be contacted", ["01.01"], { half: true }),
    text("s01.language", "Preferred language", ["01.07"], { half: true }),
    text("s01.occupation", "Occupation", ["01.01"], { half: true }),
    {
      id: "s01.maritalStatus", label: "Marital status (optional)", type: "choice", rules: ["G10"], display: "select", half: true,
      options: [
        { value: "single", label: "Single" },
        { value: "married", label: "Married" },
        { value: "domestic-partnership", label: "Domestic partnership" },
        { value: "separated", label: "Separated" },
        { value: "divorced", label: "Divorced" },
        { value: "widowed", label: "Widowed" },
        PREFER_NOT_OPTION,
      ],
    },
    // Rule 06.01 needs to know this, and section 06 itself is hidden until it applies.
    yesNo("s01.representative", "Are you completing this application as the patient’s parent, guardian or authorized representative?", ["06.01"], { source: "default" }),
  ],
  checks: [
    {
      id: "01.01-contact",
      rules: ["01.01"],
      when: { not: { answered: "s01.contactMethod" } },
      mustHold: { any: [{ answered: "s01.primaryPhone" }, { answered: "s01.secondaryPhone" }, { answered: "s01.email" }] },
      message: "Enter a phone number or an email address, so we can reach you.",
      fieldId: "s01.primaryPhone",
    },
    {
      id: "01.04-zip",
      rules: ["01.04"],
      when: { all: [inUS, { answered: "s01.postalCode" }] },
      mustHold: { derived: "validZip" },
      message: "Enter a 5-digit ZIP code, for example 10001.",
      fieldId: "s01.postalCode",
    },
  ],
};
