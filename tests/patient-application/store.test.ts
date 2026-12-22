import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/patient-application/draft/route";
import { isPatientApplicationEnabled } from "@/lib/patient-application/flag";
import { ALREADY_SENT } from "@/lib/patient-application/store";
import { MockPatientApplicationStore, normalizeResumeCode } from "@/lib/patient-application/store/mock";

afterEach(() => vi.unstubAllEnvs());

describe("on/off flag", () => {
  it("shows the form on a laptop and on Vercel previews, and hides it on the live site while storage is a demo", () => {
    expect(isPatientApplicationEnabled({})).toBe(true);
    expect(isPatientApplicationEnabled({ VERCEL_ENV: "development" })).toBe(true);
    expect(isPatientApplicationEnabled({ VERCEL_ENV: "preview" })).toBe(true);
    expect(isPatientApplicationEnabled({ VERCEL_ENV: "production" })).toBe(false);
  });
  it("runs in a production build on a preview", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(() => new MockPatientApplicationStore()).not.toThrow();
    expect(isPatientApplicationEnabled()).toBe(true);
  });
});

describe("demo storage", () => {
  const store = () => new MockPatientApplicationStore({});
  const submission = {
    submissionKey: "key-1", status: "submitted" as const, flags: [],
    data: { formVersion: "test", sections: [], answers: {} },
  };

  const save = async (s: MockPatientApplicationStore, input: Parameters<MockPatientApplicationStore["saveDraft"]>[0]) => {
    const saved = await s.saveDraft(input);
    if (saved === ALREADY_SENT) throw new Error("The draft was refused.");
    return saved;
  };

  it("refuses to run on the live site", () => {
    expect(() => new MockPatientApplicationStore({ VERCEL_ENV: "production" })).toThrow("must not run on the live site");
  });
  it("returns the first receipt when the same application is sent twice", async () => {
    const s = store();
    const first = await s.submit(submission);
    const second = await s.submit(submission);
    expect(first.reference).toMatch(/^DEMO-/);
    expect(second).toEqual({ ...first, duplicate: true });
  });
  it("saves, reopens and updates a draft under one code", async () => {
    const s = store();
    const { resumeCode } = await save(s, { answers: { a: "1" }, step: 2 });
    expect(await s.loadDraft(resumeCode.toLowerCase().replace(/-/g, " "))).toMatchObject({ answers: { a: "1" }, step: 2 });
    expect((await save(s, { answers: { a: "2" }, step: 3, resumeCode })).resumeCode).toBe(resumeCode);
    expect(await s.loadDraft(resumeCode)).toMatchObject({ answers: { a: "2" }, step: 3 });
    expect(await s.loadDraft("NOPE")).toBeNull();
  });
  it("does not let a visitor choose a code", async () => {
    expect((await save(store(), { answers: {}, step: 1, resumeCode: "AAAA-AAAA-AAAA" })).resumeCode).not.toBe("AAAA-AAAA-AAAA");
  });
  it("keeps two saved applications apart", async () => {
    const s = store();
    const one = await save(s, { answers: { a: "one" }, step: 2, submissionKey: "k1" });
    const two = await save(s, { answers: { a: "two" }, step: 5, submissionKey: "k2" });
    expect(two.resumeCode).not.toBe(one.resumeCode);
    await save(s, { answers: { a: "two again" }, step: 6, submissionKey: "k2", resumeCode: two.resumeCode });
    expect(await s.loadDraft(one.resumeCode)).toMatchObject({ answers: { a: "one" }, step: 2, submissionKey: "k1" });
    expect(await s.loadDraft(two.resumeCode)).toMatchObject({ answers: { a: "two again" }, step: 6, submissionKey: "k2" });
  });
  it("returns the same code when the first reply was lost and the patient saves again", async () => {
    const s = store();
    const first = await save(s, { answers: { a: "1" }, step: 1, submissionKey: "k1" });
    expect((await save(s, { answers: { a: "2" }, step: 1, submissionKey: "k1" })).resumeCode).toBe(first.resumeCode);
    // Without a key there is nothing to recognize it by.
    expect((await save(s, { answers: {}, step: 1 })).resumeCode).not.toBe((await save(s, { answers: {}, step: 1 })).resumeCode);
  });
  it("closes every draft of an application once it is sent, and only those", async () => {
    const s = store();
    const sent = await save(s, { answers: { a: "1" }, step: 9, submissionKey: "key-1" });
    const other = await save(s, { answers: { b: "1" }, step: 3, submissionKey: "k2" });
    await s.submit(submission);
    expect(await s.loadDraft(sent.resumeCode)).toBe(ALREADY_SENT);
    expect(await s.saveDraft({ answers: { a: "2" }, step: 9, submissionKey: "key-1", resumeCode: sent.resumeCode })).toBe(ALREADY_SENT);
    expect(await s.saveDraft({ answers: { a: "2" }, step: 9, submissionKey: "key-1" })).toBe(ALREADY_SENT);
    expect(await s.saveDraft({ answers: { a: "2" }, step: 9, submissionKey: "k3", resumeCode: sent.resumeCode })).toBe(ALREADY_SENT);
    expect(await s.loadDraft(other.resumeCode)).toMatchObject({ answers: { b: "1" } });
  });
  it("normalizes codes typed by hand", () => expect(normalizeResumeCode(" abcd efgh-jkmn ")).toBe("ABCD-EFGH-JKMN"));

  it("checks file type, size and contents", async () => {
    const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
    const up = (name: string, type: string, bytes: Uint8Array) => store().uploadFile({ name, type, bytes });
    expect(await up("scan.pdf", "application/pdf", pdf)).toMatchObject({ ok: true, size: 5 });
    expect(await up("scan.exe", "application/pdf", pdf)).toMatchObject({ ok: false });
    expect(await up("photo.png", "image/png", pdf)).toMatchObject({ ok: false });
    expect(await up("empty.pdf", "application/pdf", new Uint8Array())).toMatchObject({ ok: false });
    const big = new Uint8Array(10 * 1024 * 1024 + 1);
    big.set(pdf);
    expect(await up("big.pdf", "application/pdf", big)).toMatchObject({ ok: false });
  });
});

describe("draft endpoint", () => {
  const call = (body: unknown, headers: Record<string, string> = {}) =>
    POST(new Request("http://localhost/api/patient-application/draft", {
      method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body),
    }));

  it("does not exist on the live site", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect((await call({ action: "save", answers: {} })).status).toBe(404);
  });
  it("saves and loads only known questions, and never logs", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const spies = (["log", "info", "warn", "error"] as const).map((m) => vi.spyOn(console, m));
    const saved = await (await call({ action: "save", step: 2, answers: { "s03.reasons": ["neurological", "x"], evil: "x" } })).json();
    const loaded = await call({ action: "load", resumeCode: saved.resumeCode });
    expect(loaded.headers.get("cache-control")).toBe("no-store");
    expect(await loaded.json()).toEqual({ ok: true, step: 2, answers: { "s03.reasons": ["neurological"] } });
    for (const spy of spies) expect(spy).not.toHaveBeenCalled();
  });
  it("refuses other sites and unknown codes", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect((await call({ action: "save" }, { "sec-fetch-site": "cross-site" })).status).toBe(403);
    expect((await call({ action: "load", resumeCode: "NOPE" })).status).toBe(404);
    expect((await call("text")).status).toBe(400);
  });
});
