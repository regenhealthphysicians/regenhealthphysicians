import { SOCIAL_PROFILES } from "./site";

/** Monochrome outline icons (currentColor) so they follow the footer link colour. */
const ICON_PATHS: Record<string, string> = {
  instagram:
    '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor"/>',
  linkedin:
    '<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.6 10.2v6.3M7.6 7.4v.1M11.2 16.5v-6.3m0 2.6c0-1.5 1-2.6 2.5-2.6s2.4 1 2.4 2.7v3.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
};

export const SOCIAL_ICON_PATHS = ICON_PATHS;

/** Server-rendered footer social links (artifact pages). Styling lives in globals.css (.footer-social). */
export function footerSocialHtml(): string {
  const links = SOCIAL_PROFILES.map(
    (p) =>
      `<a href="${p.href}" target="_blank" rel="noopener noreferrer me" aria-label="Regen Health Physicians on ${p.label} (opens in a new tab)"><svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24">${ICON_PATHS[p.id]}</svg></a>`,
  ).join("");
  return `<div class="footer-social" data-footer-social="true">${links}</div>`;
}

/** Insert the social row straight after the footer address block. No-op if already present or no address found. */
export function injectFooterSocial(html: string): string {
  if (html.includes("data-footer-social")) return html;
  const start = html.lastIndexOf("<footer");
  if (start < 0) return html;
  const marker = html.indexOf("New York, NY 10022", start);
  if (marker < 0) return html;
  const close = html.indexOf("</p>", marker);
  if (close < 0) return html;
  const at = close + "</p>".length;
  return html.slice(0, at) + footerSocialHtml() + html.slice(at);
}
