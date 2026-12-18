import { NextResponse } from "next/server";
import { chatQualifyNote, chatQualifyTags, validateChatQualify, type ChatQualifyPayload } from "@/lib/chatQualifier";
import { highlevelToken, HighLevelError, upsertMainWebsiteContact } from "@/lib/highlevel";
import { logLead } from "@/lib/leadLog";

export const runtime = "nodejs";

function isProductionEnvironment(): boolean {
  return process.env.VERCEL_ENV === "production";
}

export async function POST(request: Request) {
  const started = Date.now();
  const host = (request.headers.get("host") || "").split(":")[0];
  let body: ChatQualifyPayload;
  try {
    body = (await request.json()) as ChatQualifyPayload;
  } catch {
    logLead({ route: "chat-qualify", status: 400, mode: "rejected", reason: "unreadable-body", host });
    return NextResponse.json({ ok: false, errors: { form: "The form could not be read." } }, { status: 400 });
  }

  if ((body.website || "").trim()) {
    logLead({ route: "chat-qualify", kind: body.stage, status: 200, mode: "ignored", reason: "honeypot", host });
    return NextResponse.json({ ok: true, mode: "dry-run", forwarded: false, ignored: true });
  }

  const errors = validateChatQualify(body);
  if (Object.keys(errors).length) {
    logLead({
      route: "chat-qualify",
      kind: body.stage,
      status: 400,
      mode: "rejected",
      reason: `invalid:${Object.keys(errors).join(",")}`,
      host,
    });
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const tags = chatQualifyTags(body);
  const forceDry = process.env.CONSULTATION_DRY_RUN === "true";
  const production = isProductionEnvironment();
  const token = highlevelToken();
  const shouldUpsert = production && Boolean(token) && !forceDry;

  if (!shouldUpsert) {
    const reason = !production ? "preview-dry-run" : forceDry ? "dry-run-flag" : "missing-token";
    logLead({ route: "chat-qualify", kind: body.stage, status: 200, mode: "dry-run", reason, host, ms: Date.now() - started });
    return NextResponse.json({ ok: true, mode: "dry-run", forwarded: false, reason, tags });
  }

  try {
    const result = await upsertMainWebsiteContact(
      {
        kind: "contact",
        note: chatQualifyNote(body),
        email: (body.email || "").trim().toLowerCase(),
        firstName: (body.firstName || "").trim(),
        phone: (body.phone || "").trim(),
        sourcePage: body.sourcePage,
      },
      tags,
    );
    logLead({
      route: "chat-qualify",
      kind: body.stage,
      status: 200,
      mode: "upserted",
      created: result.created,
      owner: result.owner,
      note: result.note,
      host,
      ms: Date.now() - started,
    });
    return NextResponse.json({ ok: true, mode: "upserted", forwarded: true, tags, created: result.created });
  } catch (err) {
    const hl = err instanceof HighLevelError ? err : null;
    logLead({
      route: "chat-qualify",
      kind: body.stage,
      status: 502,
      mode: "error",
      stage: hl?.stage || "unknown",
      hlStatus: hl?.status,
      host,
      ms: Date.now() - started,
    });
    return NextResponse.json(
      { ok: false, errors: { form: "We couldn’t save that just then. Please try again, or call (917) 905-9661." } },
      { status: 502 },
    );
  }
}
