import { STORE_KIND } from "./kind";
import { MockPatientApplicationStore } from "./mock";
import type { PatientApplicationStore } from "./types";

export { ALREADY_SENT } from "./types";
export type * from "./types";

/** Kept on globalThis so drafts survive hot reloads in development. */
const holder = globalThis as typeof globalThis & { __patientApplicationStore?: PatientApplicationStore };

export function getPatientApplicationStore(): PatientApplicationStore {
  if (STORE_KIND === "live") throw new Error("No live patient application store is connected yet.");
  return (holder.__patientApplicationStore ??= new MockPatientApplicationStore());
}
