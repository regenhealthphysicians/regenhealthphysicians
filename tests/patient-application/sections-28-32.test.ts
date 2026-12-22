import { EMPTY_FILE, TOO_LARGE, WRONG_CONTENTS } from "@/lib/patient-application/uploads";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as saveDraft } from "@/app/api/patient-application/draft/route";
import { POST as submit } from "@/app/api/patient-application/submit/route";
import { POST as upload } from "@/app/api/patient-application/upload/route";
import { PATIENT_FORM as form } from "@/lib/patient-application/config/form";
import { clinicToday, SETTINGS } from "@/lib/patient-application/config/settings";
import { validate } from "@/lib/patient-application/engine";
import { reviewSections } from "@/lib/patient-application/review";
import { getPatientApplicationStore } from "@/lib/patient-application/store";
import type { MockPatientApplicationStore } from "@/lib/patient-application/store/mock";
import { DISCUSS, type Answers } from "@/lib/patient-application/types";
import { ctx } from "./fixture";
import { adult, change, errors, field, flags, options, pdfLabels, shown } from "./helpers";

const ACKNOWLEDGMENTS = [
  "I confirm that the information provided is accurate and complete to the best of my knowledge.",
  "I understand that incomplete or inaccurate information may affect my medical evaluation.",
  "I understand that submitting this application does not guarantee eligibility for treatment.",
  "I understand that treatment recommendations must be made by a qualified physician following medical evaluation.",
  "I understand that certain regenerative medicine products offered by Regen Health Physicians are not FDA-approved for the proposed uses.",
  "I understand that treatments may involve risks, complications and limitations in clinical evidence.",
  "I understand that individual outcomes vary and that specific results cannot be guaranteed.",
  "I understand that patient testimonials may not reflect typical outcomes.",
  "I understand that additional medical records, diagnostic testing or specialist evaluations may be requested.",
  "I understand that treatment-specific informed consent must be completed separately before receiving treatment.",
  "I acknowledge that this application is not intended for medical emergencies.",
  "I have been provided access to the Regen Health Physicians Notice of Privacy Practices.",
];
/** Wording and order copied from the Patient Application PDF, pages 14–15. */
const PDF: Record<string, string[]> = {
  "28": ["Relevant medical documents", "If records are unavailable"],
  "29": [
    "Currently exploring treatment with other providers?", "Scheduling limitations?", "Will someone accompany you?",
    "Would you require travel assistance?", "Would you like payment option information?", "Would you like financing information?",
    "Additional concerns affecting ability to proceed?",
  ],
  "30": ["Anything else for the medical team to know?", "Questions for your Patient Advocate?", "Specific concerns regarding regenerative medicine?"],
  "31": ACKNOWLEDGMENTS,
  "32": ["Patient full legal name", "Authorized representative name, if applicable", "Relationship to patient", "Electronic signature", "Date signed"],
};
const acks: Answers = Object.fromEntries(form.sections.find((s) => s.number === "31")!.fields.map((f) => [f.id, true]));
const drawn = "drawn:M40 150L90 60L140 170L210 80M240 100L330 140";
const signed: Answers = { ...adult, ...acks, "s32.patientName": "Test Patient", "s32.signature": "Test Patient" };
const minor: Answers = {
  ...adult, ...acks, "s01.dob": "2015-05-01", "s06.name": "Test Guardian", "s06.relationship": "Mother", "s06.authority": "yes", "s32.patientName": "Test Patient",
};
const all = (a: Answers) => validate(form, a, ctx).map((e) => e.path);

describe("wording and order match the Patient Application PDF", () => {
  it.each(Object.keys(PDF))("section %s", (n) => expect(pdfLabels(n)).toEqual(PDF[n]));
  it("lists the PDF's documents and help options", () => {
    expect(options("s28.documents")).toEqual([
      "Physician consultation notes", "Official diagnosis documentation", "Recent laboratory results", "MRI reports", "CT scan reports", "X-ray reports",
      "Diagnostic imaging files", "Surgical reports", "Hospital discharge summaries", "Current medication list",
      "Previous regenerative treatment records", "Specialist evaluations", "Other supporting medical documentation",
    ]);
    expect(options("s28.unavailable")).toEqual([
      "I need assistance obtaining my medical records.",
      "I would prefer to discuss the required documentation with my Patient Advocate.",
      "I do not currently have supporting medical records.",
    ]);
  });
});

