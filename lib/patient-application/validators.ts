import type { Answer, Constraints, Field, Row } from "./types";
import { DISCUSS, PREFER_NOT } from "./types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DEFAULT_MAX_LENGTH = { text: 200, longtext: 4000 } as const;

export function isDeclined(value: Answer): boolean {
  return value === PREFER_NOT || value === DISCUSS;
}

/** G10: whether this question lets the patient decline in this way. */
export const mayDecline = (field: Field, value: Answer): boolean =>
  Boolean(field.sensitive || field.options?.some((o) => o.value === value));

export function isEmpty(value: Answer): boolean {
  if (value === undefined || value === false) return true;
  if (typeof value === "string") return value.trim() === "";
  // A repeated entry that was added but never filled in counts as nothing.
  if (Array.isArray(value)) return (value as (string | Row)[]).every((v) => typeof v === "object" && isEmptyRow(v));
  return false;
}

export const isEmptyRow = (row: Row): boolean => Object.values(row).every(isEmpty);

/** Milliseconds for a real calendar date in YYYY-MM-DD form, or null (rejects 2026-02-30). */
export function parseDate(value: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return date.getTime();
}

/** Completed years between two YYYY-MM-DD dates, or null when it cannot be calculated. */
export function ageOn(birthDate: string, today: string): number | null {
  if (parseDate(birthDate) === null || parseDate(today) === null || birthDate > today) return null;
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return today.slice(5) < birthDate.slice(5) ? years - 1 : years;
}

/** Format check for one non-empty answer. Returns a message, or null when the value is acceptable. */
export function checkFormat(field: Field, value: Answer, today: string): string | null {
  if (isDeclined(value)) return mayDecline(field, value) ? null : "Choose one of the listed answers.";
  const c: Constraints = field.constraints ?? {};
  switch (field.type) {
    case "text":
    case "longtext": {
      if (typeof value !== "string") return "Enter text.";
      const max = c.maxLength ?? DEFAULT_MAX_LENGTH[field.type];
      if (value.length > max) return `Use ${max} characters or fewer.`;
      if (c.pattern && !new RegExp(c.pattern.source).test(value.trim())) return c.pattern.message;
      return null;
    }
    case "signature": {
      if (typeof value !== "string") return "Add your signature.";
      if (!isDrawn(value)) return value.length <= DEFAULT_MAX_LENGTH.text ? null : `Use ${DEFAULT_MAX_LENGTH.text} characters or fewer.`;
      if (value.length > SIGNATURE.maxLength || !/^drawn:(M\d{1,3} \d{1,3}(L\d{1,3} \d{1,3})+)+$/.test(value)) return "This signature could not be read. Please sign again.";
      return signatureLength(value) < SIGNATURE.minInk ? "This signature is too small to read. Please sign again." : null;
    }
    case "email":
      return typeof value === "string" && value.length <= 254 && EMAIL.test(value.trim())
        ? null
        : "Enter a valid email address, for example name@example.com.";
    case "tel": {
      const text = typeof value === "string" ? value.trim() : "";
      const digits = text.replace(/\D/g, "").length;
      return /^[+\d\s().-]+$/.test(text) && digits >= 10 && digits <= 15
        ? null
        : "Enter a phone number with at least 10 digits.";
    }
    case "number": {
      const text = typeof value === "string" ? value.trim() : "";
      if (!/^-?\d+(\.\d+)?$/.test(text)) return "Enter a number.";
      const n = Number(text);
      if (c.moreThan !== undefined && n <= c.moreThan) return `Enter a number above ${c.moreThan}.`;
      if (c.min !== undefined && n < c.min) return `Enter ${c.min} or more.`;
      if (c.max !== undefined && n > c.max) return `Enter ${c.max} or less.`;
      return null;
    }
    case "date": {
      if (typeof value !== "string" || parseDate(value) === null) return "Enter a real date.";
      if (c.notFuture && value > today) return "This date can’t be in the future.";
      if (c.maxYearsAgo !== undefined) {
        const age = ageOn(value, today);
        if (age !== null && age > c.maxYearsAgo) return "Check the year in this date.";
      }
      return null;
    }
    case "choice":
      return typeof value === "string" && field.options?.some((o) => o.value === value)
        ? null
        : "Choose one of the listed answers.";
    case "multi": {
      if (!Array.isArray(value)) return "Choose from the listed answers.";
      const chosen: unknown[] = value;
      const options = chosen.map((v) => field.options?.find((o) => o.value === v));
      if (options.some((o) => !o) || new Set(chosen).size !== chosen.length) return "Choose from the listed answers.";
      if (value.length > 1 && options.some((o) => o?.kind === "none" || o?.kind === "unsure")) {
        const label = options.find((o) => o?.kind === "none" || o?.kind === "unsure")!.label;
        return `“${label}” can’t be combined with other answers.`;
      }
      return null;
    }
    case "checkbox":
      return typeof value === "boolean" ? null : "Tick or clear the box.";
    case "files":
    case "rows":
      return Array.isArray(value) && value.every((r) => typeof r === "object" && r !== null) ? null : "Check this list.";
  }
}

/** Made by the browser with a secure random generator: 32 hexadecimal characters. */
export const isSubmissionKey = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{32}$/.test(value);

/**
 * A drawn signature is kept as lines on a fixed 500 by 250 area, "drawn:M12 80L14 78…", so it looks the same on every
 * screen and needs no image file.
 */
export const SIGNATURE = { prefix: "drawn:", width: 500, height: 250, maxLength: 16000, minInk: 60 } as const;
export const isDrawn = (value: Answer): boolean => typeof value === "string" && value.startsWith(SIGNATURE.prefix);

/** Total length of the lines, to refuse a stray dot or tap. */
function signatureLength(value: string): number {
  let total = 0;
  let from: number[] = [];
  for (const [, command, x, y] of value.matchAll(/([ML])(\d+) (\d+)/g)) {
    const to = [Number(x), Number(y)];
    if (command === "L") total += Math.hypot(to[0] - from[0], to[1] - from[1]);
    from = to;
  }
  return total;
}
