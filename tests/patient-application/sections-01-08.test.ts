import { afterEach, describe, expect, it } from "vitest";
import { FLAG_DEFINITIONS } from "@/lib/patient-application/config/flags";
import { PATIENT_FORM as form } from "@/lib/patient-application/config/form";
import { SETTINGS } from "@/lib/patient-application/config/settings";
import { buildSubmission, computeFlags, evaluate, planChange, sanitizeAnswers, validate } from "@/lib/patient-application/engine";
import { DISCUSS, PREFER_NOT, type Answers } from "@/lib/patient-application/types";
import { ctx } from "./fixture";

const adult: Answers = { "s01.firstName": "Test", "s01.lastName": "Patient", "s01.dob": "1980-05-01", "s01.email": "t@example.com" };
const minor: Answers = { ...adult, "s01.dob": "2011-05-01" };
const shown = (a: Answers, id: string) => evaluate(form, a, ctx).fieldVisible(id);
const label = (a: Answers, id: string) => evaluate(form, a, ctx).label(form.fields.get(id)!.field);
/** Without the final step, whose acknowledgments and signature are always needed. */
const errors = (a: Answers, step?: number) => validate(form, a, ctx, step).filter((e) => e.step < 10).map((e) => e.path);
const flags = (a: Answers) => computeFlags(form, FLAG_DEFINITIONS, a, ctx).map((f) => f.id);
const options = (id: string) => form.fields.get(id)!.field.options!.map((o) => o.label);

/** Wording copied from the Patient Application PDF, in its order. One approved change: Country comes before state and ZIP. */
const PDF: Record<string, string[]> = {
  "01": [
    "Legal first name", "Legal middle name", "Legal last name", "Preferred name", "Date of birth", "Sex assigned at birth",
    "Gender identity (optional)", "Height", "Weight", "Street address", "Apartment or unit number", "City", "Country",
    "State or province", "ZIP or postal code", "Time zone", "Primary telephone number", "Secondary telephone number", "Email address",
    "Preferred contact method", "Preferred time to be contacted", "Preferred language", "Occupation", "Marital status (optional)",
  ],
  "02": [
    "How did you hear about Regen Health Physicians?", "Who referred you, if applicable?",
    "Have you previously been a patient of Regen Health Physicians?", "Preferred clinic location", "Preferred consultation method",
    "Are you willing to travel for treatment if recommended?", "When are you hoping to begin treatment, if eligible?",
  ],
  "04": [
    "Primary medical diagnosis or health concern", "When did symptoms first begin?", "When were you officially diagnosed?",
    "Who diagnosed your condition?", "Current symptoms", "Have symptoms improved, worsened or remained unchanged?",
    "How frequently do you experience symptoms?", "How does the condition affect daily life?",
    "Are you currently receiving treatment for this condition?", "What treatments have you previously tried?",
    "How effective were those treatments?", "Have you been recommended for surgery?", "Primary goals for seeking care",
    "Activities you would like to return to", "What would you consider a meaningful improvement?", "Specific concerns for the medical team",
  ],
  "05": ["Are you under the care of other medical specialists?", "Are relevant medical records available?"],
  "06": [
    "Full legal name", "Relationship to patient", "Mailing address", "Primary telephone number", "Secondary telephone number",
    "Email address", "Legal authority to make medical decisions?", "Supporting guardianship or authorization documentation, if applicable",
  ],
  "07": ["Full name", "Relationship to patient", "Primary telephone number", "Secondary telephone number"],
  "08": [
    "Can you walk independently?", "Do you require assistance walking?", "Assistive devices",
    "Do you require assistance transferring to an examination table?", "Do you require a caregiver during appointments?",
    "Do you require an interpreter?", "Any additional accessibility needs?",
  ],
};

describe("wording and order match the Patient Application PDF", () => {
  it.each(Object.keys(PDF))("section %s", (number) => {
    const fields = form.sections.find((s) => s.number === number)!.fields;
    const own = fields.filter((f) => !f.source && !["s01.heightFt", "s01.heightIn", "s01.heightCm", "s01.weight"].includes(f.id));
    expect(own.map((f) => f.label)).toEqual(PDF[number]);
  });
  it("lists the PDF's options", () => {
    expect(options("s02.source")).toEqual([
      "Google", "Facebook", "Instagram", "TikTok", "YouTube", "Physician referral", "Previous patient", "Friend or family member",
      "Professional athlete or public figure", "Other",
    ]);
    expect(options("s02.method")).toEqual(["In person", "Telephone", "No preference"]);
    expect(options("s08.devices")).toEqual(["Cane", "Walker", "Crutches", "Wheelchair", "Mobility scooter", "Other"]);
    expect(options("s01.contactMethod")).toEqual(["Phone", "Email", "Text"]);
  });
  it("covers every provider question from section 05 in one repeatable entry", () => {
    const row = form.fields.get("s05.providers")!.field.row!;
    expect(row.flatMap((f) => [f.label, ...(f.labelWhen ?? []).map((l) => l.label)])).toEqual([
      "Type of provider", "Name", "Primary care physician name", "Treating specialist name", "Medical specialty",
      "Practice or facility name", "Telephone number", "Date of most recent medical evaluation",
    ]);
  });
});

