/**
 * The patient application rule engine. Pure functions only: no React, no storage, no clock. The browser and the server
 * both use it, so visibility, required fields, validation, progress, review flags and the final data always agree.
 */
import type {
  Answer,
  Answers,
  Check,
  Condition,
  EngineContext,
  Field,
  FieldError,
  Flag,
  FlagDefinition,
  FormDefinition,
  Option,
  Row,
  Section,
  Step,
} from "./types";
import { SETTINGS } from "./config/settings";
import { DISCUSS, FILE_COLUMNS, PREFER_NOT } from "./types";
import { checkFormat, isDeclined, isEmpty, isEmptyRow, mayDecline } from "./validators";

/* ------------------------------------------------------------------ compile */

export type CompiledForm = {
  version: string;
  steps: Step[];
  sections: Section[];
  derived: FormDefinition["derived"];
  fields: Map<string, { field: Field; section: Section }>;
};

const OTHER_SUFFIX = ".other";
const UNSURE_SUFFIX = ".unsure";

/** G04 and G05: an "Unsure" option adds an optional explanation; an "Other" option adds a required description. */
function withFollowUps(fields: Field[]): Field[] {
  return fields.flatMap((field) => {
    const base = field.row ? { ...field, row: withFollowUps(field.row) } : field;
    const out: Field[] = [base];
    const other = field.options?.find((o) => o.kind === "other");
    const unsure = field.options?.find((o) => o.kind === "unsure");
    if (other) {
      out.push({
        id: field.id + OTHER_SUFFIX,
        label: "Please describe “Other”",
        type: "text",
        rules: ["G05"],
        source: "rules",
        group: field.group,
        showIf: { includes: [field.id, other.value] },
        required: true,
        requiredMessage: "Describe “Other”.",
      });
    }
    if (unsure) {
      out.push({
        id: field.id + UNSURE_SUFFIX,
        label: "Tell us more about what you’re unsure of (optional)",
        type: "longtext",
        rules: ["G04"],
        source: "rules",
        group: field.group,
        showIf: { includes: [field.id, unsure.value] },
      });
    }
    return out;
  });
}

function conditionRefs(c: Condition): { fields: string[]; derived: string[] } {
  if ("eq" in c) return { fields: [c.eq[0]], derived: [] };
  if ("includes" in c) return { fields: [c.includes[0]], derived: [] };
  if ("answered" in c) return { fields: [c.answered], derived: [] };
  if ("derived" in c) return { fields: [], derived: [c.derived] };
  const parts = "not" in c ? [c.not] : "all" in c ? c.all : c.any;
  const refs = parts.map(conditionRefs);
  return { fields: refs.flatMap((r) => r.fields), derived: refs.flatMap((r) => r.derived) };
}

function conditionValues(c: Condition): [string, string][] {
  if ("eq" in c) return typeof c.eq[1] === "string" ? [[c.eq[0], c.eq[1]]] : [];
  if ("includes" in c) return c.includes.slice(1).map((v) => [c.includes[0], v]);
  if ("answered" in c || "derived" in c) return [];
  return ("not" in c ? [c.not] : "all" in c ? c.all : c.any).flatMap(conditionValues);
}

