/**
 * Lead conversion events (client side only).
 *
 * Google Ads tag for the site: AW-18546793062, Regen Health Physicians account 5175039045
 * (Will, Dec 9 2026: every tag comes from the account we have access to).
 * ADS_LEAD_SEND_TO: existing conversion action "Lead Form Submissions" (7902210360).
 * It is sent only for the /private-consult form (lead_type private_consult), once per submit.
 */
export const ADS_ACCOUNT_ID = "AW-18546793062";
export const ADS_LEAD_SEND_TO = "AW-18546793062/sqCdCLjSiLgdEOa05otF";

export type LeadKind = "book_request" | "contact" | "newsletter" | "partner" | "chat" | "joint_muse" | "private_consult";

type Gtag = (...args: unknown[]) => void;
type W = Window & { dataLayer?: unknown[]; gtag?: Gtag };

function ensureGtag(): Gtag {
  const w = window as W;
  w.dataLayer = w.dataLayer || [];
  if (!w.gtag) {
    // gtag.js reads Arguments objects from the dataLayer, not arrays.
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      (w.dataLayer as unknown[]).push(arguments);
    };
  }
  return w.gtag;
}

const FIRED_PREFIX = "rhpny_lead_fired_";

/** Fire GA4 generate_lead and the Ads conversion once per lead kind per browser session. */
export function trackLead(kind: LeadKind, opts: { dedupe?: boolean } = {}): void {
  if (typeof window === "undefined") return;
  try {
    if (opts.dedupe && window.sessionStorage.getItem(FIRED_PREFIX + kind)) return;
    window.sessionStorage.setItem(FIRED_PREFIX + kind, String(Date.now()));
  } catch {
    /* storage can be blocked; still fire */
  }
  const gtag = ensureGtag();
  gtag("event", "generate_lead", {
    lead_type: kind,
    page_path: window.location.pathname,
  });
  if (ADS_LEAD_SEND_TO && kind === "private_consult") gtag("event", "conversion", { send_to: ADS_LEAD_SEND_TO });
}
