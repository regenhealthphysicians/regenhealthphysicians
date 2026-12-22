import { describe, expect, it } from "vitest";
import { SETTINGS } from "@/lib/patient-application/config/settings";
import { PATIENT_FORM as form } from "@/lib/patient-application/config/form";
import { sanitizeAnswers } from "@/lib/patient-application/engine";
import { describe as inWords } from "@/lib/patient-application/review";
import { ACCEPT, checkFile, EMPTY_FILE, fileSize, TOO_LARGE, WRONG_CONTENTS, WRONG_TYPE } from "@/lib/patient-application/uploads";
import { field } from "./helpers";

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
const check = (name: string, type: string, head: Uint8Array, size = 1000) => checkFile({ name, type, size }, head);

describe("file checks shared by the browser and the server", () => {
  it("accepts each allowed type, in any letter case", () => {
    expect(check("a.pdf", "application/pdf", PDF)).toBeNull();
    expect(check("a.b.JPG", "image/jpeg", JPG)).toBeNull();
    expect(check("a.jpeg", "image/jpeg", JPG)).toBeNull();
    expect(check("a.png", "image/png", PNG)).toBeNull();
  });
  it("accepts a file whose type the phone did not name, if its contents agree", () => {
    expect(check("a.pdf", "", PDF)).toBeNull();
    expect(check("a.pdf", "application/octet-stream", PDF)).toBeNull();
    expect(check("a.pdf", "", JPG)).toBe(WRONG_CONTENTS);
  });
  it("accepts a PDF with other bytes before its header, but not an image", () => {
    expect(check("a.pdf", "application/pdf", new Uint8Array([0xef, 0xbb, 0xbf, ...PDF]))).toBeNull();
    expect(check("a.png", "image/png", new Uint8Array([0, ...PNG]))).toBe(WRONG_CONTENTS);
  });
  it("refuses other types, mismatches, empty and large files, each with its own message", () => {
    for (const name of ["a.heic", "a.docx", "a.pdf.exe", "pdf", "a"]) expect(check(name, "", PDF), name).toBe(WRONG_TYPE);
    expect(check("a.pdf", "image/png", PDF)).toBe(WRONG_TYPE);
    expect(check("a.pdf", "application/pdf", new Uint8Array(), 0)).toBe(EMPTY_FILE);
    expect(check("a.pdf", "application/pdf", new Uint8Array([0x25]))).toBe(WRONG_CONTENTS);
    expect(check("a.pdf", "application/pdf", PDF, SETTINGS.uploads.maxBytes)).toBeNull();
    expect(check("a.pdf", "application/pdf", PDF, SETTINGS.uploads.maxBytes + 1)).toBe(TOO_LARGE);
  });
  it("offers every allowed type in the file picker", () => expect(ACCEPT).toBe("application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"));
  it("fits within Vercel's 4.5 MB request limit", () => expect(SETTINGS.uploads.maxBytes).toBeLessThan(4_500_000 - 10_000));
});

it("shows file names and sizes on the review", () => {
  expect(fileSize(1)).toBe("1 KB");
  expect(inWords(field("s28.files.mri-reports"), [{ "file.id": "x", "file.name": "scan.pdf", "file.size": "2400000" }])).toEqual(["scan.pdf (2.4 MB)"]);
});

it("keeps only the allowed number of files, and only their id, name and size", () => {
  const file = { "file.id": "x", "file.name": "a.pdf", "file.size": "1", contents: "secret" };
  const kept = sanitizeAnswers(form, { "s28.files.mri-reports": Array(50).fill(file) })["s28.files.mri-reports"] as object[];
  expect(kept).toHaveLength(SETTINGS.uploads.maxFiles);
  expect(Object.keys(kept[0])).toEqual(["file.id", "file.name", "file.size"]);
});

it("no upload question is ever required", () => {
  for (const { field: f } of form.fields.values()) if (f.type === "files") expect([f.required, f.id], f.id).toEqual([undefined, f.id]);
});
