import { NextResponse } from "next/server";
import {
  consultationNote,
  consultationTags,
  publicSummary,
  validateConsultation,
  type ConsultationPayload,
} from "@/lib/consultation";
import { highlevelToken, HighLevelError, upsertMainWebsiteContact } from "@/lib/highlevel";
import { logLead } from "@/lib/leadLog";

export const runtime = "nodejs";

function isProductionEnvironment(): boolean {
  return process.env.VERCEL_ENV === "production";
}

export async function POST(request: Request) {
  const started = Date.now();
  const host = (request.headers.get("host") || "").split(":")[0];
  let body: ConsultationPayload;
  try {
    body = (await request.json()) as ConsultationPayload;
  } catch {
    logLead({ route: "consultation", status: 400, mode: "rejected", reason: "unreadable-body", host });
    return NextResponse.json({ ok: false, errors: { form: "The form could not be read." } }, { status: 400 });
  }

  if ((body.website || "").trim()) {
    logLead({ route: "consultation", kind: body.kind, status: 200, mode: "ignored", reason: "honeypot", host });
    return NextResponse.json({ ok: true, mode: "dry-run", forwarded: false, ignored: true });
  }

  if (body.kind !== "book" && body.kind !== "contact") {
    logLead({ route: "consultation", status: 400, mode: "rejected", reason: "unknown-kind", host });
    return NextResponse.json({ ok: false, errors: { kind: "Unknown form." } }, { status: 400 });
  }

  const errors = validateConsultation(body);
  if (Object.keys(errors).length) {
    logLead({
      route: "consultation",
      kind: body.kind,
      status: 400,
      mode: "rejected",
      reason: `invalid:${Object.keys(errors).join(",")}`,
      host,
    });
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const tags = consultationTags(body);
  const forceDry = process.env.CONSULTATION_DRY_RUN === "true";
  const production = isProductionEnvironment();
  const token = highlevelToken();
  const shouldUpsert = production && Boolean(token) && !forceDry;

  if (!shouldUpsert) {
    const reason = !production
      ? "preview-dry-run"
      : forceDry
        ? "dry-run-flag"
        : !token
          ? "missing-token"
          : "dry-run";
    logLead({ route: "consultation", kind: body.kind, status: 200, mode: "dry-run", reason, host, ms: Date.now() - started });
    return NextResponse.json({
      ok: true,
      mode: "dry-run",
      forwarded: false,
      reason,
      tags,
      received: publicSummary(body),
    });
  }

  try {
    const result = await upsertMainWebsiteContact({ ...body, note: consultationNote(body) }, tags);
    logLead({
      route: "consultation",
      kind: body.kind,
      status: 200,
      mode: "upserted",
      created: result.created,
      owner: result.owner,
      note: result.note,
      host,
      ms: Date.now() - started,
    });
    return NextResponse.json({
      ok: true,
      mode: "upserted",
      forwarded: true,
      tags,
      created: result.created,
      received: publicSummary(body),
    });
  } catch (err) {
    const hl = err instanceof HighLevelError ? err : null;
    logLead({
      route: "consultation",
      kind: body.kind,
      status: 502,
      mode: "error",
      stage: hl?.stage || "unknown",
      hlStatus: hl?.status,
      host,
      ms: Date.now() - started,
    });
    return NextResponse.json(
      { ok: false, errors: { form: "We couldn’t send your request just then. Please call (917) 905-9661." } },
      { status: 502 },
    );
  }
}