describe("section 01", () => {
  it("01.01 requires only names, birth date and one contact method", () => {
    expect(errors({}, 1)).toEqual(["s01.firstName", "s01.lastName", "s01.dob", "s01.primaryPhone"]);
    expect(errors(adult)).toEqual([]);
    expect(errors({ ...adult, "s01.email": undefined, "s01.secondaryPhone": "212 555 0100" })).toEqual([]);
    expect(errors({ ...adult, "s01.email": "not-an-email" })).toEqual(["s01.email"]);
  });
  it("01.02 rejects future, impossible and implausible birth dates", () => {
    for (const dob of ["2026-12-24", "2001-02-30", "1890-01-01", "201-05-01"]) expect(errors({ ...adult, "s01.dob": dob }), dob).toEqual(["s01.dob"]);
  });
  it("01.03 opens section 06 on the day before the 18th birthday, not on it", () => {
    expect(shown({ "s01.dob": "2008-12-24" }, "s06.name")).toBe(true);
    expect(shown({ "s01.dob": "2008-12-23" }, "s06.name")).toBe(false);
    expect(errors(minor)).toEqual(["s06.name", "s06.relationship", "s06.authority"]);
    expect(flags(minor)).toContain("01.03");
  });
  it("01.04 checks the ZIP only in the United States", () => {
    const us = { ...adult, "s01.country": "US" };
    expect(label(us, "s01.postalCode")).toBe("ZIP code");
    expect(errors({ ...us, "s01.postalCode": "1000" })).toEqual(["s01.postalCode"]);
    for (const zip of ["10001", "10001-1234", undefined]) expect(errors({ ...us, "s01.postalCode": zip })).toEqual([]);
    const uk = { ...adult, "s01.country": "GB", "s01.postalCode": "SW1A 1AA" };
    expect([label(uk, "s01.state"), label(uk, "s01.postalCode")]).toEqual(["Province or region", "Postal code"]);
    expect(errors(uk)).toEqual([]);
    expect(label({}, "s01.state")).toBe("State or province");
  });
  it("01.05 requires the detail for the chosen contact method", () => {
    for (const m of ["phone", "text"]) expect(errors({ ...adult, "s01.contactMethod": m })).toEqual(["s01.primaryPhone"]);
    expect(errors({ ...adult, "s01.contactMethod": "text", "s01.primaryPhone": "12345" })).toEqual(["s01.primaryPhone"]);
    expect(errors({ ...adult, "s01.email": undefined, "s01.contactMethod": "email", "s01.primaryPhone": "2125550100" })).toEqual(["s01.email"]);
    expect(shown({ "s01.contactMethod": "text" }, "s01.smsConsent")).toBe(true);
    expect(shown({ "s01.contactMethod": "phone" }, "s01.smsConsent")).toBe(false);
  });
  it("01.06 needs units and a value above 0, and flags odd values without blocking", () => {
    expect(shown({}, "s01.weight")).toBe(false);
    expect(errors({ ...adult, "s01.weightUnit": "lb", "s01.weight": "0" })).toEqual(["s01.weight"]);
    expect(errors({ ...adult, "s01.heightUnit": "ft-in", "s01.heightIn": "7" })).toEqual(["s01.heightFt"]);
    expect(errors({ ...adult, "s01.heightUnit": "ft-in", "s01.heightFt": "5", "s01.heightIn": "12" })).toEqual(["s01.heightIn"]);
    const odd = { ...adult, "s01.heightUnit": "cm", "s01.heightCm": "17", "s01.weightUnit": "kg", "s01.weight": "900" };
    expect(errors(odd)).toEqual([]);
    expect(flags(odd)).toEqual(expect.arrayContaining(["01.06-height", "01.06-weight"]));
    const usual = { ...adult, "s01.heightUnit": "ft-in", "s01.heightFt": "5", "s01.heightIn": "7", "s01.weightUnit": "lb", "s01.weight": "150" };
    expect(flags(usual).filter((f) => f.startsWith("01.06"))).toEqual([]);
  });
  it("01.07 flags a language staff don't support", () => {
    expect(flags({ "s01.language": "Spanish" })).toContain("01.07");
    expect(flags({ "s01.language": " english " })).not.toContain("01.07");
    expect(flags({})).not.toContain("01.07");
  });
  it("offers the listed choices for sex, gender identity and marital status", () => {
    expect(options("s01.sexAtBirth")).toEqual(["Female", "Male", "Intersex", "Prefer not to answer"]);
    expect(options("s01.genderIdentity")).toEqual(["Woman", "Man", "Non-binary", "Self-describe", "Prefer not to answer"]);
    expect(options("s01.maritalStatus")).toEqual([
      "Single", "Married", "Domestic partnership", "Separated", "Divorced", "Widowed", "Prefer not to answer",
    ]);
  });
  it("G10 lets those questions be declined, keeps that answer when saved, and tells staff", () => {
    for (const id of ["s01.sexAtBirth", "s01.genderIdentity", "s01.maritalStatus"]) {
      expect(errors({ ...adult, [id]: PREFER_NOT })).toEqual([]);
      expect(sanitizeAnswers(form, { [id]: PREFER_NOT })).toEqual({ [id]: PREFER_NOT });
      expect(flags({ [id]: PREFER_NOT })).toContain(`G10:${id}`);
      expect(sanitizeAnswers(form, { [id]: "typed text" })).toEqual({});
      expect(errors({ ...adult, [id]: DISCUSS })).toEqual([id]);
    }
    expect(errors({ ...adult, "s01.occupation": DISCUSS })).toEqual(["s01.occupation"]);
  });
  it("opens an optional text box for Self-describe and clears it when the choice changes", () => {
    const a = { ...adult, "s01.genderIdentity": "self-describe" };
    expect(shown(a, "s01.genderDescription")).toBe(true);
    expect(errors(a)).toEqual([]);
    const plan = planChange(form, { ...a, "s01.genderDescription": "Test" }, "s01.genderIdentity", "woman", ctx);
    expect(plan.removed.map((r) => r.fieldId)).toEqual(["s01.genderDescription"]);
    expect(plan.next).not.toHaveProperty("s01.genderDescription");
  });
});

