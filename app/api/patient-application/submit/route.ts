import { NextResponse } from "next/server";
import { FLAG_DEFINITIONS } from "@/lib/patient-application/config/flags";
import { PATIENT_FORM } from "@/lib/patient-application/config/form";
import { pendingVerification } from "@/lib/patient-application/config/section-32";
import { clinicToday } from "@/lib/patient-application/config/settings";
import { buildSubmission, computeFlags, evaluate, sanitizeAnswers, validate } from "@/lib/patient-application/engine";
import { isPatientApplicationEnabled } from "@/lib/patient-application/flag";
import { getPatientApplicationStore } from "@/lib/patient-application/store";
import { isSubmissionKey } from "@/lib/patient-application/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 500_000;
const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * Checks the whole application again with the same rules as the browser, then stores it. Review flags are computed here
 * and are never returned. Answers must never be logged.
 */
export async function POST(request: Request) {
  if (!isPatientApplicationEnabled()) return new NextResponse(null, { status: 404 });
  const site = request.headers.get("sec-fetch-site");
  if ((site && site !== "same-origin") || !request.headers.get("content-type")?.startsWith("application/json")) {
    return reply({ ok: false, error: "This request isn’t allowed." }, 403);
  }

  let body: { submissionKey?: unknown; answers?: unknown } | null;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return reply({ ok: false, error: "This application is too large to send." }, 413);
    body = JSON.parse(text) as typeof body;
  } catch {
    body = null;
  }
  if (!body || !isSubmissionKey(body.submissionKey)) return reply({ ok: false, error: "The request could not be read." }, 400);

  const ctx = { today: clinicToday() };
  // The date comes from the server's clock. It is left out below when no signature is accepted.
  const answers = { ...sanitizeAnswers(PATIENT_FORM, body.answers), "s32.date": ctx.today };
  const errors = validate(PATIENT_FORM, answers, ctx);
  if (errors.length) return reply({ ok: false, error: "Some answers need attention.", errors }, 422);

  const { reference, receivedAt, status, version } = await getPatientApplicationStore().submit({
    submissionKey: body.submissionKey,
    status: evaluate(PATIENT_FORM, answers, ctx).test(pendingVerification) ? "pending-staff-verification" : "submitted",
    data: buildSubmission(PATIENT_FORM, answers, ctx),
    flags: computeFlags(PATIENT_FORM, FLAG_DEFINITIONS, answers, ctx),
  });
  return reply({ ok: true, reference, receivedAt, status, version });
}