describe("sections 28–30", () => {
  it("28.01 opens an optional upload for each chosen kind of document", () => {
    expect([shown({ "s28.documents": ["mri-reports"] }, "s28.files.mri-reports"), shown({}, "s28.files.mri-reports")]).toEqual([true, false]);
    expect(errors({ ...adult, "s28.documents": ["mri-reports"] })).toEqual([]);
  });
  it("28.02, 28.03 and T06: missing records never block and create a task", () => {
    const a = { ...signed, "s05.records": "no", "s28.unavailable": ["assistance"] };
    expect(all(a)).toEqual([]);
    expect(flags(a)).toEqual(expect.arrayContaining(["05.02", "28.02", "28.03"]));
    expect(flags({ "s28.unavailable": ["none-available"] })).not.toContain("28.03");
  });
  it("29.01, 29.02 and 30.01 reach the right staff", () => {
    expect(shown({ "s29.scheduling": "yes" }, "s29.availability") && shown({ "s29.companion": "yes" }, "s29.companionNeeds")).toBe(true);
    for (const [id, flag] of [["scheduling", "29.01"], ["travel", "29.02-travel"], ["payment", "29.02-payment"], ["financing", "29.02-payment"]]) {
      expect(flags({ [`s29.${id}`]: "yes" })).toContain(flag);
    }
    for (const id of ["s29.concerns", "s30.anything", "s30.questions", "s30.regenerative"]) expect(flags({ [id]: "Text" })).toContain("30.01");
  });
});

describe("sections 31 and 32", () => {
  it("31.01 and 31.02 need every acknowledgment, and none starts ticked", () => {
    expect(all({ ...adult, "s32.patientName": "T" })).toEqual(Object.keys(acks));
    for (const id of Object.keys(acks)) {
      expect(all({ ...signed, [id]: undefined })).toEqual([id]);
      expect(shown({ ...signed, [id]: undefined }, "s32.signature")).toBe(false);
    }
    expect(change(signed, "s31.ack01", undefined).removed.map((r) => r.fieldId)).toEqual(["s32.signature"]);
  });
  it("32.01 needs a name and a signature from an adult patient", () => {
    expect(all(signed)).toEqual([]);
    expect(all({ ...signed, "s32.signature": undefined })).toEqual(["s32.signature"]);
    expect(all({ ...signed, "s32.patientName": undefined })).toEqual(["s32.patientName"]);
    expect(flags({ ...signed, "s32.signature": " test  patient" })).not.toContain("32.01-name");
    expect(flags({ ...signed, "s32.signature": "Someone Else" })).toContain("32.01-name");
  });
  it("32.02 and T05 never offer a signature to an unverified representative, whatever they answer", () => {
    const cases = [
      ...["yes", "no", "unsure"].map((v) => ({ ...minor, "s06.authority": v })),
      { ...minor, "s01.dob": "1980-05-01", "s01.representative": "yes" },
      { ...minor, "s01.dob": "1980-05-01", "s01.representative": "unsure" },
    ];
    for (const a of cases) {
      expect([shown(a, "s32.signature"), shown(a, "s32.date"), shown(a, "s32.representativeName")]).toEqual([false, false, false]);
      expect(all(a)).toEqual([]);
      expect(flags(a)).toContain("32.02");
    }
    expect(flags(signed)).not.toContain("32.02");
  });
  it("links to the Notice of Privacy Practices", () => expect(field("s31.ack12").notes![0].page?.href).toBe("/policies"));
});

it("the question before removing answers names only what this change removes", () => {
  const stale = { ...signed, "s17.ever": "no", "s17.type": "Hidden already" };
  const plan = change(stale, "s32.signature", undefined);
  expect(plan.removed).toEqual([]);
  expect(plan.next).not.toHaveProperty("s17.type");
});

it("the review shows every section with the patient's own words", () => {
  const a: Answers = {
    ...signed, "s03.reasons": ["joint-orthopedic"], "s09.areas": ["knee"], "s09.side.knee": "left", "s17.ever": "no", "s17.type": "Hidden", "s24.pregnant": DISCUSS,
    "s19.taking": "yes", "s19.medications": [{}, { "row.name": "Example", "row.dose": "Unknown" }],
  };
  const review = reviewSections(form, a, ctx, 10);
  expect(review.map((r) => r.section.number)).toEqual([...["01", "02", "03", "04", "05", "07", "08", "09"], ...Array.from({ length: 15 }, (_, i) => String(16 + i))]);
  const items = review.flatMap((r) => r.items);
  const lines = (id: string) => items.find((i) => i.id === id)?.lines;
  expect(items.find((i) => i.id === "s09.side.knee")).toMatchObject({ label: "Knee: Which side of your body is affected?", lines: ["Left"] });
  expect(lines("s01.dob")).toEqual(["May 1, 1980"]);
  expect(lines("s24.pregnant")).toEqual(["Discuss privately"]);
  expect(lines("s19.medications[0]")).toEqual(["Medication name: Example", "Dosage: Unknown"]);
  expect(JSON.stringify(items)).not.toContain("Hidden");
});

