import { NextResponse } from "next/server";
import { PATIENT_FORM } from "@/lib/patient-application/config/form";
import { sanitizeAnswers } from "@/lib/patient-application/engine";
import { isPatientApplicationEnabled } from "@/lib/patient-application/flag";
import { ALREADY_SENT, getPatientApplicationStore } from "@/lib/patient-application/store";
import { PHONE_DISPLAY } from "@/lib/site";
import { isSubmissionKey } from "@/lib/patient-application/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SENT = `This application has already been sent, so it can’t be opened or saved as a draft. To change it, please call us at ${PHONE_DISPLAY}.`;
const MAX_BODY = 500_000;
const headers = { "Cache-Control": "no-store" };
const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers });

/**
 * Saves or loads a draft. The resume code and answers travel in the request body, never in the URL, and nothing here
 * may be logged.
 */
export async function POST(request: Request) {
  if (!isPatientApplicationEnabled()) return new NextResponse(null, { status: 404 });
  const site = request.headers.get("sec-fetch-site");
  if ((site && site !== "same-origin") || !request.headers.get("content-type")?.startsWith("application/json")) {
    return reply({ ok: false, error: "This request isn’t allowed." }, 403);
  }

  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return reply({ ok: false, error: "This draft is too large to save." }, 413);
    body = JSON.parse(text) as Record<string, unknown>;
    if (typeof body !== "object" || body === null) throw new Error("not an object");
  } catch {
    return reply({ ok: false, error: "The request could not be read." }, 400);
  }

  const store = getPatientApplicationStore();
  const resumeCode = typeof body.resumeCode === "string" ? body.resumeCode.slice(0, 40) : undefined;

  const submissionKey = isSubmissionKey(body.submissionKey) ? body.submissionKey : undefined;

  if (body.action === "save") {
    const step = PATIENT_FORM.steps.find((s) => s.number === body.step)?.number ?? 1;
    const saved = await store.saveDraft({ answers: sanitizeAnswers(PATIENT_FORM, body.answers), step, resumeCode, submissionKey });
    if (saved === ALREADY_SENT) return reply({ ok: false, error: SENT }, 409);
    return reply({ ok: true, ...saved });
  }
  if (body.action === "load" && resumeCode) {
    const draft = await store.loadDraft(resumeCode);
    if (!draft) return reply({ ok: false, error: "No saved application matches this code. Check each letter and number, and try again." }, 404);
    if (draft === ALREADY_SENT) return reply({ ok: false, error: SENT }, 409);
    return reply({ ok: true, answers: sanitizeAnswers(PATIENT_FORM, draft.answers), step: draft.step, submissionKey: draft.submissionKey });
  }
  return reply({ ok: false, error: "The request could not be read." }, 400);
}