describe("section 02", () => {
  afterEach(() => void (SETTINGS.clinics[0].methods = ["in-person", "telephone", "no-preference"]));

  it("02.01 asks who referred the patient only for personal referrals", () => {
    for (const s of ["physician", "previous-patient", "friend-family", "athlete-public-figure"]) expect(shown({ "s02.source": [s] }, "s02.referrer")).toBe(true);
    for (const s of ["google", "other"]) expect(shown({ "s02.source": [s] }, "s02.referrer")).toBe(false);
    expect(errors({ ...adult, "s02.source": ["physician"] })).toEqual([]);
    expect(errors({ ...adult, "s02.source": ["other"] })).toEqual(["s02.source.other"]);
  });
  it("02.02 shows the prior visit only for returning patients", () => {
    expect(shown({ "s02.previousPatient": "yes" }, "s02.priorClinic")).toBe(true);
    for (const v of ["no", "unsure"]) expect(shown({ "s02.previousPatient": v }, "s02.priorVisitDate")).toBe(false);
    expect(flags({ "s02.previousPatient": "yes" })).toContain("02.02");
  });
  it("02.03 and 02.04 offer alternatives only when the clinic can't help", () => {
    const a = { "s02.clinic": "new-york", "s02.method": "telephone", "s02.travel": "no" };
    expect(shown(a, "s02.unavailable")).toBe(false);
    expect(flags(a)).not.toContain("02.04");
    SETTINGS.clinics[0].methods = ["in-person"];
    expect(shown(a, "s02.unavailable")).toBe(true);
    expect(flags(a)).toContain("02.04");
    expect(errors({ ...adult, ...a })).toEqual([]);
  });
});