/** Expands follow-up fields and rejects configuration mistakes, so a typo in a rule fails loudly rather than hiding a question. */
export function compileForm(def: FormDefinition): CompiledForm {
  const sections = def.sections.map((s) => ({ ...s, fields: withFollowUps(s.fields) }));
  const fields: CompiledForm["fields"] = new Map();
  for (const section of sections) {
    if (!def.steps.some((s) => s.number === section.step)) throw new Error(`Section ${section.number}: unknown step`);
    for (const field of section.fields) {
      if (fields.has(field.id)) throw new Error(`Duplicate field ${field.id}`);
      fields.set(field.id, { field, section });
    }
  }

  const verify = (where: string, c: Condition | boolean | undefined, row?: Field[]) => {
    if (!c || c === true) return;
    const lookup = (id: string) => (id.startsWith("row.") ? row?.find((f) => f.id === id) : fields.get(id)?.field);
    const refs = conditionRefs(c);
    for (const id of refs.fields) if (!lookup(id)) throw new Error(`${where}: unknown field ${id}`);
    for (const id of refs.derived) if (!def.derived[id]) throw new Error(`${where}: unknown derived value ${id}`);
    for (const [id, value] of conditionValues(c)) {
      const f = lookup(id)!;
      const declinable = isDeclined(value) && mayDecline(f, value);
      if (f.options && !declinable && !f.options.some((o) => o.value === value)) {
        throw new Error(`${where}: ${id} has no option ${value}`);
      }
    }
  };
  for (const section of sections) {
    verify(`Section ${section.number}`, section.showIf);
    verify(`Section ${section.number} reminder`, section.reminder?.when);
    if (section.reminder && !fields.has(section.reminder.focus)) throw new Error(`Section ${section.number} reminder: unknown field ${section.reminder.focus}`);
    for (const c of section.checks ?? []) {
      verify(c.id, c.when);
      verify(c.id, c.mustHold);
      if (!fields.has(c.fieldId)) throw new Error(`${c.id}: unknown field ${c.fieldId}`);
    }
    for (const field of section.fields) {
      verify(field.id, field.showIf);
      verify(field.id, field.required);
      verify(field.id, field.settled?.when);
      for (const x of [...(field.labelWhen ?? []), ...(field.notes ?? [])]) verify(field.id, x.when);
      for (const { link } of field.notes ?? []) {
        if (link && !sections.some((s) => s.number === link && s.step <= section.step)) throw new Error(`${field.id}: can't link to section ${link}`);
      }
      const seen = new Set<string>();
      for (const col of field.row ?? []) {
        if (!col.id.startsWith("row.")) throw new Error(`${field.id}: row field ${col.id} must start with "row."`);
        if (seen.has(col.id)) throw new Error(`${field.id}: duplicate row field ${col.id}`);
        seen.add(col.id);
        verify(`${field.id} ${col.id}`, col.showIf, field.row);
        verify(`${field.id} ${col.id}`, col.required, field.row);
      }
    }
  }
  return { version: def.version, steps: def.steps, sections, derived: def.derived, fields };
}

/* ----------------------------------------------------------------- evaluate */

export type Evaluation = {
  sectionVisible: (sectionNumber: string) => boolean;
  fieldVisible: (fieldId: string) => boolean;
  rowFieldVisible: (col: Field, row: Row) => boolean;
  required: (field: Field, row?: Row) => boolean;
  label: (field: Field, row?: Row) => string;
  /** The answer as the rules see it: undefined while its question is hidden. */
  value: (fieldId: string) => Answer;
  test: (condition: Condition, row?: Row) => boolean;
};

export function evaluate(form: CompiledForm, answers: Answers, ctx: EngineContext): Evaluation {
  const memo = new Map<string, boolean | "pending">();
  const once = (key: string, compute: () => boolean): boolean => {
    const known = memo.get(key);
    if (known === "pending") throw new Error(`Rules depend on each other in a loop at ${key}`);
    if (known !== undefined) return known;
    memo.set(key, "pending");
    const result = compute();
    memo.set(key, result);
    return result;
  };

  const sectionVisible = (number: string): boolean => {
    const section = form.sections.find((s) => s.number === number);
    if (!section) return false;
    return once(`section ${number}`, () => !section.showIf || test(section.showIf));
  };
  const fieldVisible = (id: string): boolean => {
    const entry = form.fields.get(id);
    if (!entry) return false;
    return once(id, () => sectionVisible(entry.section.number) && (!entry.field.showIf || test(entry.field.showIf)));
  };
  const value = (id: string): Answer => (fieldVisible(id) ? answers[id] : undefined);

  const test = (c: Condition, row?: Row): boolean => {
    const get = (id: string) => (id.startsWith("row.") ? row?.[id] : value(id));
    if ("eq" in c) return get(c.eq[0]) === c.eq[1];
    if ("includes" in c) {
      const [id, ...wanted] = c.includes;
      const v = get(id);
      if (typeof v === "string") return wanted.includes(v);
      return Array.isArray(v) && (v as unknown[]).some((x) => typeof x === "string" && wanted.includes(x));
    }
    if ("answered" in c) {
      const v = get(c.answered);
      return !isEmpty(v) && !isDeclined(v);
    }
    if ("derived" in c) return form.derived[c.derived](value, ctx);
    if ("all" in c) return c.all.every((x) => test(x, row));
    if ("any" in c) return c.any.some((x) => test(x, row));
    return !test(c.not, row);
  };

  return {
    sectionVisible,
    fieldVisible,
    rowFieldVisible: (col, row) => !col.showIf || test(col.showIf, row),
    required: (field, row) =>
      typeof field.required === "object" ? test(field.required, row) : Boolean(field.required),
    label: (field, row) => field.labelWhen?.find((l) => test(l.when, row))?.label ?? field.label,
    value,
    test,
  };
}

