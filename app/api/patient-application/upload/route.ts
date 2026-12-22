import { NextResponse } from "next/server";
import { SETTINGS } from "@/lib/patient-application/config/settings";
import { isPatientApplicationEnabled } from "@/lib/patient-application/flag";
import { getPatientApplicationStore } from "@/lib/patient-application/store";
import { TOO_LARGE } from "@/lib/patient-application/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Room for the form encoding around the file. */
const MAX_BODY = SETTINGS.uploads.maxBytes + 10_000;
const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** 28.01: passes one file to storage, which checks its type, size and contents. File names and contents must never be logged. */
export async function POST(request: Request) {
  if (!isPatientApplicationEnabled()) return new NextResponse(null, { status: 404 });
  const site = request.headers.get("sec-fetch-site");
  if ((site && site !== "same-origin") || !request.headers.get("content-type")?.startsWith("multipart/form-data")) {
    return reply({ ok: false, error: "This request isn’t allowed." }, 403);
  }
  // A missing length is fine: the file itself is measured below, and the host limits the request.
  const length = Number(request.headers.get("content-length"));
  if (length > MAX_BODY) return reply({ ok: false, error: TOO_LARGE }, 413);

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    file = null;
  }
  if (!(file instanceof File)) return reply({ ok: false, error: "The file could not be read." }, 400);

  const result = await getPatientApplicationStore().uploadFile({
    name: file.name.slice(-200),
    type: file.type,
    bytes: new Uint8Array(await file.arrayBuffer()),
  });
  return reply(result, result.ok ? 200 : 400);
}
