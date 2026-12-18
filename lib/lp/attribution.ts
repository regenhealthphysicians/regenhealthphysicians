/**
 * First-touch attribution for the /joint funnel (and the memberships opt-in).
 *
 * Three layers so a paid click is not lost:
 *  1. proxy.ts sets a first-party `rh_attr` cookie on the server the moment a request arrives with campaign
 *     parameters (works even if the browser blocks JS storage, and survives redirects and closed tabs).
 *  2. The browser also keeps the set in sessionStorage and localStorage (30 days).
 *  3. /api/intake/contact merges the cookie under whatever the browser sent, so either source is enough.
 * Only campaign parameters, the landing path/URL and the external referrer origin are stored.
 * No contact details, no answers.
 */
export const ATTRIBUTION_STORAGE_KEY = "rh_joint_attribution_v1";
export const ATTRIBUTION_COOKIE = "rh_attr";
export const ATTRIBUTION_TTL_DAYS = 30;
export const ATTRIBUTION_PARAM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "msclkid",
] as const;
export type AttributionParamKey = (typeof ATTRIBUTION_PARAM_KEYS)[number];
export type Attribution = Partial<Record<AttributionParamKey, string>> & {
  landing_page?: string;
  /** Full first-landing URL including the query string (origin must be one of ours). */
  landing_url?: string;
  /** Origin of the external page that sent the visitor, e.g. https://www.google.com */
  referrer?: string;
};

const MAX_VALUE = 200;
const MAX_URL = 600;
const OUR_HOSTS = ["regenhealthny.com", "www.regenhealthny.com", "rhpny.com", "www.rhpny.com"];

/** Trim, drop control characters, cap length. Returns "" for anything unusable. */
export function cleanAttributionValue(value: unknown): string {
  if (typeof value !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, MAX_VALUE);
}

/** Landing page is stored as a path only (no host, no query string). */
export function cleanLandingPath(value: unknown): string {
  const text = cleanAttributionValue(value);
  return /^\/[A-Za-z0-9\-_/.]*$/.test(text) ? text : "";
}

function isOurHost(hostname: string): boolean {
  return OUR_HOSTS.includes(hostname) || (hostname.endsWith(".vercel.app") && hostname.includes("regenhealth-utah-20m"));
}

/** Full landing URL: only our own https hosts (and this project's preview hosts), no fragment, capped. */
export function cleanLandingUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  // eslint-disable-next-line no-control-regex
  const text = value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, MAX_URL * 2);
  try {
    const url = new URL(text);
    const local = url.hostname === "localhost" && url.protocol === "http:";
    if (!local && (url.protocol !== "https:" || !isOurHost(url.hostname))) return "";
    url.hash = "";
    return url.toString().slice(0, MAX_URL);
  } catch {
    return "";
  }
}

/** Referrer is reduced to its origin (https only). Never a path or query string. */
export function cleanReferrer(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  try {
    const url = new URL(value.trim().slice(0, 1000));
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    if (isOurHost(url.hostname) || url.hostname === "localhost") return "";
    return url.origin.slice(0, MAX_VALUE);
  } catch {
    return "";
  }
}

/** Sanitize an untrusted attribution object. Unknown keys are dropped. */
export function sanitizeAttribution(raw: unknown): Attribution {
  const out: Attribution = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const row = raw as Record<string, unknown>;
  for (const key of ATTRIBUTION_PARAM_KEYS) {
    const value = cleanAttributionValue(row[key]);
    if (value) out[key] = value;
  }
  const landing = cleanLandingPath(row.landing_page);
  if (landing) out.landing_page = landing;
  const landingUrl = cleanLandingUrl(row.landing_url);
  if (landingUrl) out.landing_url = landingUrl;
  const referrer = cleanReferrer(row.referrer);
  if (referrer) out.referrer = referrer;
  return out;
}

/** True when the attribution holds at least one campaign parameter. */
export function hasCampaignParams(a: Attribution): boolean {
  return ATTRIBUTION_PARAM_KEYS.some((key) => Boolean(a[key]));
}

/** Pull campaign parameters out of a query string. */
export function paramsFromSearch(search: URLSearchParams): Attribution {
  const fresh: Attribution = {};
  for (const key of ATTRIBUTION_PARAM_KEYS) {
    const value = cleanAttributionValue(search.get(key));
    if (value) fresh[key] = value;
  }
  return fresh;
}

