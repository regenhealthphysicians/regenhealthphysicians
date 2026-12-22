import { describe, expect, it } from "vitest";
import { FLAG_DEFINITIONS } from "@/lib/patient-application/config/flags";
import { PATIENT_FORM as form } from "@/lib/patient-application/config/form";
import { applicableSteps, computeFlags, evaluate, planChange } from "@/lib/patient-application/engine";
import type { Answers } from "@/lib/patient-application/types";
import { ctx } from "./fixture";

const modules = (answers: Answers) => {
  const ev = evaluate(form, answers, ctx);
  return form.sections.filter((s) => s.step === 4 && ev.sectionVisible(s.number)).map((s) => s.number);
};
const reasons = (...values: string[]) => modules({ "s03.reasons": values });

describe("application structure", () => {
  it("has sections 01–32 once each, in order, in non-decreasing steps", () => {
    expect(form.sections.map((s) => s.number)).toEqual(Array.from({ length: 32 }, (_, i) => String(i + 1).padStart(2, "0")));
    const steps = form.sections.map((s) => s.step);
    expect([...steps].sort((a, b) => a - b)).toEqual(steps);
  });
});

describe("routing (09.00–15.00, ROUTE.1–3)", () => {
  it.each([
    ["joint-orthopedic", "09"], ["chronic-pain", "09"], ["sports-injuries", "09"], ["injury-recovery", "09"],
    ["post-surgical-recovery", "09"], ["neurological", "10"], ["autoimmune", "11"], ["chronic-inflammatory", "11"],
    ["longevity", "12"], ["physical-performance", "12"], ["chronic-fatigue", "12"], ["hair-restoration", "13"],
    ["skin-aesthetics", "14"], ["hormonal-health", "15"], ["sexual-wellness", "15"],
  ])("%s opens only section %s", (reason, section) => {
    expect(reasons(reason)).toEqual([section]);
  });
  it("opens section 12 when a longevity program is requested", () => {
    expect(modules({ "s03.interests": ["longevity-programs"] })).toEqual(["12"]);
  });
  it("shows each matching module once, in section order", () => {
    expect(reasons("hair-restoration", "chronic-pain", "joint-orthopedic", "longevity")).toEqual(["09", "12", "13"]);
  });
  it("skips step 4 when nothing matches", () => {
    for (const list of [[], ["unsure"], ["other-chronic"]]) {
      expect(reasons(...list)).toEqual([]);
      expect(applicableSteps(form, { "s03.reasons": list }, ctx).map((s) => s.number)).not.toContain(4);
    }
  });
  it("closes a module when its reason is removed", () => {
    expect(modules(planChange(form, { "s03.reasons": ["neurological"] }, "s03.reasons", undefined, ctx).next)).toEqual([]);
  });
});

describe("acceptance tests that routing already covers", () => {
  it("T01: hair restoration only", () => {
    expect(reasons("hair-restoration")).toEqual(["13"]);
    const ev = evaluate(form, { "s03.reasons": ["hair-restoration"] }, ctx);
    expect(["16", "17", "18", "19", "20", "21", "22", "23", "25", "26", "27"].every(ev.sectionVisible)).toBe(true);
  });
  it("T02: joint pain and neurological concerns", () => {
    expect(reasons("joint-orthopedic", "neurological")).toEqual(["09", "10"]);
  });
});

describe("03.02", () => {
  it("asks an advocate to clarify an unsure or other reason", () => {
    const ids = (r: string) => computeFlags(form, FLAG_DEFINITIONS, { "s03.reasons": [r] }, ctx).map((f) => f.id);
    expect(ids("unsure")).toContain("03.02");
    expect(ids("other-chronic")).toContain("03.02");
    expect(ids("hair-restoration")).not.toContain("03.02");
  });
});
