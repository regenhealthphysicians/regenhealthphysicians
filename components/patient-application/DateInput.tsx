"use client";

import { useState } from "react";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
type Parts = { month: string; day: string; year: string };

const split = (value: string): Parts => {
  const [year = "", month = "", day = ""] = value.split("-");
  return { year, month: month.replace(/^0/, ""), day: day.replace(/^0/, "") };
};
const join = ({ year, month, day }: Parts) =>
  year || month || day ? `${year.trim()}-${month.padStart(2, "0")}-${day.trim().padStart(2, "0")}` : "";

type Props = {
  id: string;
  value: string;
  required: boolean;
  invalid: boolean;
  /** Whether a date passes this question's checks. */
  accepts: (value: string) => boolean;
  onChange: (value: string | undefined) => void;
};

/**
 * Month, day and year as three fields, which is easier than a calendar for a birth date. A half-typed or mistyped date is
 * reported only when the patient leaves the group, so editing the year can't briefly turn an adult into a minor.
 */
export default function DateInput({ id, value, required, invalid, accepts, onChange }: Props) {
  const [draft, setDraft] = useState<{ of: string; parts: Parts } | null>(null);
  const parts = draft && draft.of === value ? draft.parts : split(value);

  function edit(change: Partial<Parts>) {
    const next = { ...parts, ...change };
    const joined = join(next);
    const report = joined === "" || accepts(joined);
    setDraft({ of: report ? joined : value, parts: next });
    if (report && joined !== value) onChange(joined || undefined);
  }
  function commit() {
    const joined = join(parts);
    if (joined === value) return;
    setDraft({ of: joined, parts });
    onChange(joined || undefined);
  }

  const common = { required, "aria-invalid": invalid || undefined, autoComplete: "off" };
  return (
    <div
      className="pa-date"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) commit();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") commit();
      }}
    >
      <label htmlFor={`${id}-month`}>
        Month
        <select id={`${id}-month`} {...common} value={parts.month} onChange={(e) => edit({ month: e.target.value })}>
          <option value="">Month</option>
          {MONTHS.map((m, i) => (
            <option key={m} value={String(i + 1)}>
              {m}
            </option>
          ))}
        </select>
      </label>
      <label htmlFor={`${id}-day`}>
        Day
        <input id={`${id}-day`} type="text" inputMode="numeric" maxLength={2} {...common} value={parts.day} onChange={(e) => edit({ day: e.target.value })} />
      </label>
      <label htmlFor={`${id}-year`}>
        Year
        <input id={`${id}-year`} type="text" inputMode="numeric" maxLength={4} {...common} value={parts.year} onChange={(e) => edit({ year: e.target.value })} />
      </label>
    </div>
  );
}