/** The question with the entry it belongs to, for lists where it stands alone: "Asthma: Date of diagnosis". */
export const fullLabel = (field: Field, label: string): string => (field.group ? `${field.group}: ${label}` : label);

/* ----------------------------------------------------------------- validate */

/** G08: every visible field that is missing or invalid, in form order. Pass a step to validate only that step. */
export function validate(form: CompiledForm, answers: Answers, ctx: EngineContext, step?: number): FieldError[] {
  const ev = evaluate(form, answers, ctx);
  const errors: FieldError[] = [];

  for (const section of form.sections) {
    if (step !== undefined && section.step !== step) continue;
    if (!ev.sectionVisible(section.number)) continue;

    const add = (path: string, label: string, field: Pick<Field, "id" | "rules">, message: string) =>
      errors.push({ path, label, fieldId: field.id, sectionNumber: section.number, step: section.step, message, rules: field.rules });

    const checkOne = (field: Field, value: Answer, path: string, row?: Row, prefix = ""): boolean => {
      const label = prefix + fullLabel(field, ev.label(field, row));
      if (field.auto) return true;
      if (isEmpty(value)) {
        if (!ev.required(field, row)) return true;
        add(path, label, { id: field.id, rules: [...field.rules, "G08"] }, field.requiredMessage ?? "This answer is needed to continue.");
        return false;
      }
      const message = checkFormat(field, value, ctx.today);
      if (message) add(path, label, field, message);
      return !message;
    };

    for (const field of section.fields) {
      if (!ev.fieldVisible(field.id)) continue;
      const value = answers[field.id];
      const ok = checkOne(field, value, field.id);
      if (ok && field.type === "rows" && Array.isArray(value)) {
        (value as Row[]).forEach((row, i) => {
          if (isEmptyRow(row)) return;
          for (const col of field.row ?? []) {
            if (ev.rowFieldVisible(col, row)) checkOne(col, row[col.id], `${field.id}[${i}].${col.id}`, row, `${field.rowLabel ?? field.label} ${i + 1}: `);
          }
        });
      }
    }
    for (const check of section.checks ?? []) {
      if (failsCheck(check, ev) && !errors.some((e) => e.path === check.fieldId)) {
        add(check.fieldId, ev.label(form.fields.get(check.fieldId)!.field), { id: check.fieldId, rules: check.rules }, check.message);
      }
    }
  }
  return errors;
}

function failsCheck(check: Check, ev: Evaluation): boolean {
  if (check.when && !ev.test(check.when)) return false;
  return !ev.test(check.mustHold);
}

/* ------------------------------------------------------------ change answers */

export type ChangePlan = {
  /** The answers to store if the patient goes ahead. Answers to questions that become hidden are already cleared. */
  next: Answers;
  /** Earlier answers that would be cleared. Ask before applying when this is not empty (G03, ROUTE.3). */
  removed: { fieldId: string; label: string; sectionTitle: string }[];
  /** Sections that become applicable because of this change (ROUTE.2). */
  opened: Section[];
};

export function planChange(
  form: CompiledForm,
  answers: Answers,
  fieldId: string,
  value: Answer,
  ctx: EngineContext,
): ChangePlan {
  const next: Answers = { ...answers };
  if (value === undefined) delete next[fieldId];
  else next[fieldId] = value;

  const before = evaluate(form, answers, ctx);
  const after = evaluate(form, next, ctx);
  const removed: ChangePlan["removed"] = [];
  for (const [id, { field, section }] of form.fields) {
    if (id in next && !after.fieldVisible(id)) {
      // Nothing is lost: another section says the same. Hidden answers are never sent, and this one returns if that changes.
      if (field.settled && next[id] === field.settled.value && after.test(field.settled.when)) continue;
      // An answer that was hidden already isn't lost because of this change, so it isn't mentioned.
      if (!isEmpty(next[id]) && before.fieldVisible(id)) removed.push({ fieldId: id, label: fullLabel(field, before.label(field)), sectionTitle: section.title });
      delete next[id];
    }
  }
  const opened = form.sections.filter((s) => !before.sectionVisible(s.number) && after.sectionVisible(s.number));
  return { next, removed, opened };
}

