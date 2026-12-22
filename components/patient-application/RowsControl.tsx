"use client";

import { MAX_ROWS, toggleOption, type Evaluation } from "@/lib/patient-application/engine";
import type { Answer, Field, FieldError, Row } from "@/lib/patient-application/types";
import { isEmptyRow } from "@/lib/patient-application/validators";
import FieldControl, { controlId } from "./FieldControl";

type Props = {
  field: Field;
  label: string;
  value: Answer;
  required: boolean;
  error?: string;
  errors: FieldError[];
  rules: Evaluation;
  onChange: (value: Answer, replaced?: string[]) => void;
};

/** A repeatable list, for example one entry per provider. An empty first entry is always ready to fill in. */
export default function RowsControl({ field, label, value, required, error, errors, rules, onChange }: Props) {
  const id = controlId(field.id);
  const rows: Row[] = Array.isArray(value) && value.length ? (value as Row[]) : [{}];
  const name = field.rowLabel ?? field.label;

  function update(index: number, column: string, answer: Answer, replaced?: string[]) {
    const next = rows.map((row, i) => {
      if (i !== index) return row;
      const copy = { ...row };
      if (answer === undefined) delete copy[column];
      else copy[column] = answer;
      return copy;
    });
    onChange(next, replaced);
  }
  const focusRow = (index: number) =>
    requestAnimationFrame(() => document.getElementById(`${id}-row-${index}`)?.querySelector<HTMLElement>("input, select, textarea")?.focus());

  return (
    <fieldset className="pa-field" id={id} aria-describedby={error ? `${id}-error` : undefined}>
      <legend>
        {label}
        {required ? <span className="pa-required"> (required)</span> : null}
      </legend>
      {field.help ? <p className="pa-help">{field.help}</p> : null}
      {error ? (
        <p className="pa-error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
      {rows.map((row, i) => (
        // Entries have no identity of their own; every control is driven by the answers, so the position is a safe key.
        <div key={i} id={`${id}-row-${i}`} className="pa-row" role="group" aria-label={`${name} ${i + 1}`}>
          <div className="pa-row-head">
            <p>
              {name} {i + 1}
            </p>
            {rows.length > 1 ? (
              <button
                type="button"
                className="pa-link"
                onClick={() => {
                  onChange(rows.filter((_, n) => n !== i), isEmptyRow(row) ? [] : [`${name} ${i + 1}`]);
                  if (isEmptyRow(row)) focusRow(Math.max(0, i - 1));
                }}
              >
                Remove<span className="sr-only"> {`${name} ${i + 1}`}</span>
              </button>
            ) : null}
          </div>
          <div className="pa-fields">
            {field.row
              ?.filter((col) => rules.rowFieldVisible(col, row))
              .map((col) => {
                const path = `${field.id}[${i}].${col.id}`;
                return (
                  <FieldControl
                    key={col.id}
                    field={col}
                    path={path}
                    label={rules.label(col, row)}
                    notes={(col.notes ?? []).filter((n) => rules.test(n.when, row))}
                    value={row[col.id]}
                    required={rules.required(col, row)}
                    error={errors.find((e) => e.path === path)?.message}
                    onChange={(v, replaced) => update(i, col.id, v, replaced)}
                    onToggle={(option) => {
                      const plan = toggleOption(col, row[col.id], option);
                      update(i, col.id, plan.next.length ? plan.next : undefined, plan.replaced.map((o) => o.label));
                    }}
                  />
                );
              })}
          </div>
        </div>
      ))}
      {rows.length < MAX_ROWS ? (
        <button
          type="button"
          className="pa-btn-outline"
          onClick={() => {
            onChange([...rows, {}]);
            focusRow(rows.length);
          }}
        >
          Add another {name.toLowerCase()}
        </button>
      ) : null}
    </fieldset>
  );
}
