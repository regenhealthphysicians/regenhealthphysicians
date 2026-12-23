/** Small decisions of the page that don't need a browser, so they can be tested. */

export const UPLOAD_UNDER_WAY = "A file is still uploading. Please wait until it finishes, or cancel it.";

export type Sending = { working: boolean; error?: string; /** Submit was pressed while a file was on its way. */ waiting?: boolean };

/** What to show above the Submit button. The upload message goes away by itself once no file is on its way. */
export const sendProblem = (sending: Sending, uploading: boolean): string | undefined =>
  sending.waiting ? (uploading ? UPLOAD_UNDER_WAY : undefined) : sending.error;

/** A refresh empties the form, so the place to enter a resume code opens by itself. */
export const isRefresh = (visits: readonly { type?: string }[]): boolean => visits[0]?.type === "reload";
