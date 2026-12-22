"use client";

import type { ReactNode } from "react";
import { DISCUSS, PREFER_NOT, type Answer, type Field, type Note } from "@/lib/patient-application/types";
import { clinicToday } from "@/lib/patient-application/config/settings";
import { checkFormat, isDeclined } from "@/lib/patient-application/validators";
import DateInput from "./DateInput";

export type FieldProps = {
  field: Field;
  /** "s03.reasons", or "s05.providers[0].row.name" inside a repeatable list. */
  path: string;
  label: string;
  notes: Note[];
  value: Answer;
  required: boolean;
  error?: string;
  /** "replaced" names what the patient would lose, so the form can ask first. */
  onChange: (value: Answer, replaced?: string[]) => void;
  /** Ticking or clearing one option of a multi-select. */
  onToggle: (optionValue: string) => void;
  /** Opens the section a note points to. */
  onLink?: (sectionNumber: string) => void;
};

export const controlId = (path: string) => `pa-${path.replace(/[^a-zA-Z0-9]+/g, "-")}`;

const DECLINE = [
  { value: PREFER_NOT, label: "Prefer not to answer" },
  { value: DISCUSS, label: "Discuss privately" },
];

/** Draws one question. It holds no rules: visibility, labels, required state and errors all come from the engine. */
export default function FieldControl({ field, path, label: text, notes, value, required, error, onChange, onToggle, onLink }: FieldProps) {
  const id = controlId(path);
  const describedBy =
    [field.help ? `${id}-help` : "", notes.length ? `${id}-notes` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  const invalid = error ? true : undefined;
  const label = (
    <>
      {text}
      {required ? <span className="pa-required"> (required)</span> : null}
    </>
  );
  const help = field.help ? (
    <p className="pa-help" id={`${id}-help`}>
      {field.help}
    </p>
  ) : null;
  const problem = error ? (
    <p className="pa-error" id={`${id}-error`}>
      {error}
    </p>
  ) : null;
  const after = (
    <div id={`${id}-notes`} role="status">
      {notes.map((n) => (
        <p key={n.text} className="pa-note">
          {n.text}
          {n.link && onLink ? (
            <>
              {" "}
              <button type="button" className="pa-link pa-link-inline" onClick={() => onLink(n.link!)}>
                Go to those questions
              </button>
            </>
          ) : null}
          {n.page ? (
            <a href={n.page.href} target="_blank" rel="noopener">
              {n.page.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </p>
      ))}
    </div>
  );
  const className = field.half ? "pa-field pa-half" : "pa-field";
  const group = (children: ReactNode) => (
    <fieldset className={className} id={id} aria-describedby={describedBy}>
      <legend>{label}</legend>
      {help}
      {problem}
      {children}
      {field.notes ? after : null}
    </fieldset>
  );

  if (field.type === "multi") {
    const selected = Array.isArray(value) ? (value as string[]) : [];
    return group(
      <div className="pa-options">
        {field.options?.map((o) => (
          <label key={o.value} className={o.kind === "none" || o.kind === "unsure" ? "pa-option pa-option-solo" : "pa-option"}>
            <input type="checkbox" checked={selected.includes(o.value)} onChange={() => onToggle(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
        {(field.sensitive ? DECLINE : []).map((o, i) => (
          <label key={o.value} className={i ? "pa-option" : "pa-option pa-option-first"}>
            <input
              type="checkbox"
              checked={value === o.value}
              onChange={(e) =>
                onChange(e.target.checked ? o.value : undefined, field.options?.filter((x) => selected.includes(x.value)).map((x) => x.label))
              }
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>,
    );
  }

  if (field.auto) {
    return (
      <div className={className}>
        <p className="pa-auto-label" id={id}>
          {text}
        </p>
        <p className="pa-auto">{new Date(`${clinicToday()}T12:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}</p>
        {help}
      </div>
    );
  }

  if (field.type === "choice" && field.display !== "select") {
    return group(
        <div className="pa-options pa-options-inline">
          {[...(field.options ?? []), ...(field.sensitive ? DECLINE : [])].map((o) => (
            <label key={o.value} className="pa-option">
              <input type="radio" name={id} checked={value === o.value} required={required} onChange={() => onChange(o.value)} />
              <span>{o.label}</span>
            </label>
          ))}
          {value !== undefined && !required ? (
            <button
              type="button"
              className="pa-link pa-clear"
              onClick={() => {
                onChange(undefined);
                document.getElementById(id)?.querySelector("input")?.focus();
              }}
            >
              Clear<span className="sr-only"> answer: {text}</span>
            </button>
          ) : null}
        </div>,
    );
  }

  if (field.type === "date") {
    return group(
      <DateInput
        id={id}
        value={typeof value === "string" ? value : ""}
        required={required}
        invalid={Boolean(error)}
        accepts={(v) => checkFormat(field, v, clinicToday()) === null}
        onChange={onChange}
      />,
    );
  }

  if (field.type === "checkbox") {
    return (
      <div className={className}>
        {problem}
        <label className="pa-option">
          <input
            id={id}
            type="checkbox"
            checked={value === true}
            required={required}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.checked || undefined)}
          />
          <span>{label}</span>
        </label>
        {field.notes ? after : null}
      </div>
    );
  }

  // Declining through a tick box empties and locks the control; declining through a listed option is an ordinary choice.
  const declined = isDeclined(value) && !field.options?.some((o) => o.value === value);
  const common = {
    id,
    value: typeof value === "string" && !declined ? value : "",
    required,
    disabled: declined,
    autoComplete: field.autoComplete ?? "off",
    "aria-invalid": invalid,
    "aria-describedby": describedBy,
  };
  const set = (e: { target: { value: string } }) => onChange(e.target.value || undefined);
  const type = field.type === "email" || field.type === "tel" ? field.type : "text";

  return (
    <div className={className}>
      <label htmlFor={id}>{label}</label>
      {help}
      {problem}
      {field.type === "choice" ? (
        <select {...common} onChange={set}>
          <option value="">Choose one</option>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : field.type === "longtext" ? (
        <textarea rows={3} {...common} onChange={set} />
      ) : (
        <input type={type} inputMode={field.type === "number" ? "decimal" : undefined} {...common} onChange={set} />
      )}
      {field.sensitive ? (
        <div className="pa-options pa-options-inline pa-decline" role="group" aria-label={`${text}: other ways to answer`}>
          {DECLINE.map((o) => (
            <label key={o.value} className="pa-option">
              <input
                type="checkbox"
                checked={value === o.value}
                onChange={(e) =>
                  onChange(e.target.checked ? o.value : undefined, typeof value === "string" && value.trim() && !declined ? [value] : [])
                }
              />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      ) : null}
      {field.notes ? after : null}
    </div>
  );
}
