/**
 * Shared types for the patient application. The form is described entirely as data (see ./config); ./engine is the only
 * place that interprets it. Rule IDs ("09.02", "G04") refer to docs/Regen_Health_Physicians_Application_Logic_Rules.pdf.
 */

export type Row = { [fieldId: string]: Answer };
export type Answer = string | boolean | string[] | Row[] | undefined;
export type Answers = Record<string, Answer>;

/** G10: stored in place of an answer when a patient declines a sensitive question. */
export const PREFER_NOT = "__prefer_not";
export const DISCUSS = "__discuss";

export type Condition =
  | { eq: [fieldId: string, value: string | boolean] }
  /** True when any of the listed values is selected (single- or multi-select). */
  | { includes: [fieldId: string, ...values: string[]] }
  | { answered: string }
  | { derived: string }
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition };

export type OptionKind = "none" | "unsure" | "other";

export type Option = {
  value: string;
  label: string;
  /** "none" and "unsure" are exclusive (G06); "unsure" opens an explanation (G04); "other" requires a description (G05). */
  kind?: OptionKind;
};

export type FieldType =
  | "text"
  | "longtext"
  | "email"
  | "tel"
  | "date"
  | "number"
  | "choice"
  | "multi"
  | "checkbox"
  /** Uploaded documents. Each entry is a FILE_COLUMNS row; the file itself is never part of the answers. */
  | "files"
  /** Typed as text, or drawn with a finger, pen or mouse (see drawnSignature in validators.ts). */
  | "signature"
  | "rows";

export type Constraints = {
  min?: number;
  max?: number;
  /** Numbers only: the answer must be greater than this. */
  moreThan?: number;
  maxLength?: number;
  /** Dates only. */
  notFuture?: boolean;
  /** Dates only: reject dates more than this many years ago. */
  maxYearsAgo?: number;
  pattern?: { source: string; message: string };
};

/** Where the wording comes from. "default" marks questions the PDFs do not contain; each is logged in OPEN_QUESTIONS.md. */
export type Source = "application" | "rules" | "default";

export type Field = {
  /** "s03.reasons" for a question; "row.name" for a column inside a repeatable row. */
  id: string;
  label: string;
  type: FieldType;
  /** Rule IDs that control this field. */
  rules: string[];
  source?: Source;
  help?: string;
  /** Replaces the label while a condition holds; the first match wins. */
  labelWhen?: { when: Condition; label: string }[];
  /** Extra text under the question while a condition holds. */
  notes?: Note[];
  /** Layout only. "select" suits long lists; "half" shares a line with the next question on wide screens. */
  display?: "select";
  half?: boolean;
  /** Neighbouring questions with the same group are drawn as one entry, for example every detail about "Asthma". */
  group?: string;
  /** Filled in by the server when the application is sent, and shown to the patient. Never typed. */
  auto?: "today";
  options?: Option[];
  showIf?: Condition;
  /**
   * 16.03: while "when" holds, another section already gives this answer. The question is hidden, and an earlier answer of
   * "value" agrees with it, so that answer is set aside without asking instead of being removed (G03 "mark inactive").
   */
  settled?: { when: Condition; value: string };
  /** Applies only while the field is visible. Hidden fields are never required (G07). */
  required?: boolean | Condition;
  requiredMessage?: string;
  /** G10: offer "Prefer not to answer" and "Discuss privately". A list may instead include PREFER_NOT or DISCUSS as an option. */
  sensitive?: boolean;
  constraints?: Constraints;
  /** Columns of a "rows" field. */
  row?: Field[];
  rowLabel?: string;
  autoComplete?: string;
};

/** "link" names a section on this step or an earlier one, which the patient can jump to. "page" opens a page of the site in a new tab. */
export type Note = { when: Condition; text: string; link?: string; page?: { href: string; label: string } };

/** What the answers keep about an uploaded file. */
export const FILE_COLUMNS = ["file.id", "file.name", "file.size"] as const;

/** A requirement that spans fields, for example "at least one contact method". */
export type Check = {
  id: string;
  rules: string[];
  /** The check applies only while this holds. */
  when?: Condition;
  mustHold: Condition;
  message: string;
  /** Field that shows the error and receives focus. */
  fieldId: string;
};

export type Section = {
  /** "01" to "32", as numbered in the Patient Application PDF. */
  number: string;
  title: string;
  step: number;
  rules: string[];
  showIf?: Condition;
  /** Shown under the section title. */
  intro?: string;
  fields: Field[];
  checks?: Check[];
  /** Asked once when leaving the step; the patient may always continue. */
  reminder?: { when: Condition; title: string; message: string; stay: string; leave: string; /** Where "stay" goes. */ focus: string };
};

export type Step = { number: number; title: string };

export type EngineContext = {
  /** Today in the clinic's time zone, YYYY-MM-DD. Passed in so the engine stays pure. */
  today: string;
};

export type Derived = (get: (fieldId: string) => Answer, ctx: EngineContext) => boolean;

export type FormDefinition = {
  version: string;
  steps: Step[];
  sections: Section[];
  derived: Record<string, Derived>;
};

export type FlagType = "clarification" | "review" | "priority" | "private-discussion" | "task" | "coordination";
export type FlagQueue = "advocate" | "clinician" | "staff";

/** Internal only. Never import flag definitions into client components (G09). */
export type FlagDefinition = {
  id: string;
  rules: string[];
  type: FlagType;
  queue: FlagQueue;
  when: Condition | Derived;
  message: string;
};

export type Flag = {
  id: string;
  rules: string[];
  type: FlagType;
  queue: FlagQueue;
  message: string;
  fieldId?: string;
};

export type FieldError = {
  /** "s03.reasons", or "s19.medications[0].row.name" inside a repeatable row. */
  path: string;
  fieldId: string;
  /** The question as the patient sees it, for example "Provider 2: Telephone number". */
  label: string;
  sectionNumber: string;
  step: number;
  message: string;
  rules: string[];
};
