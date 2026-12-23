import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PatientApplication from "@/components/patient-application/PatientApplication";
import { PATIENT_FORM as form } from "@/lib/patient-application/config/form";
import { buildSubmission, evaluate, planChange } from "@/lib/patient-application/engine";
import { isRefresh, sendProblem, UPLOAD_UNDER_WAY } from "@/lib/patient-application/page";
import { DISCUSS, PREFER_NOT, type Answers } from "@/lib/patient-application/types";
import { ctx } from "./fixture";
import { adult, change, errors, field, flags, notes, open, shown } from "./helpers";

const labels = (a: Answers, group: string) => [...form.fields.values()].filter(({ field: f }) => f.group === group && shown(a, f.id)).map(({ field: f }) => f.label);
const removed = (a: Answers, id: string, v: Answers[string]) => change(a, id, v).removed.map((r) => r.fieldId);
const sent = (a: Answers) => buildSubmission(form, a, ctx).answers;

describe("09.01: side, symptoms and functional limitations for each area", () => {
  const a: Answers = { ...adult, "s03.reasons": ["joint-orthopedic"], "s09.areas": ["neck", "knee"] };
  it.each(field("s09.areas").options!.map((o) => [o.value, o.label]))("%s", (value, label) => {
    const one = { ...a, "s09.areas": [value] };
    expect(labels(one, label).slice(0, 3)).toEqual(["Which side of your body is affected?", "Symptoms", "Functional limitations"]);
    expect(shown({ ...a, "s09.areas": [value === "neck" ? "knee" : "neck"] }, `s09.symptoms.${value}`)).toBe(false);
  });
  it("keeps the answers of each area apart, optional, and asks before removing them", () => {
    const full = { ...a, "s09.symptoms.knee": "Pain", "s09.limitations.neck": "Turning" };
    expect(errors(a)).toEqual([]);
    expect(sent(full)).toMatchObject({ "s09.symptoms.knee": "Pain", "s09.limitations.neck": "Turning" });
    expect(removed(full, "s09.areas", ["neck"])).toEqual(["s09.symptoms.knee"]);
  });
});

describe("20.02: a reaction without a severity", () => {
  const rated = (severity: string) => ({ "row.allergen": "Example", "row.severity": severity });
  const reminded = (a: Answers) => evaluate(form, a, ctx).test(form.sections.find((s) => s.number === "20")!.reminder!.when);
  const both = (a: Answers, expected: boolean) => expect([reminded(a), flags(a).includes("20.02-severity")]).toEqual([expected, expected]);

  it.each(["medication", "food", "latex", "localAnesthetic", "anesthesia", "injectable", "vaccine", "anaphylaxis"])("%s: reminds the patient, tells staff and never blocks", (id) => {
    const a: Answers = { ...adult, [`s20.${id}`]: "yes" };
    both(a, true);
    both({ ...a, "s20.allergies": [{}] }, true);
    both({ ...a, "s20.allergies": [{ "row.allergen": "Example" }] }, true);
    expect(errors(a)).toEqual([]);
    both({ ...a, "s20.allergies": [rated("mild")] }, false);
  });
  it("counts reactions, because one rated entry says nothing about the others", () => {
    const two: Answers = { ...adult, "s20.anesthesia": "yes", "s20.vaccine": "yes" };
    both({ ...two, "s20.allergies": [rated("mild")] }, true);
    both({ ...two, "s20.allergies": [rated("mild"), rated("severe")] }, false);
    both({ ...two, "s20.allergies": [rated("mild"), rated("mild"), { "row.allergen": "Third" }] }, true);
  });
  it("accepts Unknown, which staff already follow up, and ignores No and hidden entries", () => {
    const a: Answers = { ...adult, "s20.vaccine": "yes", "s20.allergies": [rated("unsure")] };
    both(a, false);
    expect(flags(a)).toContain("G04:s20.allergies[0].row.severity");
    both({ ...adult, "s20.vaccine": "no", "s20.allergies": [{ "row.allergen": "Old" }] }, false);
    both(adult, false);
  });
  it("still gives a severe reaction priority", () => expect(flags({ "s20.vaccine": "yes", "s20.allergies": [rated("severe")] })).toContain("20.02"));
});

describe("G10: skipped safety questions", () => {
  const SAFETY: Record<string, string[]> = {
    "17": ["s17.ever"], "18": ["s18.diabetes"], "19": ["s19.taking", "s19.classes"],
    "20": ["medication", "food", "latex", "localAnesthetic", "anesthesia", "injectable", "vaccine", "anaphylaxis"].map((q) => `s20.${q}`),
    "21": ["active", "fever", "antibiotics", "recurring", "hepatitis", "hiv", "wounds", "hospitalized", "transplant", "immuneMedication"].map((q) => `s21.${q}`),
    "22": ["any", "pacemaker", "joint", "spinal", "anesthesia", "upcoming"].map((q) => `s22.${q}`),
    "24": ["pregnant", "breastfeeding", "fertility"].map((q) => `s24.${q}`),
  };
  const all = Object.values(SAFETY).flat();
  const answered: Answers = { ...adult, "s16.liver": ["jaundice"], ...Object.fromEntries(all.map((id) => [id, id === "s19.classes" ? ["vitamins"] : "no"])) };
  const blanks = (a: Answers) => flags(a).filter((f) => f.endsWith("-blank"));

  it("creates one follow-up for each topic and never blocks", () => {
    expect(blanks(adult).sort()).toEqual(["16-blank", "17-blank", "18-blank", "19-blank", "20-blank", "21-blank", "22-blank", "24-blank"]);
    expect(errors(adult)).toEqual([]);
    expect(blanks(answered)).toEqual([]);
  });
  it.each(Object.entries(SAFETY).flatMap(([s, ids]) => ids.map((id) => [id, s])))("%s", (id, section) => {
    expect(blanks({ ...answered, [id]: undefined })).toEqual([`${section}-blank`]);
    expect(errors({ ...answered, [id]: undefined })).toEqual([]);
  });
  it("does not count a declined, unsure or already answered question as blank", () => {
    for (const v of [DISCUSS, PREFER_NOT, "unsure"]) expect(blanks({ ...answered, "s24.pregnant": v, "s21.hiv": v })).toEqual([]);
    expect(blanks({ ...answered, "s18.diabetes": undefined, "s16.endocrine": ["diabetes"] })).toEqual([]);
  });
});