describe("endpoints", () => {
  beforeEach(() => vi.stubEnv("VERCEL_ENV", "preview"));
  afterEach(() => vi.unstubAllEnvs());
  let n = 0;
  const newKey = () => (++n).toString(16).padStart(32, "0");
  const request = (path: string, body: BodyInit, headers: Record<string, string>) => new Request(`http://localhost/api/patient-application/${path}`, { method: "POST", body, headers });
  const json = (path: string, body: unknown, headers = {}) => request(path, JSON.stringify(body), { "content-type": "application/json", ...headers });
  const post = async (submissionKey: string, answers: Answers) => {
    const res = await submit(json("submit", { submissionKey, answers }));
    return { status: res.status, body: await res.json() };
  };
  const stored = (key: string) => (getPatientApplicationStore() as MockPatientApplicationStore).versionsOf(key);

  it("32.03 accepts a complete application, stamps the date and never returns flags or logs", async () => {
    const spies = (["log", "info", "warn", "error"] as const).map((m) => vi.spyOn(console, m));
    const key = newKey();
    const { status, body } = await post(key, { ...signed, "s32.date": "1999-01-01", "s28.unavailable": ["assistance"] });
    expect(status).toBe(200);
    expect(Object.keys(body).sort()).toEqual(["ok", "receivedAt", "reference", "status", "version"]);
    expect(body).toMatchObject({ status: "submitted", version: 1 });
    const [first] = stored(key);
    expect(first.input.data.answers["s32.date"]).toBe(clinicToday());
    expect(first.input.flags.map((f) => f.id)).toContain("28.02");
    for (const spy of spies) expect(spy).not.toHaveBeenCalled();
  });
  it("G08 and T08: refuses missing boxes and an invalid phone, naming each field, and stores nothing", async () => {
    const key = newKey();
    const { status, body } = await post(key, { ...signed, "s31.ack03": undefined, "s01.contactMethod": "phone", "s01.primaryPhone": "123" });
    expect(status).toBe(422);
    expect(body.errors.map((e: { path: string }) => e.path)).toEqual(["s01.primaryPhone", "s31.ack03"]);
    expect(stored(key)).toEqual([]);
  });
  it("T08: the same application sent twice, even at the same moment, is stored once", async () => {
    const key = newKey();
    const [a, b] = await Promise.all([post(key, signed), post(key, signed)]);
    expect(a.body.reference).toBe(b.body.reference);
    expect(stored(key)).toHaveLength(1);
  });
  it("32.04 keeps the original and stores an edit as a new version", async () => {
    const key = newKey();
    const first = await post(key, signed);
    const second = await post(key, { ...signed, "s30.anything": "Changed" });
    expect(second.body).toMatchObject({ reference: first.body.reference, version: 2 });
    const versions = stored(key);
    expect(versions.map((v) => v.input.data.answers["s30.anything"])).toEqual([undefined, "Changed"]);
    expect(versions.map((v) => v.input.flags.some((f) => f.id === "32.04"))).toEqual([false, true]);
  });
  it("T05: stores a representative's application as pending, without any signature", async () => {
    const key = newKey();
    const { body } = await post(key, { ...minor, "s32.signature": "Forged", "s32.representativeName": "Forged" });
    expect(body.status).toBe("pending-staff-verification");
    expect(Object.keys(stored(key)[0].input.data.answers).filter((k) => k.startsWith("s32"))).toEqual(["s32.patientName"]);
  });
  it("leaves out hidden answers", async () => {
    const key = newKey();
    await post(key, { ...signed, "s17.ever": "no", "s17.type": "Hidden" });
    expect(JSON.stringify(stored(key))).not.toContain("Hidden");
  });
  it("refuses other sites, bad keys and everything on the live site", async () => {
    expect((await submit(json("submit", {}, { "sec-fetch-site": "cross-site" }))).status).toBe(403);
    expect((await post("short", signed)).status).toBe(400);
    vi.stubEnv("VERCEL_ENV", "production");
    expect((await submit(json("submit", {}))).status).toBe(404);
    expect((await upload(request("upload", "x", {}))).status).toBe(404);
  });
  const draft = async (body: object) => {
    const res = await saveDraft(json("draft", body));
    return { status: res.status, body: await res.json() };
  };
  it("a draft brings back its step, answers, repeated rows, file names and drawn signature", async () => {
    const submissionKey = newKey();
    const answers: Answers = {
      ...signed, "s32.signature": drawn,
      "s19.taking": "yes", "s19.medications": [{ "row.name": "One", "row.dose": "5 mg" }, { "row.name": "Two", "row.dose": "Unknown" }],
      "s28.documents": ["mri-reports"], "s28.files.mri-reports": [{ "file.id": "x", "file.name": "Knie Ünal 膝.pdf", "file.size": "1200" }],
    };
    const saved = await draft({ action: "save", step: 6, answers, submissionKey });
    expect(await draft({ action: "load", resumeCode: saved.body.resumeCode })).toEqual({ status: 200, body: { ok: true, step: 6, answers, submissionKey } });
  });
  it("a sent application can't be reopened or saved as a draft, but can still be corrected", async () => {
    const submissionKey = newKey();
    const { resumeCode } = (await draft({ action: "save", step: 10, answers: signed, submissionKey })).body;
    const first = await post(submissionKey, signed);
    for (const body of [{ action: "load", resumeCode }, { action: "save", step: 1, answers: signed, submissionKey, resumeCode }, { action: "save", step: 1, answers: signed, submissionKey }]) {
      const refused = await draft(body);
      expect(refused.status).toBe(409);
      expect(Object.keys(refused.body)).toEqual(["ok", "error"]);
      expect(refused.body.error).toContain("already been sent");
    }
    expect((await post(submissionKey, { ...signed, "s30.anything": "Corrected" })).body).toMatchObject({ reference: first.body.reference, version: 2 });
  });
  it("a refused application stays open as a draft", async () => {
    const submissionKey = newKey();
    const { resumeCode } = (await draft({ action: "save", step: 10, answers: adult, submissionKey })).body;
    expect((await post(submissionKey, adult)).status).toBe(422);
    expect((await draft({ action: "load", resumeCode })).status).toBe(200);
  });
  it("accepts a drawn signature, stores it unchanged and refuses a damaged one", async () => {
    const key = newKey();
    expect((await post(key, { ...signed, "s32.signature": drawn })).status).toBe(200);
    expect(stored(key)[0].input.data.answers["s32.signature"]).toBe(drawn);
    for (const bad of ["drawn:", "drawn:M1 1L2 2", "drawn:M0 0L400 0<script>", `drawn:M0 0${"L400 0L0 0".repeat(2000)}`]) {
      expect((await post(newKey(), { ...signed, "s32.signature": bad })).body.errors.map((e: { path: string }) => e.path), bad.slice(0, 30)).toEqual(["s32.signature"]);
    }
  });
  it("28.02 and 28.03: missing records never block, with or without a help option", async () => {
    const none = { ...signed, "s05.records": "no", "s28.documents": ["mri-reports", "ct-scan-reports"] };
    expect((await post(newKey(), none)).status).toBe(200);
    for (const { value } of field("s28.unavailable").options!) expect((await post(newKey(), { ...none, "s28.unavailable": [value] })).status, value).toBe(200);
  });
  it("28.01 checks an upload and returns only its reference, name and size", async () => {
    const sendFile = async (name: string, type: string, bytes: Uint8Array<ArrayBuffer>) => {
      const body = new FormData();
      body.set("file", new File([bytes], name, { type }));
      const encoded = new Response(body);
      const buffer = await encoded.arrayBuffer();
      const res = await upload(request("upload", buffer, { "content-type": encoded.headers.get("content-type")!, "content-length": String(buffer.byteLength) }));
      return { status: res.status, body: await res.json() };
    };
    const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
    const good = await sendFile("scan.pdf", "application/pdf", pdf);
    expect(good.status).toBe(200);
    expect(Object.keys(good.body).sort()).toEqual(["fileId", "name", "ok", "size"]);
    expect((await sendFile("scan.exe", "application/x-msdownload", pdf)).status).toBe(400);
    expect((await sendFile("photo.JPG", "", new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).status).toBe(200);
    expect((await sendFile("empty.pdf", "application/pdf", new Uint8Array())).body).toEqual({ ok: false, error: EMPTY_FILE });
    expect((await sendFile("renamed.pdf", "application/pdf", new Uint8Array([1, 2, 3, 4, 5]))).body).toEqual({ ok: false, error: WRONG_CONTENTS });
    const { maxBytes } = SETTINGS.uploads;
    const sized = (n: number) => { const b = new Uint8Array(n); b.set(pdf); return b; };
    expect((await sendFile("limit.pdf", "application/pdf", sized(maxBytes))).body).toMatchObject({ ok: true, size: maxBytes });
    expect((await sendFile("over.pdf", "application/pdf", sized(maxBytes + 1))).body).toEqual({ ok: false, error: TOO_LARGE });
    expect((await sendFile("big.pdf", "application/pdf", sized(maxBytes + 20_000))).body).toEqual({ ok: false, error: TOO_LARGE });
  });
});
