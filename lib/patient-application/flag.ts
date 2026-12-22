import { STORE_KIND } from "./store/kind";

export const PATIENT_APPLICATION_PATH = "/patient-application";

/**
 * Controls the page, its API and every "Apply Here" button. They show everywhere except on the live site, where they stay
 * hidden while only demo storage exists, so a real patient can never reach a form that doesn't keep their answers. Vercel
 * sets VERCEL_ENV by itself. It doesn't exist in the browser, so never call this from a client component.
 */
export function isPatientApplicationEnabled(env: { VERCEL_ENV?: string } = process.env as { VERCEL_ENV?: string }): boolean {
  return STORE_KIND === "live" || env.VERCEL_ENV !== "production";
}
