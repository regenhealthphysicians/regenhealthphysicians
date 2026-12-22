import type { Answers, Flag } from "../types";
import type { SubmissionData } from "../engine";

export type SubmissionStatus = "submitted" | "pending-staff-verification";

export type SubmitInput = {
  /**
   * Created once per application by the browser and kept with its draft. The same key with the same answers must return the
   * first result. The same key with different answers is an edit after submission: keep the original unchanged, store a new
   * version beside it and alert the advocate (32.04).
   */
  submissionKey: string;
  status: SubmissionStatus;
  data: SubmissionData;
  /** Internal. Never return these to the browser. */
  flags: Flag[];
};

export type SubmitResult = { reference: string; receivedAt: string; status: SubmissionStatus; /** 1 for the original. */ version: number; duplicate: boolean };

export type Draft = { answers: Answers; step: number; savedAt: string; submissionKey?: string };

export const ALREADY_SENT = "already-sent";

export type UploadInput = { name: string; type: string; bytes: Uint8Array };
export type UploadResult =
  | { ok: true; fileId: string; name: string; size: number }
  | { ok: false; error: string };

/**
 * Everything the application needs from storage. To connect the real system, write one class that implements this and
 * return it from ./index.ts. Nothing else has to change.
 */
export interface PatientApplicationStore {
  /**
   * Stores an application. From then on its drafts are closed: delete their answers and answer ALREADY_SENT for their codes.
   */
  submit(input: SubmitInput): Promise<SubmitResult>;
  /**
   * Saves a new draft, or replaces the existing one when a known resume code is given. Without a code, a draft with the same
   * submissionKey is replaced too, so saving again after a lost reply doesn't leave two. ALREADY_SENT once the application
   * has been sent.
   */
  saveDraft(input: { answers: Answers; step: number; resumeCode?: string; submissionKey?: string }): Promise<{ resumeCode: string; savedAt: string } | typeof ALREADY_SENT>;
  /** null when no draft has this code. */
  loadDraft(resumeCode: string): Promise<Draft | typeof ALREADY_SENT | null>;
  /** Checks one file again with checkFile (../uploads.ts) and stores it. The answers keep only the returned id, name and size. */
  uploadFile(input: UploadInput): Promise<UploadResult>;
}