describe("16.03: a diagnosis is given once", () => {
  const lupus: Answers = { ...adult, "s03.reasons": ["autoimmune"], "s11.diagnosed": "yes", "s11.diagnosis": "Lupus", "s11.flare": "no" };
  it.each([["s16.immune", "autoimmune-disorders"], ["s16.gastrointestinal", "inflammatory-bowel-disease"]])("choosing it in %s keeps section 11 and doesn't ask to remove anything", (id, value) => {
    const plan = change(lupus, id, [value]);
    expect(plan.removed).toEqual([]);
    expect(plan.next).toMatchObject({ "s11.diagnosis": "Lupus", "s11.flare": "no" });
    expect(shown(plan.next, "s11.diagnosed")).toBe(false);
    expect(sent(plan.next)).not.toHaveProperty("s11.diagnosed");
    // Another change in between, then taking the choice back: the earlier answer is still there.
    const later = planChange(form, plan.next, "s17.ever", "no", ctx).next;
    const back = change(later, id, undefined);
    expect(back.removed).toEqual([]);
    expect(sent(back.next)).toMatchObject({ "s11.diagnosed": "yes", "s11.diagnosis": "Lupus" });
  });
  it("does the same for rheumatoid arthritis in section 09 and diabetes in section 16", () => {
    expect(removed({ ...lupus, "s03.reasons": ["autoimmune", "joint-orthopedic"] }, "s09.diagnoses", ["rheumatoid-arthritis"])).toEqual([]);
    expect(removed({ ...adult, "s18.diabetes": "yes", "s18.type": "Type 2" }, "s16.endocrine", ["diabetes"])).toEqual([]);
  });
  it("still asks when the earlier answer disagrees or its section closes", () => {
    for (const v of ["no", "unsure"]) expect(removed({ ...adult, "s03.reasons": ["autoimmune"], "s11.diagnosed": v }, "s16.immune", ["autoimmune-disorders"])).toEqual(["s11.diagnosed"]);
    expect(removed(lupus, "s03.reasons", ["hair-restoration"])).toEqual(["s11.diagnosed", "s11.diagnosis", "s11.flare"]);
  });
  it("asks for the name and date of inflammatory bowel disease in section 11 only, and loses no other detail", () => {
    const a: Answers = { ...adult, "s16.gastrointestinal": ["inflammatory-bowel-disease"] };
    expect(labels(a, "Inflammatory bowel disease")).toEqual(["Current status", "Current treatment", "Relevant complications"]);
    expect([open(a, "11"), shown(a, "s11.diagnosis"), shown(a, "s11.date")]).toEqual([true, true, true]);
    expect(notes(a, "s16.gastrointestinal")).toEqual(["Please name this diagnosis and give its date once, under “Autoimmune & Chronic Inflammatory Conditions”."]);
  });
});

it("14.02 links cosmetic surgery to section 22 in both places, without asking for it again", () => {
  const a: Answers = { ...adult, "s03.reasons": ["skin-aesthetics"], "s14.surgery": "yes" };
  expect(notes(a, "s14.surgery")).toEqual(["You don’t need to enter this again under “Surgical & Hospitalization History”."]);
  expect(field("s22.any").notes!.filter((n) => evaluate(form, a, ctx).test(n.when)).map((n) => n.link)).toEqual(["14"]);
  expect(shown(a, "s22.entries")).toBe(false);
  expect(notes({ ...a, "s14.surgery": "no" }, "s22.any")).toEqual([]);
  expect(notes({ ...adult, "s03.reasons": ["hair-restoration"], "s13.transplant": "yes" }, "s22.any")).toHaveLength(1);
});

describe("the page", () => {
  it("drops the upload message as soon as no file is on its way", () => {
    expect(sendProblem({ working: false, waiting: true }, true)).toBe(UPLOAD_UNDER_WAY);
    expect(sendProblem({ working: false, waiting: true }, false)).toBeUndefined();
    expect(sendProblem({ working: false, error: "Not sent" }, false)).toBe("Not sent");
    expect(sendProblem({ working: false }, true)).toBeUndefined();
  });
  it("starts with one closed line for a saved application, and opens it only after a refresh", () => {
    const html = renderToStaticMarkup(createElement(PatientApplication));
    expect(html).toMatch(/<details class="pa-resume pa-resume-offer"><summary>Saved an application earlier\?<\/summary>/);
    expect(html).toContain('id="pa-resume-code"');
    expect([isRefresh([{ type: "reload" }]), isRefresh([{ type: "navigate" }]), isRefresh([{ type: "back_forward" }]), isRefresh([])]).toEqual([true, false, false, false]);
  });
  it("keeps the review's + sign out of the line that wraps", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "../../app/(application)/application.css"), "utf8");
    expect(/\.pa-review-toggle::before \{[^}]*\}/.exec(css)![0]).toContain("position: absolute");
    expect(/\.pa-review-toggle \{[^}]*\}/.exec(css)![0]).toMatch(/position: relative.*padding: 12px 0 12px 26px/);
  });
});
