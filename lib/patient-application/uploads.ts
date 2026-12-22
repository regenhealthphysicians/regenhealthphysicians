import { SETTINGS } from "./config/settings";

/** File checks shared by the browser and the server, so both always give the same answer (28.01). Limits are in ./config/settings.ts. */
const { maxBytes, types, contents } = SETTINGS.uploads;

export const MAX_MB = maxBytes / 1_000_000;
/** How much of the start of a file checkFile needs. */
export const HEAD_BYTES = 1024;
/** Content types come first: some Android phones offer the photo library only when they are listed. */
export const ACCEPT = [...new Set(Object.values(types)), ...Object.keys(types).map((e) => `.${e}`)].join(",");

export const WRONG_TYPE = "This kind of file isn’t accepted. Choose a PDF, JPG or PNG file.";
export const TOO_LARGE = `This file is too large. Choose a file of ${MAX_MB} MB or less.`;
export const EMPTY_FILE = "This file is empty. Choose another file.";
export const WRONG_CONTENTS = "This file is damaged, or it isn’t really a PDF, JPG or PNG. Choose another file.";

/** Phones sometimes send no type, or only this one. The name and contents still have to agree. */
const NO_TYPE = ["", "application/octet-stream"];

/** Returns what is wrong with a file, in words for the patient, or null. "head" is the first HEAD_BYTES bytes. */
export function checkFile(file: { name: string; type: string; size: number }, head: Uint8Array): string | null {
  const expected = types[/\.([^.]+)$/.exec(file.name)?.[1].toLowerCase() ?? ""];
  if (!expected || (file.type !== expected && !NO_TYPE.includes(file.type))) return WRONG_TYPE;
  if (file.size === 0) return EMPTY_FILE;
  if (file.size > maxBytes) return TOO_LARGE;
  const { bytes, anywhere } = contents[expected];
  const last = anywhere ? Math.min(head.length, HEAD_BYTES) - bytes.length : 0;
  for (let start = 0; start <= last; start++) if (bytes.every((b, i) => head[start + i] === b)) return null;
  return WRONG_CONTENTS;
}

export const fileSize = (bytes: number): string =>
  bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`;
