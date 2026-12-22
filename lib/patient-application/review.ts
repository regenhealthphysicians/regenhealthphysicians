import { evaluate, fullLabel, type CompiledForm } from "./engine";
import { DISCUSS, PREFER_NOT, type Answer, type Answers, type EngineContext, type Field, type Row, type Section } from "./types";
import { fileSize } from "./uploads";
import { isDrawn, isEmpty, isEmptyRow, parseDate } from "./validators";

export type ReviewItem = { id: string; label: string; /** One line for each selected option, file or detail of an entry. */ lines: string[] };
export type ReviewSection = { section: Section; items: ReviewItem[] };

/** An answer in words, as the patient chose or typed it. */
export function describe(field: Field, value: Answer): string[] {
  if (value === PREFER_NOT) return ["Prefer not to answer"];
  if (value === DISCUSS) return ["Discuss privately"];
  const option = (v: unknown) => field.options?.find((o) => o.value === v)?.label ?? String(v);
  if (field.type === "checkbox") return ["Yes"];
  if (field.type === "files") return (value as Row[]).map((f) => `${f["file.name"]} (${fileSize(Number(f["file.size"]))})`);
  if (field.type === "signature" && isDrawn(value)) return ["Drawn signature"];
  if (Array.isArray(value)) return (value as string[]).map(option);
  if (field.type === "date" && parseDate(String(value)) !== null) {
    return [new Date(parseDate(String(value))!).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })];
  }
  return [field.options ? option(value) : String(value)];
}

/** Every answer that will be sent, by section and in form order, for the patient to check before signing. */
export function reviewSections(form: CompiledForm, answers: Answers, ctx: EngineContext, beforeStep: number): ReviewSection[] {
  const ev = evaluate(form, answers, ctx);
  return form.sections
    .filter((s) => s.step < beforeStep && ev.sectionVisible(s.number))
    .map((section) => ({
      section,
      items: section.fields.flatMap((field): ReviewItem[] => {
        const value = ev.value(field.id);
        if (isEmpty(value)) return [];
        if (field.type !== "rows") return [{ id: field.id, label: fullLabel(field, ev.label(field)), lines: describe(field, value) }];
        return (value as Row[]).filter((row) => !isEmptyRow(row)).map((row, i) => ({
          id: `${field.id}[${i}]`,
          label: `${field.rowLabel ?? field.label} ${i + 1}`,
          lines: (field.row ?? [])
            .filter((col) => ev.rowFieldVisible(col, row) && !isEmpty(row[col.id]))
            .map((col) => `${ev.label(col, row)}: ${describe(col, row[col.id]).join(", ")}`),
        }));
      }),
    }));
}
