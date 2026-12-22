import type { Answer, Condition, Field, Note, Option, Row } from "../types";

/** The PDF doesn't list choices for its Yes/No questions. The rules use Yes, No and Unsure, and never treat Unsure as No (G04). */
export const YES_NO_UNSURE: Option[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Unsure", kind: "unsure" },
];

type Extra = Partial<Omit<Field, "id" | "label" | "type" | "rules" | "options">>;

export const yesNo = (id: string, label: string, rules: string[], extra: Extra = {}): Field => ({
  id, label, type: "choice", rules, options: YES_NO_UNSURE, ...extra,
});
export const text = (id: string, label: string, rules: string[], extra: Extra = {}): Field => ({
  id, label, type: "text", rules, ...extra,
});
export const longtext = (id: string, label: string, rules: string[], extra: Extra = {}): Field => ({
  id, label, type: "longtext", rules, ...extra,
});
export const tel = (id: string, label: string, rules: string[], extra: Extra = {}): Field => ({
  id, label, type: "tel", rules, ...extra,
});

export const multi = (id: string, label: string, rules: string[], options: Option[], extra: Extra = {}): Field => ({
  id, label, type: "multi", rules, options, help: "Select all that apply.", ...extra,
});
export const choice = (id: string, label: string, rules: string[], options: Option[], extra: Extra = {}): Field => ({
  id, label, type: "choice", rules, options, ...extra,
});
/** An optional upload. Missing records never block an application (28.02). */
export const files = (id: string, label: string, rules: string[], extra: Extra = {}): Field => ({
  id, label, type: "files", rules, source: "rules", ...extra,
});
/** Options whose stored value is made from the label: "Atrial fibrillation" becomes "atrial-fibrillation". */
export const slug = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const list = (...labels: string[]): Option[] => labels.map((label) => ({ value: slug(label), label }));
export const other = (label: string): Option => ({ value: "other", label, kind: "other" });

/** For dates people often remember only roughly. A plain text box accepts "March 2019", "2019" or "Unknown". */
export const APPROXIMATE = "An approximate date or “Unknown” is fine.";

export const isYes = (id: string): Condition => ({ eq: [id, "yes"] });
export const has = (id: string, ...values: string[]): Condition => ({ includes: [id, ...values] });
export const isNoOrUnsure = (id: string): Condition => has(id, "no", "unsure");
export const not = (c: Condition): Condition => ({ not: c });
export const all = (...c: Condition[]): Condition => ({ all: c });
export const any = (...c: Condition[]): Condition => ({ any: c });

/** 11.04, 17.03 and 23.02: offer help when records are not available. */
export const recordsHelp = (when: Condition): Note => ({
  when,
  text: "That’s fine. If you would like help getting these records, tell us under “Medical Record Uploads” near the end.",
});

export const anyYes = (...ids: string[]): Condition => ({ any: ids.map(isYes) });
export const anyAnswered = (...ids: string[]): Condition => ({ any: ids.map((answered) => ({ answered })) });

/** The entries of a repeatable list, or none. */
export const entries = (value: Answer): Row[] => (Array.isArray(value) ? value.filter((v): v is Row => typeof v === "object") : []);
