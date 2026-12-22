import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SETTINGS } from "@/lib/patient-application/config/settings";
import { ALWAYS_NOINDEX } from "@/lib/site";

const root = path.resolve(__dirname, "../..");

/** Every project file reachable by import from an entry file. */
function reachable(entry: string, seen = new Set<string>()): Set<string> {
  const file = [entry, `${entry}.ts`, `${entry}.tsx`, `${entry}/index.ts`].find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file || seen.has(file)) return seen;
  seen.add(file);
  if (!/\.tsx?$/.test(file)) return seen;
  for (const m of fs.readFileSync(file, "utf8").matchAll(/(?:from|import)\s*\(?\s*"([^"]+)"/g)) {
    if (m[1].startsWith("@/")) reachable(path.join(root, m[1].slice(2)), seen);
    else if (m[1].startsWith(".")) reachable(path.resolve(path.dirname(file), m[1]), seen);
  }
  return seen;
}
const names = (entry: string) => [...reachable(path.join(root, entry))].map((f) => path.relative(root, f));

describe("what the patient application page may load", () => {
  const page = [...names("app/(application)/layout.tsx"), ...names("app/(application)/patient-application/page.tsx")];

  it("follows imports", () => expect(page).toContain("lib/patient-application/engine.ts"));
  it("never includes tracking, chat, newsletter or the site layout", () => {
    expect(page.filter((f) => /Tracking|ChatWidget|ChatQualifier|Newsletter|DeferredClients|analytics|highlevel|\(site\)/.test(f))).toEqual([]);
  });
  it("never sends review flags or the storage code to the browser", () => {
    const client = names("components/patient-application/PatientApplication.tsx");
    expect(client.filter((f) => /config\/flags|\/store\//.test(f))).toEqual([]);
  });
  it("never uses browser storage, cookies, the console or a URL for answers", () => {
    for (const f of page.filter((f) => /patient-application/.test(f))) {
      expect(fs.readFileSync(path.join(root, f), "utf8"), f).not.toMatch(
        /localStorage|sessionStorage|document\.cookie|indexedDB|console\.|searchParams|replaceState|dataLayer/,
      );
    }
  });
  it("puts nothing but the step number and load time in browser history", () => {
    const calls = page
      .filter((f) => /patient-application/.test(f))
      .flatMap((f) => fs.readFileSync(path.join(root, f), "utf8").match(/pushState\(.*/g) ?? []);
    expect(calls).toEqual(['pushState({ paStep: step, paLoad: performance.timeOrigin }, "");']);
  });
});

it("keeps the page out of search engines", () => expect(ALWAYS_NOINDEX.has("/patient-application")).toBe(true));

it("shows no draft or build notes to patients", () => {
  const files = [...names("app/(application)/patient-application/page.tsx")].filter((f) => /patient-application/.test(f));
  for (const f of files) {
    const visible = fs.readFileSync(path.join(root, f), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
    expect(visible, f).not.toMatch(/DRAFT|pending clinic approval|build phase|do not enter real/);
  }
});

it("uses the text message consent of the site's existing forms, word for word", () => {
  const existing = fs.readFileSync(path.join(root, "components/TypeformFlow.tsx"), "utf8").replace(/&amp;/g, "&").replace(/\s+/g, " ");
  expect(existing).toContain(SETTINGS.smsConsent);
});

it("never decides in the browser whether the form is shown, because VERCEL_ENV doesn't exist there", () => {
  const walk = (dir: string): string[] => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const client = [...walk("app"), ...walk("components")].filter((f) => /\.tsx?$/.test(f) && /^\s*"use client"/.test(fs.readFileSync(path.join(root, f), "utf8")));
  expect(client.length).toBeGreaterThan(5);
  for (const f of client) expect(names(f), f).not.toContain("lib/patient-application/flag.ts");
});
