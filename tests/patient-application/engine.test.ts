import { describe, expect, it } from "vitest";
import {
  applicableSteps, buildSubmission, compileForm, computeFlags, evaluate, planChange, progress, sanitizeAnswers,
  toggleOption, validate,
} from "@/lib/patient-application/engine";
import { DISCUSS, PREFER_NOT, type Answers, type Field } from "@/lib/patient-application/types";
import { ageOn } from "@/lib/patient-application/validators";
import { ctx, definition, flags, form } from "./fixture";

const ok: Answers = { name: "Test Person", email: "a@example.com" };
const paths = (answers: Answers, step?: number) => validate(form, answers, ctx, step).map((e) => e.path);
const field = (id: string): Field => form.fields.get(id)!.field;

describe("visibility and progress (G01, G07)", () => {
  it("hides a section and skips its step until it applies", () => {
    expect(applicableSteps(form, {}, ctx).map((s) => s.number)).toEqual([1, 3]);
    expect(applicableSteps(form, { cancer: "yes" }, ctx).map((s) => s.number)).toEqual([1, 2, 3]);
  });
  it("counts only applicable steps", () => {
    expect(progress(form, {}, 3, ctx)).toMatchObject({ position: 2, steps: [{ number: 1 }, { number: 3 }] });
    expect(progress(form, { cancer: "yes" }, 3, ctx)).toMatchObject({ position: 3 });
  });
  it("counts a step as done only when it has an answer and no errors", () => {
    expect(progress(form, {}, 3, ctx)).toMatchObject({ percent: 0, done: [] });
    expect(progress(form, { name: "A" }, 3, ctx).done).toEqual([]); // still needs a contact method
    expect(progress(form, { name: "A", email: "a@example.com" }, 3, ctx)).toMatchObject({ percent: 50, done: [1] });
  });
  it("treats an answer under a hidden question as absent for every other rule", () => {
    const ev = evaluate(form, { cancer: "no", extra: "left over", nested: "left over" }, ctx);
    expect(ev.fieldVisible("nested")).toBe(false);
    expect(ev.value("extra")).toBeUndefined();
  });
});

describe("required fields and validation (G02, G07, G08)", () => {
  it("lists every missing or invalid visible field, in form order", () => {
    expect(paths({ cancer: "yes", contact: "phone" })).toEqual(["name", "phone", "email", "extra", "type"]);
  });
  it("never requires a hidden field", () => {
    expect(paths({ ...ok, cancer: "no" })).toEqual([]);
  });
  it("does not block for optional fields", () => {
    expect(paths(ok)).toEqual([]);
  });
  it("can validate one step at a time", () => {
    expect(paths({ cancer: "yes" }, 1)).toEqual(["name", "email"]);
  });
  it("accepts either contact method", () => {
    expect(paths({ name: "T", phone: "(917) 555-0100" })).toEqual([]);
    expect(paths({ name: "T" })).toEqual(["email"]);
  });
  it.each([
    ["dob", "2026-12-24", "future"],
    ["dob", "1890-01-01", "year"],
    ["dob", "2025-02-30", "real date"],
    ["email", "not-an-email", "valid email"],
    ["phone", "555-0100", "10 digits"],
    ["cancer", "maybe", "listed"],
  ])("rejects %s = %s", (id, value, message) => {
    const error = validate(form, { ...ok, [id]: value }, ctx).find((e) => e.path === id);
    expect(error?.message).toContain(message);
  });
  it("validates each repeated row, including columns that depend on the same row", () => {
    const meds = [{ "row.name": "A", "row.knowsDose": "yes" }, { "row.knowsDose": "no" }];
    expect(paths({ ...ok, meds })).toEqual(["meds[0].row.dose", "meds[1].row.name"]);
  });
  it("calculates age at the birthday boundary", () => {
    expect(ageOn("2008-12-23", ctx.today)).toBe(18);
    expect(ageOn("2008-12-24", ctx.today)).toBe(17);
    expect(ageOn("2027-01-01", ctx.today)).toBeNull();
  });
});