/** `primary` wins field by field; `fallback` only fills what primary lacks. Both are sanitized. */
export function mergeAttribution(primary: unknown, fallback: unknown): Attribution {
  const a = sanitizeAttribution(primary);
  const b = sanitizeAttribution(fallback);
  // Campaign parameters travel as one set: never mix a click id from one visit with UTMs from another.
  const campaign = hasCampaignParams(a) ? a : hasCampaignParams(b) ? b : {};
  const out: Attribution = {};
  for (const key of ATTRIBUTION_PARAM_KEYS) if (campaign[key]) out[key] = campaign[key];
  const landing_page = a.landing_page || b.landing_page;
  const landing_url = campaign.landing_url || a.landing_url || b.landing_url;
  const referrer = campaign.referrer || a.referrer || b.referrer;
  if (landing_page) out.landing_page = landing_page;
  if (landing_url) out.landing_url = landing_url;
  if (referrer) out.referrer = referrer;
  return out;
}

type StoredEnvelope = { savedAt: number; data: Attribution };

function readStore(store: Storage | undefined, key: string): Attribution {
  try {
    const raw = store?.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    // localStorage entries are wrapped with a timestamp so they can expire; sessionStorage may hold either shape.
    if (parsed && typeof parsed === "object" && "data" in (parsed as object) && "savedAt" in (parsed as object)) {
      const env = parsed as StoredEnvelope;
      if (Date.now() - Number(env.savedAt) > ATTRIBUTION_TTL_DAYS * 86400000) return {};
      return sanitizeAttribution(env.data);
    }
    return sanitizeAttribution(parsed);
  } catch {
    return {};
  }
}

function safeStore(kind: "session" | "local"): Storage | undefined {
  try {
    return kind === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return undefined;
  }
}

export function readAttributionFrom(key: string): Attribution {
  if (typeof window === "undefined") return {};
  return mergeAttribution(readStore(safeStore("session"), key), readStore(safeStore("local"), key));
}

export function readAttribution(): Attribution {
  return readAttributionFrom(ATTRIBUTION_STORAGE_KEY);
}

/**
 * Call on every funnel page load. First landing wins for the landing page; a later visit that arrives with
 * fresh campaign parameters replaces the stored campaign set (last paid click).
 */
export function captureAttributionTo(key: string, defaultLanding: string): void {
  if (typeof window === "undefined") return;
  const stored = readAttributionFrom(key);
  const params = new URLSearchParams(window.location.search);
  const fresh = paramsFromSearch(params);
  const hasFresh = hasCampaignParams(fresh);
  const landing = stored.landing_page || cleanLandingPath(window.location.pathname) || defaultLanding;
  const here = cleanLandingUrl(window.location.href);
  const ref = cleanReferrer(document.referrer);
  let next: Attribution;
  if (hasFresh) {
    next = { ...fresh, landing_page: landing, landing_url: here || undefined, referrer: ref || stored.referrer };
  } else {
    next = { ...stored, landing_page: landing };
    if (!next.landing_url && here) next.landing_url = here;
    if (!next.referrer && ref) next.referrer = ref;
  }
  const clean = sanitizeAttribution(next);
  const body = JSON.stringify(clean);
  try {
    safeStore("session")?.setItem(key, body);
  } catch {
    /* storage unavailable: the cookie and the server merge still cover it */
  }
  try {
    safeStore("local")?.setItem(key, JSON.stringify({ savedAt: Date.now(), data: clean } satisfies StoredEnvelope));
  } catch {
    /* ignore */
  }
}

export function captureAttribution(): void {
  captureAttributionTo(ATTRIBUTION_STORAGE_KEY, "/joint");
}

/** Server side: parse the rh_attr cookie out of a Cookie header. */
export function attributionFromCookieHeader(header: string | null | undefined): Attribution {
  if (!header) return {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    if (part.slice(0, idx).trim() !== ATTRIBUTION_COOKIE) continue;
    try {
      return sanitizeAttribution(JSON.parse(decodeURIComponent(part.slice(idx + 1).trim())));
    } catch {
      return {};
    }
  }
  return {};
}
