import fs from "node:fs";
import path from "node:path";
import { normalizeArtifactHtml } from "@/lib/optimizeHtmlImages";
import { applyGroupedHeaderNav } from "@/lib/headerNav";
import { injectFooterSocial } from "@/lib/footerSocial";

const PROGRAM_CONTENTS = "5 million MUSE cells, 20 million MSCs and billions of exosomes";

/** Jan 2027: the old 20M program is now the MUSE Combo Program. Research mentions of 20 million cells are left alone. */
export function applyProgramNames(html: string): string {
  return html
    .replace(/\b20M (?:program|MUSE infusion)\b/gi, "MUSE Combo Program")
    .replace(/\b20 million cells by (outpatient )?IV infusion/g, `${PROGRAM_CONTENTS} by $1IV infusion`)
    .replace(/\bIV infusion of 20 million cells\b/g, `IV infusion of ${PROGRAM_CONTENTS}`);
}

export function loadRawArtifactHtml(file: string): string {
  const fp = path.join(process.cwd(), "content/pages", `${file}.html`);
  return applyProgramNames(injectFooterSocial(applyGroupedHeaderNav(fs.readFileSync(fp, "utf8"))));
}

export function loadArtifactHtml(file: string): string {
  return normalizeArtifactHtml(loadRawArtifactHtml(file));
}

export function extractArtifactHeader(html: string): string {
  const match = html.match(/<header[\s\S]*?<\/header>/i);
  return match ? match[0] : "";
}

export function extractArtifactFooter(html: string): string {
  const match = html.match(/<footer[\s\S]*?<\/footer>/i);
  return match ? match[0] : "";
}