const isExclusive = (o: Option | undefined) => o?.kind === "none" || o?.kind === "unsure";

export type TogglePlan = { next: string[]; /** Selections that would be replaced; confirm first (G06). */ replaced: Option[] };

/** G06: "None" and "Unsure" can't be combined with other options, in either direction. */
export function toggleOption(field: Field, current: Answer, optionValue: string): TogglePlan {
  const selected = Array.isArray(current) ? (current as string[]) : [];
  // Choosing an option takes back "Prefer not to answer" or "Discuss privately".
  if (isDeclined(current)) return { next: [optionValue], replaced: [] };
  if (selected.includes(optionValue)) return { next: selected.filter((v) => v !== optionValue), replaced: [] };
  const find = (v: string) => field.options?.find((o) => o.value === v);
  const kept = isExclusive(find(optionValue)) ? [] : selected.filter((v) => !isExclusive(find(v)));
  const chosen = [...kept, optionValue];
  return {
    // Keep the listed order so the same selections always produce the same data.
    next: (field.options ?? []).map((o) => o.value).filter((v) => chosen.includes(v)),
    replaced: selected.filter((v) => !kept.includes(v)).map(find).filter((o): o is Option => Boolean(o)),
  };
}

/* ----------------------------------------------------------------- progress */

export type Progress = {
  steps: Step[];
  position: number;
  /** Share of steps that are done. */
  percent: number;
  /** Steps other than the current one that hold at least one answer and have no errors. Looking at a step is not enough. */
  done: number[];
};

/** G01: steps with no applicable section are skipped and not counted. */
export function applicableSteps(form: CompiledForm, answers: Answers, ctx: EngineContext): Step[] {
  const ev = evaluate(form, answers, ctx);
  return form.steps.filter((step) => form.sections.some((s) => s.step === step.number && ev.sectionVisible(s.number)));
}

export function progress(form: CompiledForm, answers: Answers, currentStep: number, ctx: EngineContext): Progress {
  const steps = applicableSteps(form, answers, ctx);
  const ev = evaluate(form, answers, ctx);
  const answered = new Set([...form.fields].filter(([id]) => !isEmpty(ev.value(id))).map(([, e]) => e.section.step));
  const failing = new Set(validate(form, answers, ctx).map((e) => e.step));
  const done = steps.map((s) => s.number).filter((n) => n !== currentStep && answered.has(n) && !failing.has(n));
  return {
    steps,
    position: steps.filter((s) => s.number < currentStep).length + 1,
    percent: steps.length ? Math.round((done.length / steps.length) * 100) : 0,
    done,
  };
}

/* -------------------------------------------------------------------- flags */

/** G09: flags route answers to staff. They never block, approve, reject or recommend anything. Server use only. */
export function computeFlags(
  form: CompiledForm,
  definitions: FlagDefinition[],
  answers: Answers,
  ctx: EngineContext,
): Flag[] {
  const ev = evaluate(form, answers, ctx);
  const flags: Flag[] = definitions
    .filter((d) => (typeof d.when === "function" ? d.when(ev.value, ctx) : ev.test(d.when)))
    .map(({ id, rules, type, queue, message }) => ({ id, rules, type, queue, message }));

  const generic = (field: Field, value: Answer, path: string) => {
    const chosen = Array.isArray(value) ? value : [value];
    const unsure = field.options?.find((o) => o.kind === "unsure");
    if (unsure && (chosen as unknown[]).includes(unsure.value)) {
      flags.push({
        id: `G04:${path}`, rules: ["G04"], type: "clarification", queue: "advocate", fieldId: path,
        message: `Patient is unsure: ${fullLabel(field, field.label)}`,
      });
    }
    const label = fullLabel(field, field.label);
    if (value === DISCUSS) {
      flags.push({
        id: `G10:${path}`, rules: ["G10"], type: "private-discussion", queue: "clinician", fieldId: path,
        message: `Patient prefers to discuss privately: ${label}`,
      });
    }
    if (value === PREFER_NOT) {
      flags.push({
        id: `G10:${path}`, rules: ["G10"], type: "clarification", queue: "clinician", fieldId: path,
        message: `Patient prefers not to answer: ${label}`,
      });
    }
  };
  for (const [id, { field }] of form.fields) {
    const value = ev.value(id);
    if (isEmpty(value)) continue;
    generic(field, value, id);
    if (field.type === "rows" && Array.isArray(value)) {
      (value as Row[]).forEach((row, i) =>
        field.row?.forEach((col) => {
          if (ev.rowFieldVisible(col, row)) generic(col, row[col.id], `${id}[${i}].${col.id}`);
        }),
      );
    }
  }
  return flags;
}

