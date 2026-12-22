import fs from "node:fs";
import path from "node:path";
import { normalizeArtifactHtml } from "@/lib/optimizeHtmlImages";
import { applyGroupedHeaderNav } from "@/lib/headerNav";
import { injectFooterSocial } from "@/lib/footerSocial";
import { injectApplyHereHeader } from "@/lib/applyHere";

export function loadRawArtifactHtml(file: string): string {
  const fp = path.join(process.cwd(), "content/pages", `${file}.html`);
  return injectFooterSocial(injectApplyHereHeader(applyGroupedHeaderNav(fs.readFileSync(fp, "utf8"))));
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
