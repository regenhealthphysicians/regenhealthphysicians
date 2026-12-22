import { FLAG_DEFINITIONS } from "@/lib/patient-application/config/flags";
import { PATIENT_FORM as form } from "@/lib/patient-application/config/form";
import { computeFlags, evaluate, planChange, validate } from "@/lib/patient-application/engine";
import type { Answer, Answers } from "@/lib/patient-application/types";
import { ctx } from "./fixture";

export const adult: Answers = { "s01.firstName": "Test", "s01.lastName": "Patient", "s01.dob": "1980-05-01", "s01.email": "t@example.com" };
export const field = (id: string) => form.fields.get(id)!.field;
export const shown = (a: Answers, id: string) => evaluate(form, a, ctx).fieldVisible(id);
export const open = (a: Answers, section: string) => evaluate(form, a, ctx).sectionVisible(section);
/** Every error outside the final step, whose acknowledgments and signature are always needed. */
export const errors = (a: Answers) => validate(form, a, ctx).filter((e) => e.step < 10).map((e) => e.path);
export const flags = (a: Answers) => computeFlags(form, FLAG_DEFINITIONS, a, ctx).map((f) => f.id);
export const options = (id: string) => field(id).options!.map((o) => o.label);
export const change = (a: Answers, id: string, v: Answer) => planChange(form, a, id, v, ctx);
export const notes = (a: Answers, id: string) => field(id).notes!.filter((n) => evaluate(form, a, ctx).test(n.when)).map((n) => n.text);
/** Questions worded by the Patient Application PDF: not follow-ups from the rules, and not details inside an entry. */
export const pdfLabels = (section: string) => form.sections.find((s) => s.number === section)!.fields.filter((f) => !f.source && !f.group).map((f) => f.label);
