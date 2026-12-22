import { PATIENT_APPLICATION_PATH, isPatientApplicationEnabled } from "@/lib/patient-application/flag";

const LABEL = "Apply Here";
/** The inline radius keeps the site's link animation script from treating this pill as a text link. */
const link = (className: string) =>
  `<a href="${PATIENT_APPLICATION_PATH}" class="${className}" data-apply-here="true" style="border-radius: 999px;">${LABEL}</a>`;

/** Mobile menu button. Empty while the application is off. */
export function applyHereDrawerHtml(): string {
  return isPatientApplicationEnabled() ? link("apply-here apply-here-drawer") : "";
}

/** Adds the button to the desktop header, next to "Book a consultation" (or the phone number where there is no Book button). */
export function injectApplyHereHeader(html: string): string {
  if (!isPatientApplicationEnabled()) return html;
  const start = html.indexOf("<header");
  const end = html.indexOf("</header>", start);
  if (start < 0 || end < 0) return html;
  const drawer = html.indexOf('<nav class="mobile-drawer"', start);
  const limit = drawer > 0 && drawer < end ? drawer : end;
  const desktop = html.slice(start, limit);

  const book = desktop.search(/<a\b[^>]*href="\/book"/);
  let at = book;
  if (at < 0) {
    const phone = /<a\b[^>]*href="tel:[^"]*"[\s\S]*?<\/a>/.exec(desktop);
    if (!phone) return html;
    at = phone.index + phone[0].length;
  }
  return html.slice(0, start + at) + link("apply-here apply-here-header") + html.slice(start + at);
}

/** Adds the button after the first "Book a consultation" button in the page body. */
export function injectApplyHereBody(html: string): string {
  if (!isPatientApplicationEnabled()) return html;
  const from = Math.max(0, html.indexOf("</header>"));
  const book = /<a\b[^>]*href="\/book"[^>]*border-radius: 999px[\s\S]*?<\/a>/.exec(html.slice(from));
  if (!book) return html;
  const at = from + book.index + book[0].length;
  return html.slice(0, at) + link("apply-here") + html.slice(at);
}
