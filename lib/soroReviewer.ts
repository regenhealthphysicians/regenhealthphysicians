// Daily rotation of the "Medically reviewed by" reviewer for Soro articles.
// Pure functions, no imports, so the same file runs on the server (JSON-LD) and in the browser (byline).
//
// Rule: reviewer = REVIEWERS[ mod( whole days from ROTATION_EPOCH to the article's publish date, 3 ) ]
// The publish date is the calendar date in America/New_York of the article's isoDate (UTC timestamp from Soro).
// ROTATION_EPOCH (2026-12-09) maps to the first reviewer, then the order below repeats every 3 days.

export const ROTATION_TZ = "America/New_York";
export const ROTATION_EPOCH = "2026-12-09"; // index 0 = first reviewer

export type Reviewer = {
  id: string;
  name: string; // as shown, with honorific
  credentials: string; // after the name
  role: string;
  honorificPrefix?: string;
  honorificSuffix?: string;
  personName: string; // name without honorific/credentials, for JSON-LD
  photo: string;
  bioHref: string;
  bioIsDedicatedPage: boolean;
};

export const REVIEWERS: readonly Reviewer[] = [
  {
    id: "ajit-dhaliwal",
    name: "Dr. Ajit Dhaliwal",
    credentials: "MD, MBA",
    role: "Founder & CEO",
    honorificPrefix: "Dr.",
    honorificSuffix: "MD, MBA",
    personName: "Ajit Dhaliwal",
    photo: "/images/team/ajit-dhaliwal.webp",
    bioHref: "/physician/ajit-dhaliwal",
    bioIsDedicatedPage: true,
  },
  {
    id: "ravneet-dhaliwal",
    name: "Dr. Ravneet Dhaliwal",
    credentials: "MD",
    role: "Chief Medical Officer",
    honorificPrefix: "Dr.",
    honorificSuffix: "MD",
    personName: "Ravneet Dhaliwal",
    photo: "/images/team/ravneet-dhaliwal.webp",
    bioHref: "/about", // team page; no individual bio page exists yet
    bioIsDedicatedPage: false,
  },
  {
    id: "irene-kim",
    name: "Irene Kim",
    credentials: "PA-C",
    role: "Clinical Director",
    honorificSuffix: "PA-C",
    personName: "Irene Kim",
    photo: "/images/team/irene-kim.webp",
    bioHref: "/about", // team page; no individual bio page exists yet
    bioIsDedicatedPage: false,
  },
];

/** Calendar date (YYYY-MM-DD) of an instant in America/New_York. */
export function nyDate(input: string | number | Date): string | null {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ROTATION_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value;
  return get("year") + "-" + get("month") + "-" + get("day");
}

function dayNumber(ymd: string): number {
  const [y, m, d] = ymd.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}

/** Reviewer for a NY calendar date (YYYY-MM-DD). */
export function reviewerForDate(ymd: string): Reviewer {
  const days = dayNumber(ymd) - dayNumber(ROTATION_EPOCH);
  const idx = ((days % REVIEWERS.length) + REVIEWERS.length) % REVIEWERS.length;
  return REVIEWERS[idx];
}

/** Reviewer for an article's publish instant (Soro isoDate). Null if the date can't be parsed. */
export function reviewerForPublished(isoDate: string): Reviewer | null {
  const ymd = nyDate(isoDate);
  return ymd ? reviewerForDate(ymd) : null;
}
