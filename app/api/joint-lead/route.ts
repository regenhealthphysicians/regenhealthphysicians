import { NextResponse } from "next/server";
import { HighLevelError, upsertMainWebsiteContact } from "@/lib/highlevel";
import { logLead } from "@/lib/leadLog";
import { attributionFromCookieHeader, mergeAttribution } from "@/lib/lp/attribution";
import { isLiveEnvironment, normalizePhone } from "@/lib/lp/leadCommon";
import { mapJointLead, validateJointLead, type JointLeadBody } from "@/lib/lp/jointLead";

export const runtime = "nodejs";

/** /joint (20M MUSE) candidacy form: step 2 (contact) and step 3 (qualify). Live only when VERCEL_ENV=production. */
export async function POST(request: Request) {
  const started = Date.now();
  const host = (request.headers.get("host") || "").split(":")[0];
  let body: JointLeadBody;
  try {
    body = (await request.json()) as JointLeadBody;
  } catch {
    logLead({ route: "joint-lead", status: 400, mode: "rejected", reason: "unreadable-body", host });
    return NextResponse.json({ ok: false, errors: { form: "The form could not be read." } }, { status: 400 });
  }
  if ((body.website || "").trim()) {
    logLead({ route: "joint-lead", kind: body.stage, status: 200, mode: "ignored", reason: "honeypot", host });
    return NextResponse.json({ ok: true, mode: "dry-run", ignored: true });
  }
  const phone = normalizePhone(body.phone || "");
  const errors = validateJointLead(body, phone);
  if (Object.keys(errors).length || !phone) {
    logLead({ route: "joint-lead", kind: body.stage, status: 400, mode: "rejected", reason: `invalid:${Object.keys(errors).join(",")}`, host });
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }
  // Same merge as the funnel: the browser's copy wins, the rh_attr cookie fills gaps.
  body.attribution = mergeAttribution(body.attribution, attributionFromCookieHeader(request.headers.get("cookie")));
  const mapped = mapJointLead(body, phone);
  const env = isLiveEnvironment();
  if (!env.live) {
    logLead({ route: "joint-lead", kind: body.stage, status: 200, mode: "dry-run", reason: env.reason, host, ms: Date.now() - started });
    return NextResponse.json({
      ok: true,
      mode: "dry-run",
      reason: env.reason,
      would: { source: mapped.contact.source, tags: mapped.tags, fields: mapped.customFields.map((f) => f.key), noteLines: mapped.note.split("\n").length },
    });
  }
  try {
    const result = await upsertMainWebsiteContact(
      { kind: "contact", note: mapped.note, email: mapped.contact.email, firstName: mapped.contact.firstName, phone: mapped.contact.phone, sourcePage: "/joint" },
      mapped.tags,
      { source: mapped.contact.source, customFields: mapped.customFields, assignOwner: false },
    );
    logLead({ route: "joint-lead", kind: body.stage, status: 200, mode: "upserted", created: result.created, note: result.note, host, ms: Date.now() - started });
    return NextResponse.json({ ok: true, mode: "upserted" });
  } catch (err) {
    const hl = err instanceof HighLevelError ? err : null;
    logLead({ route: "joint-lead", kind: body.stage, status: 502, mode: "error", stage: hl?.stage || "unknown", hlStatus: hl?.status, host, ms: Date.now() - started });
    return NextResponse.json({ ok: false, errors: { form: "We couldn't save your details. Please try again, or call us at (917) 905-9661." } }, { status: 502 });
  }
}