describe("section 04", () => {
  it("04.01 asks for diagnosis details only after Yes", () => {
    expect(shown({ "s04.diagnosed": "yes" }, "s04.diagnosedBy")).toBe(true);
    for (const v of ["no", "unsure"]) {
      expect(shown({ "s04.diagnosed": v }, "s04.diagnosisDate")).toBe(false);
      expect(shown({ "s04.diagnosed": v }, "s04.concern") && shown({ "s04.diagnosed": v }, "s04.symptoms")).toBe(true);
    }
  });
  it("04.02 shows treatment details for current or prior treatment", () => {
    for (const id of ["s04.currentTreatment", "s04.priorTreatment"]) {
      for (const f of ["s04.treatmentDates", "s04.effectiveness", "s04.complications"]) expect(shown({ [id]: "yes" }, f)).toBe(true);
      expect(shown({ [id]: "no" }, "s04.effectiveness")).toBe(false);
    }
  });
  it("04.03 flags recommended surgery and keeps its details optional", () => {
    expect(shown({ "s04.surgery": "yes" }, "s04.surgeryTiming")).toBe(true);
    expect(errors({ ...adult, "s04.surgery": "yes" })).toEqual([]);
    expect(flags({ "s04.surgery": "yes" })).toContain("04.03");
  });
  it("removes dependent answers only through a confirmed change", () => {
    const plan = planChange(form, { "s04.surgery": "yes", "s04.surgeryProcedure": "Knee" }, "s04.surgery", "no", ctx);
    expect(plan.removed.map((r) => r.fieldId)).toEqual(["s04.surgeryProcedure"]);
    expect(plan.next).toEqual({ "s04.surgery": "no" });
  });
});

describe("sections 05–08", () => {
  it("05.01 opens the provider list for any clinician, and ignores empty entries", () => {
    for (const id of ["s05.hasPrimary", "s05.hasSpecialist", "s05.hasOther"]) {
      expect(shown({ [id]: "yes" }, "s05.providers")).toBe(true);
      for (const v of ["no", "unsure"]) expect(shown({ [id]: v }, "s05.providers")).toBe(false);
    }
    const a = { ...adult, "s05.hasPrimary": "yes", "s05.providers": [{}, { "row.name": "Dr. Test", "row.phone": "123" }] };
    expect(validate(form, a, ctx, 3).map((e) => [e.path, e.label])).toEqual([["s05.providers[1].row.phone", "Provider 2: Telephone number"]]);
    expect(buildSubmission(form, { ...a, "s05.providers": [{}, { "row.name": "Dr. Test" }] }, ctx).answers["s05.providers"]).toEqual([{ "row.name": "Dr. Test" }]);
    expect(planChange(form, { "s05.hasPrimary": "yes", "s05.providers": [{}] }, "s05.hasPrimary", "no", ctx).removed).toEqual([]);
  });
  it("05.02 creates a records task for No and Unsure", () => {
    for (const v of ["no", "unsure"]) expect(flags({ "s05.records": v })).toContain("05.02");
    expect(flags({ "s05.records": "yes" })).not.toContain("05.02");
  });
  it("06.01 opens for a representative of an adult", () => {
    expect(shown({ ...adult, "s01.representative": "yes" }, "s06.name")).toBe(true);
    for (const v of ["no", "unsure"]) expect(shown({ ...adult, "s01.representative": v }, "s06.name")).toBe(false);
  });
  it("06.02 and T05 send missing authority to staff", () => {
    for (const v of ["no", "unsure"]) expect(flags({ ...minor, "s06.authority": v })).toContain("06.02");
    expect(flags({ ...minor, "s06.authority": "yes" })).not.toContain("06.02");
  });
  it("07.01 allows no contact, but not half a contact", () => {
    expect(errors(adult)).toEqual([]);
    expect(flags(adult)).toContain("07.01");
    expect(errors({ ...adult, "s07.name": "A" })).toEqual(["s07.relationship", "s07.primaryPhone"]);
    expect(errors({ ...adult, "s07.name": "A", "s07.relationship": "Sister", "s07.secondaryPhone": "2125550100" })).toEqual([]);
  });
  it("08.01 asks about transfer and a caregiver for each trigger", () => {
    for (const a of [{ "s08.walks": "no" }, { "s08.walkingHelp": "yes" }, { "s08.devices": ["cane"] }]) {
      expect(shown(a, "s08.transfer") && shown(a, "s08.caregiver")).toBe(true);
      expect(flags(a)).toContain("08.01");
    }
    expect(shown({ "s08.walks": "yes", "s08.walkingHelp": "no" }, "s08.transfer")).toBe(false);
    expect(errors({ ...adult, "s08.devices": ["other"] })).toEqual(["s08.devices.other"]);
  });
  it("08.02 asks for details of an interpreter or other needs", () => {
    expect(shown({ "s08.interpreter": "yes" }, "s08.interpreterLanguage")).toBe(true);
    expect(shown({ "s08.needs": "yes" }, "s08.needsDetails")).toBe(true);
    for (const id of ["s08.interpreter", "s08.needs"]) expect(flags({ [id]: "yes" })).toContain("08.02");
  });
  it("keeps provider entries through save and reopen", () => {
    const a = { "s05.hasPrimary": "yes", "s05.providers": [{ "row.name": "Dr. Test", "row.role": "primary" }] };
    expect(sanitizeAnswers(form, JSON.parse(JSON.stringify(a)))).toEqual(a);
  });
});