describe("Other, None and Unsure (G04, G05, G06)", () => {
  it("requires a description of Other", () => {
    expect(paths({ ...ok, list: ["other"] })).toEqual(["list.other"]);
    expect(paths({ ...ok, list: ["other"], "list.other": "Something" })).toEqual([]);
  });
  it("offers an optional explanation for Unsure", () => {
    expect(evaluate(form, { cancer: "unsure" }, ctx).fieldVisible("cancer.unsure")).toBe(true);
    expect(paths({ ...ok, cancer: "unsure" })).toEqual([]);
  });
  it("makes None and Unsure exclusive in both directions and reports what would be replaced", () => {
    expect(toggleOption(field("list"), ["a", "b"], "none")).toMatchObject({ next: ["none"], replaced: [{ value: "a" }, { value: "b" }] });
    expect(toggleOption(field("list"), ["none"], "a")).toMatchObject({ next: ["a"], replaced: [{ value: "none" }] });
    expect(toggleOption(field("list"), ["none"], "unsure")).toMatchObject({ next: ["unsure"], replaced: [{ value: "none" }] });
    expect(toggleOption(field("list"), ["b"], "a")).toEqual({ next: ["a", "b"], replaced: [] });
    expect(toggleOption(field("list"), ["none"], "none")).toEqual({ next: [], replaced: [] });
  });
  it("rejects a forbidden combination sent straight to the server", () => {
    expect(paths({ ...ok, list: ["a", "none"] })).toEqual(["list"]);
  });
  it("never treats Unsure as No", () => {
    expect(computeFlags(form, flags, { cancer: "unsure" }, ctx).map((f) => f.id)).toEqual(["17.02", "G04:cancer"]);
    expect(computeFlags(form, flags, { cancer: "no" }, ctx)).toEqual([]);
  });
});

describe("changing answers (G03, ROUTE.2, ROUTE.3)", () => {
  const before: Answers = { ...ok, cancer: "yes", type: "Example", extra: "x", nested: "y" };
  it("reports every answer that would be cleared, and clears them only in the proposed result", () => {
    const plan = planChange(form, before, "cancer", "no", ctx);
    expect(plan.removed.map((r) => r.fieldId)).toEqual(["extra", "nested", "type"]);
    expect(plan.next).toEqual({ ...ok, cancer: "no" });
    expect(before.type).toBe("Example");
  });
  it("needs no confirmation when nothing is lost", () => {
    expect(planChange(form, { ...ok, cancer: "yes" }, "cancer", "no", ctx).removed).toEqual([]);
  });
  it("does not bring cleared answers back", () => {
    const cleared = planChange(form, before, "cancer", "no", ctx).next;
    expect(planChange(form, cleared, "cancer", "yes", ctx).next.type).toBeUndefined();
  });
  it("reports sections that open, including earlier ones", () => {
    expect(planChange(form, ok, "cancer", "yes", ctx).opened.map((s) => s.number)).toEqual(["02"]);
  });
});

describe("sensitive questions (G10)", () => {
  it("accepts both ways to decline and sends each to a clinician", () => {
    for (const value of [PREFER_NOT, DISCUSS]) expect(paths({ ...ok, private: value })).toEqual([]);
    expect(computeFlags(form, [], { private: DISCUSS }, ctx)[0]).toMatchObject({ type: "private-discussion", queue: "clinician" });
    expect(computeFlags(form, [], { private: PREFER_NOT }, ctx)[0]).toMatchObject({ type: "clarification", queue: "clinician" });
  });
  it("rejects them on other questions", () => {
    expect(paths({ ...ok, cancer: PREFER_NOT })).toEqual(["cancer"]);
  });
});

describe("final data", () => {
  it("leaves out hidden and empty answers, also inside rows", () => {
    const data = buildSubmission(
      form,
      { ...ok, phone: " ", cancer: "no", type: "Hidden", meds: [{ "row.name": "A", "row.knowsDose": "no", "row.dose": "Hidden" }] },
      ctx,
    );
    expect(data.answers).toEqual({ ...ok, cancer: "no", meds: [{ "row.name": "A", "row.knowsDose": "no" }] });
    expect(data.sections).toEqual(["01", "03"]);
    expect(JSON.stringify(data)).not.toContain("Hidden");
  });
  it("drops unknown questions and wrong kinds of value from outside input", () => {
    expect(
      sanitizeAnswers(form, { name: "T", evil: "x", list: ["a", "zzz"], cancer: 5, private: DISCUSS, meds: [{ "row.name": "A", x: 1 }, null] }),
    ).toEqual({ name: "T", list: ["a"], private: DISCUSS, meds: [{ "row.name": "A" }] });
    expect(sanitizeAnswers(form, null)).toEqual({});
  });
});

describe("configuration mistakes fail loudly", () => {
  const withField = (extra: Partial<Field>) => () => {
    const [first, ...rest] = definition.sections;
    const bad = { id: "bad", label: "Bad", type: "text" as const, rules: [], ...extra };
    return compileForm({ ...definition, sections: [{ ...first, fields: [...first.fields, bad] }, ...rest] });
  };
  it("rejects unknown fields, unknown options and duplicates", () => {
    expect(withField({ showIf: { eq: ["nope", "x"] } })).toThrow("unknown field nope");
    expect(withField({ showIf: { eq: ["cancer", "ys"] } })).toThrow("no option ys");
    expect(withField({ showIf: { derived: "nope" } })).toThrow("unknown derived value");
    expect(withField({ id: "name" })).toThrow("Duplicate field");
  });
  it("detects rules that depend on each other in a loop", () => {
    const looped = withField({ showIf: { answered: "bad" } })();
    expect(() => evaluate(looped, { bad: "x" }, ctx).fieldVisible("bad")).toThrow("loop");
  });
});
