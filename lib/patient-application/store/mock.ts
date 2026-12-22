import { randomInt, randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { checkFile, HEAD_BYTES } from "../uploads";
import { ALREADY_SENT, type Draft, type PatientApplicationStore, type SubmitInput, type SubmitResult, type UploadInput, type UploadResult } from "./types";

/** No 0/O, 1/I/L or U, so a code is easy to copy by hand. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
const MAX_ENTRIES = 200;

function code(length: number): string {
  return Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

export function normalizeResumeCode(input: string): string {
  const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return compact.match(/.{1,4}/g)?.join("-") ?? "";
}

function remember<T>(map: Map<string, T>, key: string, value: T) {
  map.set(key, value);
  if (map.size > MAX_ENTRIES) map.delete(map.keys().next().value!);
}

/**
 * DEMO ONLY. Keeps everything in this process's memory, writes nothing to disk, and forgets it all on restart. On Vercel each
 * server copy has its own memory, so a saved draft or sent application may not be found again.
 */
export class MockPatientApplicationStore implements PatientApplicationStore {
  private drafts = new Map<string, Draft | typeof ALREADY_SENT>();
  /** Every version of each application, oldest first. Earlier versions are never changed. */
  private submissions = new Map<string, { input: SubmitInput; result: SubmitResult }[]>();

  constructor(env: { VERCEL_ENV?: string } = process.env as { VERCEL_ENV?: string }) {
    if (env.VERCEL_ENV === "production") {
      throw new Error("The demo patient application store must not run on the live site.");
    }
  }

  async submit(input: SubmitInput): Promise<SubmitResult> {
    const versions = this.submissions.get(input.submissionKey) ?? [];
    const latest = versions.at(-1);
    if (latest && latest.input.status === input.status && isDeepStrictEqual(latest.input.data, input.data)) {
      return { ...latest.result, duplicate: true };
    }
    const result: SubmitResult = {
      reference: latest?.result.reference ?? `DEMO-${code(4)}-${code(4)}`,
      receivedAt: new Date().toISOString(),
      status: input.status,
      version: versions.length + 1,
      duplicate: false,
    };
    const kept = structuredClone(input);
    if (latest) kept.flags.push({ id: "32.04", rules: ["32.04"], type: "task", queue: "advocate", message: `Version ${result.version}: the patient changed a submitted application. The original is preserved.` });
    remember(this.submissions, input.submissionKey, [...versions, { input: kept, result }]);
    for (const [resumeCode, draft] of this.drafts) {
      if (draft !== ALREADY_SENT && draft.submissionKey === input.submissionKey) this.drafts.set(resumeCode, ALREADY_SENT);
    }
    return result;
  }

  /** For tests only: what would have reached the clinic. */
  versionsOf(submissionKey: string) {
    return structuredClone(this.submissions.get(submissionKey) ?? []);
  }

  async saveDraft(input: Parameters<PatientApplicationStore["saveDraft"]>[0]) {
    const { submissionKey } = input;
    const given = input.resumeCode ? normalizeResumeCode(input.resumeCode) : "";
    if ((submissionKey && this.submissions.has(submissionKey)) || this.drafts.get(given) === ALREADY_SENT) return ALREADY_SENT;
    const sameApplication = ([, draft]: [string, Draft | typeof ALREADY_SENT]) => draft !== ALREADY_SENT && draft.submissionKey === submissionKey;
    const known = this.drafts.has(given) ? given : submissionKey && [...this.drafts].find(sameApplication)?.[0];
    const resumeCode = known || `${code(4)}-${code(4)}-${code(4)}`;
    const savedAt = new Date().toISOString();
    remember(this.drafts, resumeCode, { answers: structuredClone(input.answers), step: input.step, savedAt, submissionKey });
    return { resumeCode, savedAt };
  }

  async loadDraft(resumeCode: string): Promise<Draft | typeof ALREADY_SENT | null> {
    const draft = this.drafts.get(normalizeResumeCode(resumeCode));
    return draft ? structuredClone(draft) : null;
  }

  /** Checks the file and lets it go: the contents are never stored. */
  async uploadFile({ name, type, bytes }: UploadInput): Promise<UploadResult> {
    const error = checkFile({ name, type, size: bytes.byteLength }, bytes.subarray(0, HEAD_BYTES));
    if (error) return { ok: false, error };
    return { ok: true, fileId: randomUUID(), name, size: bytes.byteLength };
  }
}
