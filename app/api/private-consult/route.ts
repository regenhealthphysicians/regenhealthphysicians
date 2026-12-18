import { NextResponse } from "next/server";
import { HighLevelError, upsertMainWebsiteContact } from "@/lib/highlevel";
import { logLead } from "@/lib/leadLog";
import { isLiveEnvironment, normalizePhone } from "@/lib/lp/leadCommon";
import { mapPrivateConsult, validatePrivateConsult, type PrivateConsultBody } from "@/lib/lp/privateConsult";

export const runtime = "nodejs";

/** /private-consult (Google Ads landing page) request form. Live only when VERCEL_ENV=production. */
export async function POST(request: Request) {
  const started = Date.now();
  const host = (request.headers.get("host") || "").split(":")[0];
  let body: PrivateConsultBody;
  try {
    body = (await request.json()) as PrivateConsultBody;
  } catch {
    logLead({ route: "private-consult", status: 400, mode: "rejected", reason: "unreadable-body", host });
    return NextResponse.json({ ok: false, errors: { form: "The form could not be read." } }, { status: 400 });
  }
  if ((body.website || "").trim()) {
    logLead({ route: "private-consult", status: 200, mode: "ignored", reason: "honeypot", host });
    return NextResponse.json({ ok: true, mode: "dry-run", ignored: true });
  }
  const phone = normalizePhone(body.phone || "");
  const errors = validatePrivateConsult(body, phone);
  if (Object.keys(errors).length || !phone) {
    logLead({ route: "private-consult", status: 400, mode: "rejected", reason: `invalid:${Object.keys(errors).join(",")}`, host });
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }
  const mapped = mapPrivateConsult(body);
  const env = isLiveEnvironment();
  if (!env.live) {
    logLead({ route: "private-consult", status: 200, mode: "dry-run", reason: env.reason, host, ms: Date.now() - started });
    return NextResponse.json({ ok: true, mode: "dry-run", reason: env.reason, would: { source: mapped.source, tags: mapped.tags, fields: mapped.customFields.map((f) => f.key), roundRobinOwner: true } });
  }
  try {
    const result = await upsertMainWebsiteContact(
      {
        kind: "contact",
        note: mapped.note,
        email: (body.email || "").trim().toLowerCase(),
        firstName: (body.firstName || "").trim(),
        lastName: (body.lastName || "").trim(),
        phone,
        sourcePage: "/private-consult",
      },
      mapped.tags,
      { source: mapped.source, customFields: mapped.customFields },
    );
    logLead({ route: "private-consult", status: 200, mode: "upserted", created: result.created, owner: result.owner, note: result.note, host, ms: Date.now() - started });
    return NextResponse.json({ ok: true, mode: "upserted" });
  } catch (err) {
    const hl = err instanceof HighLevelError ? err : null;
    logLead({ route: "private-consult", status: 502, mode: "error", stage: hl?.stage || "unknown", hlStatus: hl?.status, host, ms: Date.now() - started });
    return NextResponse.json({ ok: false, errors: { form: "Something went wrong sending your request. Please call (917) 905-9661." } }, { status: 502 });
  }
}