/* -------------------------------------------------------------- final output */

export type SubmissionData = { formVersion: string; sections: string[]; answers: Answers };

/** G03 and ROUTE.3: only answers to visible questions are included; hidden and empty ones are left out. */
export function buildSubmission(form: CompiledForm, answers: Answers, ctx: EngineContext): SubmissionData {
  const ev = evaluate(form, answers, ctx);
  const out: Answers = {};
  for (const [id, { field }] of form.fields) {
    const value = ev.value(id);
    if (isEmpty(value)) continue;
    out[id] =
      field.type === "rows" && Array.isArray(value)
        ? (value as Row[]).filter((row) => !isEmptyRow(row)).map((row) =>
            Object.fromEntries(
              (field.row ?? [])
                .filter((col) => ev.rowFieldVisible(col, row) && !isEmpty(row[col.id]))
                .map((col) => [col.id, row[col.id]]),
            ),
          )
        : value;
  }
  return {
    formVersion: form.version,
    sections: form.sections.filter((s) => ev.sectionVisible(s.number)).map((s) => s.number),
    answers: out,
  };
}

/** Above every field limit, so over-long text is reported by validation rather than silently cut. */
const MAX_TEXT = 20000;
export const MAX_ROWS = 50;

/** Keeps only known questions with the right kind of value. Use on anything that arrives from outside the engine. */
export function sanitizeAnswers(form: CompiledForm, raw: unknown): Answers {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
  const source = raw as Record<string, unknown>;
  const clean = (field: Field, v: unknown): Answer => {
    if (typeof v === "string" && isDeclined(v)) return mayDecline(field, v) ? v : undefined;
    switch (field.type) {
      case "checkbox":
        return typeof v === "boolean" ? v : undefined;
      case "multi": {
        if (!Array.isArray(v)) return undefined;
        return (field.options ?? []).map((o) => o.value).filter((o) => v.includes(o));
      }
      case "choice":
        return typeof v === "string" && field.options?.some((o) => o.value === v) ? v : undefined;
      case "files":
        if (!Array.isArray(v)) return undefined;
        return v.slice(0, SETTINGS.uploads.maxFiles).flatMap((r: Record<string, unknown> | null) =>
          FILE_COLUMNS.every((c) => typeof r?.[c] === "string")
            ? [Object.fromEntries(FILE_COLUMNS.map((c) => [c, (r![c] as string).slice(0, 255)])) as Row]
            : [],
        );
      case "rows":
        if (!Array.isArray(v)) return undefined;
        return v
          .slice(0, MAX_ROWS)
          .filter((r): r is Record<string, unknown> => typeof r === "object" && r !== null && !Array.isArray(r))
          .map((r) => cleanAll(field.row ?? [], r) as Row);
      default:
        return typeof v === "string" ? v.slice(0, MAX_TEXT) : undefined;
    }
  };
  const cleanAll = (fields: Field[], from: Record<string, unknown>): Answers => {
    const out: Answers = {};
    for (const field of fields) {
      if (!Object.prototype.hasOwnProperty.call(from, field.id)) continue;
      const v = clean(field, from[field.id]);
      if (v !== undefined) out[field.id] = v;
    }
    return out;
  };
  return cleanAll([...form.fields.values()].map((e) => e.field), source);
}
