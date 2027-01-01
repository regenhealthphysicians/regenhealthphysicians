import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { journalCoverFor } from "./journalCovers";
import { absoluteUrl } from "./site";
import { BLOG_CATEGORIES, categorySlugFor } from "./categories";
import { blogImageUrl } from "./blogImages";

const BLOG_DIR = path.join(process.cwd(), "content/blog");

export type BlogFaq = { question: string; answer: string };

export type BlogPost = {
  slug: string;
  title: string;
  /** YYYY-MM-DD (publication day). */
  date: string;
  /** Full ISO-8601 timestamps for schema/OG/sitemap. */
  datePublished: string;
  dateModified: string;
  /** Original article image (downloaded, WebP) used in the article header. */
  heroImage: string;
  author: string;
  category: string;
  categorySlug: string | null;
  description: string;
  canonical: string;
  featuredImage: string;
  flags: string;
  content: string;
  readingTime: number;
  wordCount: number;
};

export type BlogCard = Omit<BlogPost, "content" | "flags">;

/** Posts that were Utah-clinic specific. They 301 to /locations/new-york (see next.config) and are not listed. */
export const RETIRED_SLUGS = new Set([
  "regenerative-medicine-salt-lake-city-utah-rhpny",
  "rhpny-salt-lake-city-regenerative-medicine-utah",
]);

/** Legacy in-body links from the old site, mapped to their final URL (avoids redirect hops and 404s). */
const LEGACY_LINKS: Record<string, string> = {
  "/aesthetics": "/care/skin-and-aesthetics",
  "/peptides": "/treatments/peptide-therapy",
  "/longevity-program": "/care/longevity",
  "/precision-hair-restoration-for-men-and-women": "/care/hair-restoration",
  "/joint-back-orthopedic": "/care/joints-and-pain",
  "/regenerative-medicine-for-joint-back-and-shoulder-pain": "/care/joints-and-pain",
  "/mens-sexual-health": "/care/sexual-health",
  "/womens-sexual-health": "/care/sexual-health",
  "/locations/salt-lake-city": "/locations/new-york",
  "/hormone-optimization": "/care/longevity",
  "/hormone-optimization-for-men-and-women": "/care/longevity",
  "/longevity-wellness": "/care/longevity",
  "/sleep-optimization-longevity-nyc-most-powerful-anti-aging-tool":
    "/blog/sleep-optimization-longevity-nyc-most-powerful-anti-aging-tool",
  "/contact": "/locations/new-york",
};

export function normalizeLinks(md: string): string {
  return md.replace(/\]\((https?:\/\/(?:www\.)?(?:rhpny\.com|regenhealthny\.com))?(\/[^)\s]*)?\)/g, (m, host, p) => {
    if (!host && !p) return m;
    let path = (p || "/").replace(/\/$/, "") || "/";
    const hash = path.includes("#") ? path.slice(path.indexOf("#")) : "";
    path = path.replace(/#.*$/, "");
    if (!host && !LEGACY_LINKS[path] && !path.startsWith("/blog/")) return m;
    if (LEGACY_LINKS[path]) path = LEGACY_LINKS[path];
    const retired = path.match(/^\/blog\/([^/]+)$/);
    if (retired && RETIRED_SLUGS.has(retired[1])) path = "/locations/new-york";
    return `](${path}${hash})`;
  });
}

function toIso(v: unknown): string {
  if (!v) return "";
  if (v instanceof Date) return isNaN(v.getTime()) ? "" : v.toISOString();
  const d = new Date(String(v));
  return isNaN(d.getTime()) ? "" : d.toISOString();
}

const DATE_FMT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** "Jun 27, 2026" from YYYY-MM-DD or ISO. */
export function formatDate(value: string): string {
  if (!value) return "";
  const d = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return isNaN(d.getTime()) ? "" : DATE_FMT.format(d);
}

function countWords(md: string): number {
  return md.replace(/[#>*_`\[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
}

/**
 * Meta descriptions were exported cut at 160 characters, often mid-word ("...and monitori").
 * End on a full sentence or a whole word, and drop the retired Salt Lake City mention.
 */
export function tidyDescription(raw: string): string {
  let d = raw
    .replace(/\s*(?:,|and|&)\s*Salt Lake City(?:,?\s*(?:Utah|UT))?/gi, "")
    // The export also cut some descriptions inside the phrase ("... NYC and Salt Lake Ci").
    .replace(/\s*(?:,|and|&)\s*Salt(?:\s+Lake(?:\s+C(?:i(?:ty?)?)?)?)?\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!d || /[.!?)"”]$/.test(d)) return d;
  if (d.length < 150) return d;
  const sentenceEnd = Math.max(d.lastIndexOf(". "), d.lastIndexOf("? "), d.lastIndexOf("! "));
  if (sentenceEnd >= 90) return d.slice(0, sentenceEnd + 1);
  const cut = d.lastIndexOf(" ", 156);
  return `${d.slice(0, cut > 0 ? cut : 156).replace(/[\s,;:–—-]+$/, "")}…`;
}

const FOUNDER_NAME =
  /((?:Dr\.\s+(?:Ajit(?:pal)?\s+)?|Ajit(?:pal)?\s+)Dhaliwal(?:,\s*M\.?D\.?)?(?:,\s*MBA)?)(\s+and\s+(?:our|the|his)\s+(?:[A-Za-z]+\s+){0,3}team)?(['’]s)?/g;
/** Mentions that stay on the founder: authorship, explaining a topic, and founding the practice. */
const FOUNDER_KEEP_AFTER =
  /^(?:\s+at\s+(?:RHPNY|Regen Health Physicians)(?:\s+NYC)?)?\s+(?:explains|explores|has built a practice|built the practice|is the founder|reviews the TRAVERSE)|^(?:\s+training and clinical experience|, Regen Health|: The Founder)/;
const FOUNDER_KEEP_BEFORE =
  /(?:founded|written|authored|reviewed|explained)\s+by\s+(?:\*\*)?$|\b(?:schedule from|therapy\. From)\s+$/i;
const PLURAL_VERB =
  /^(?:\s+at\s+[^,.]{3,40})?\s+(?:help|specialize|see|offer|treat|evaluate|work|provide|use|take|approach|combine|design|develop|assess|focus|believe|review|have|are|guide|build|integrate)\b/;
const FOUNDER_PHRASES: [RegExp, string][] = [
  [/combines board certification with specialized training/g, "has specialized training"],
  [/has evaluated and treated hundreds of men/g, "evaluates and treats men"],
  [/: The Physician Behind RHPNY/g, ": The Founder Behind RHPNY"],
  [/Dhaliwal is a physician specializing in/g, "Dhaliwal is the founder of Regen Health Physicians, with a focus on"],
  [/He is meticulous about/g, "We are meticulous about"],
  [/the way he evaluates/g, "the way we evaluate"],
  [/will explain his clinical assessment/g, "will explain the clinical assessment"],
  [/ — he assesses the/g, " — we assess the"],
  [/ — he develops a strategy/g, " — we develop a strategy"],
  [/center of his integrative approach/g, "center of our integrative approach"],
  [/Dhaliwal, MD, evaluates/g, "Dhaliwal evaluates"],
];

/** Patient care is described as the clinical team's work. The founder stays named as author and founder. */
export function teamVoice(text: string): string {
  if (!/Dhaliwal/.test(text)) return text;
  let out = text;
  for (const [from, to] of FOUNDER_PHRASES) out = out.replace(from, to);
  out = out.replace(
    FOUNDER_NAME,
    (match: string, _name: string, team: string | undefined, possessive: string | undefined, offset: number, all: string) => {
      const before = all.slice(Math.max(0, offset - 40), offset);
      const after = all.slice(offset + match.length, offset + match.length + 70);
      if (!team && (FOUNDER_KEEP_AFTER.test(after) || FOUNDER_KEEP_BEFORE.test(before))) return match;
      const first = offset === 0 || /(?:[.!?:]\s+|\n\s*|#\s+|[-*]\s+|\*\*|\d\.\s+)$/.test(before);
      const who = team && PLURAL_VERB.test(after) ? "clinicians" : "clinical team";
      return (first ? "Our " : "our ") + who + (possessive || "");
    },
  );
  return out
    .replace(/(our clinical team) or a member of our (?:clinical )?team/gi, "$1")
    .replace(/(['’]s) our (clinical team|clinicians)/g, "$1 $2");
}

function readPost(file: string): BlogPost {
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const slug = String(data.slug || file.replace(/\.md$/, ""));
  const title = String(data.title || slug);
  const category = String(data.category || "");
  const categorySlug = categorySlugFor(category, title, slug);
  const words = countWords(content);
  const datePublished = toIso(data.date_published) || toIso(data.date);
  const dateModified = toIso(data.date_modified) || datePublished;
  const local = String(data.featured_image_local || "");
  return {
    slug,
    title,
    date: datePublished.slice(0, 10),
    datePublished,
    dateModified,
    heroImage: local ? blogImageUrl(local) : "",
    author: String(data.author || "RHPNY"),
    category,
    categorySlug,
    description: teamVoice(tidyDescription(String(data.meta_description || ""))),
    canonical: absoluteUrl(`/blog/${slug}`),
    featuredImage: journalCoverFor(slug, title, categorySlug),
    flags: String(data.article_flags || data.flags || ""),
    content: teamVoice(normalizeLinks(content)),
    wordCount: words,
    readingTime: Math.max(1, Math.round(words / 200)),
  };
}

function toCard(p: BlogPost): BlogCard {
  const { content, flags, ...card } = p;
  return card;
}

let cache: BlogPost[] | null = null;


/** Title tag only. Visible H1 and BlogPosting headline stay on the original title. */
const DANGLE_LAST = new Set(
  "every how what why when and or the for to with of a an in on at from by as than into about over under your our this these that those may can is are be vs versus without during during before after most more just also via who whom whose which if whether their its plus including but not nor so yet than whether regenerative integrative traditional clinical medical functional natural comprehensive cellular biological hormonal immune peptide cognitive aesthetic investigational emerging preventive personalized powerful practical cardiorespiratory".split(
    " ",
  ),
);

const COMPLETE_IDIOMS = new Set(
  [
    "what works",
    "what to expect",
    "what it measures",
    "why it matters",
    "who benefits",
    "how they work",
    "how it differs",
    "how it works",
  ],
);

function normTitle(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

function stripEndPunct(s: string): string {
  return s.replace(/[?!.]+$/g, "").replace(/[\s,;:–—-]+$/g, "").trim();
}

function lastWord(s: string): string {
  const words = s.trim().split(/\s+/);
  return (words[words.length - 1] || "").toLowerCase().replace(/[^a-z0-9]+$/g, "");
}

function isComplete(s: string): boolean {
  const t = stripEndPunct(s);
  if (!t || /[:;,–—-]$/.test(t)) return false;
  const words = t.split(/\s+/);
  if (DANGLE_LAST.has(lastWord(t))) return false;
  const idiom = t
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
  if (COMPLETE_IDIOMS.has(idiom)) return true;
  const first = words[0].toLowerCase().replace(/[^a-z0-9]+/g, "");
  if (["how", "why", "when", "can"].includes(first) && words.length < 4) return false;
  if (first === "what" && words.length < 3) return false;
  if (first === "the" && words.length <= 2) return false;
  // "What Your Cardiorespiratory Fitness" — no verb, incomplete clause
  if (["what", "how", "why", "when"].includes(first)) {
    const hasVerb =
      /\b(is|are|was|were|do|does|did|can|could|may|might|should|will|treats|treat|helps|help|works|work|shows|show|says|say|means|mean|measures|measure|matters|need|needs|know|differs|differ|changes|change|addresses|address|rebuild|rebuilds|outperform|outperforms|targets|target|offers|offer|looks|beats|beat|tells|tell|extends|activate|activates|remodel|remodels|choose|choosing|cover|covers)\b/i.test(
        t,
      ) || /\b(to [a-z]+)\b/i.test(t);
    if (!hasVerb && words.length < 6) return false;
  }
  return true;
}

function withNyc(base: string, original: string, max = 65): string {
  const origHas = /\bNYC\b|\bNew York\b/.test(original);
  const baseHas = /\bNYC\b|\bNew York\b/.test(base);
  if (origHas && !baseHas) {
    const add = /\bNYC\b/.test(original) ? " in NYC" : " in New York";
    const cand = stripEndPunct(base) + add;
    if (cand.length <= max && isComplete(cand)) return cand;
  }
  return base;
}

/** Shorten only from the end, so the result stays a natural prefix of the original phrase. */
function trailingShorten(s: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (x: string) => {
    const v = stripEndPunct(x.replace(/\s+/g, " "));
    if (v && !seen.has(v)) {
      seen.add(v);
      out.push(v);
    }
  };
  add(s);
  const patterns: RegExp[] = [
    /\s+without\s+.+$/i,
    /,?\s+and why\s+.+$/i,
    /,?\s+and how\s+.+$/i,
    /,?\s+and what\s+.+$/i,
    /,?\s+and who\s+.+$/i,
    /,?\s+and whether\s+.+$/i,
    /\s+that\s+.+$/i,
    /\s+which\s+.+$/i,
    /,?\s+and\s+[^,]+$/i,
    /\s+[—–]\s+.+$/,
    /:\s+.+$/,
    /\s+\([^)]+\)$/,
    /,\s+[^,]+$/,
    /\s+for\s+(?:regenerative|integrative|these|your|a|an|the)\b.*$/i,
    /\s+from\s+.+$/i,
  ];
  let cur = stripEndPunct(s);
  for (let i = 0; i < 12; i++) {
    let next: string | null = null;
    for (const pat of patterns) {
      const n = stripEndPunct(cur.replace(pat, ""));
      if (n && n !== cur && n.length >= 12) {
        next = n;
        break;
      }
    }
    if (!next) break;
    add(next);
    cur = next;
  }
  let trimmed = out[out.length - 1] || stripEndPunct(s);
  for (;;) {
    const words = trimmed.split(/\s+/);
    if (words.length <= 3) break;
    if (!DANGLE_LAST.has(lastWord(trimmed)) && !/,$/.test(words[words.length - 1] || "")) break;
    words.pop();
    trimmed = stripEndPunct(words.join(" "));
    add(trimmed);
  }
  return out;
}

function afterFragments(after: string): string[] {
  const frags: string[] = [];
  const seen = new Set<string>();
  const add = (x: string) => {
    const v = stripEndPunct(x.replace(/\s+/g, " "));
    if (v && isComplete(v) && !seen.has(v.toLowerCase())) {
      seen.add(v.toLowerCase());
      frags.push(v);
    }
  };
  for (const v of trailingShorten(after)) add(v);
  for (const part of after.split(/\s*,\s*|\s+[—–]\s*|\s+and\s+/i)) add(part);
  return frags;
}

/** Rewrite a long title into a complete phrase of at most 65 characters. */
export function metaTitleFor(title: string, max = 65): string {
  const t = normTitle(title);
  if (t.length <= max && isComplete(t)) return t;
  const noPunct = stripEndPunct(t);
  if (noPunct.length <= max && isComplete(noPunct)) return noPunct;
  if (t.includes("?")) {
    const q = withNyc(`${t.split("?")[0].trim()}?`, t, max);
    if (q.length <= max && isComplete(stripEndPunct(q))) return q;
  }
  if (t.includes(":")) {
    const idx = t.indexOf(":");
    const before = t.slice(0, idx).trim();
    const after = t.slice(idx + 1).trim();
    const beforeNyc = withNyc(before, t, max);
    const candidates: string[] = [];
    for (const a of trailingShorten(after)) {
      if (!isComplete(a)) continue;
      for (const b of [beforeNyc, before]) {
        if (!isComplete(b) || b.length > max) continue;
        const cand = `${b}: ${a}`;
        if (cand.length <= max && isComplete(cand)) candidates.push(cand);
      }
    }
    if (candidates.length) {
      const wantNyc = /\bNYC\b|\bNew York\b/.test(t);
      candidates.sort((a, b) => {
        const nyc = Number(/\bNYC\b|\bNew York\b/.test(b)) - Number(/\bNYC\b|\bNew York\b/.test(a));
        if (wantNyc && nyc) return nyc;
        return b.length - a.length;
      });
      return candidates[0];
    }
    if (beforeNyc.length <= max && isComplete(beforeNyc)) return beforeNyc;
    if (before.length <= max && isComplete(before)) {
      const withN = withNyc(before, t, max);
      return withN.length <= max ? withN : before;
    }
    for (const v of trailingShorten(beforeNyc.length <= 80 ? beforeNyc : before)) {
      const n = withNyc(v, t, max);
      if (n.length <= max && isComplete(n)) return n;
    }
  }
  for (const v of trailingShorten(noPunct)) {
    const n = withNyc(v, t, max);
    if (n.length <= max && isComplete(n)) return n;
  }
  const words = noPunct.split(" ");
  for (let i = words.length; i >= 3; i--) {
    const cand = withNyc(words.slice(0, i).join(" "), t, max);
    if (cand.length <= max && isComplete(cand)) return cand;
  }
  return noPunct.slice(0, max).trim();
}

type TitleFields = { title: string; date: string; slug: string };

const TITLE_TAG_OVERRIDES: Record<string, string> = {
  "sleep-optimization-longevity-nyc-anti-aging-tool": "Sleep Optimization for Longevity in NYC",
  "sleep-optimization-longevity-nyc-most-powerful-anti-aging-tool": "Sleep Optimization in NYC: An Anti-Aging Tool",
  "insurance-cover-regenerative-medicine-nyc-what-patients-need-to-know": "Does Insurance Cover Regenerative Medicine in NYC?",
  "insurance-coverage-regenerative-medicine-nyc-what-patients-need-to-know": "Insurance Coverage for Regenerative Medicine in NYC",
  "medications-supplements-to-stop-before-prp-regenerative-treatment-nyc": "Medications to Stop Before PRP Treatment in NYC",
  "how-to-prepare-for-your-first-regenerative-medicine-appointment-nyc":
    "How to Prepare for a Regenerative Medicine Appointment in NYC",
  "how-to-choose-regenerative-medicine-doctor-nyc-patient-guide": "How to Choose a Regenerative Medicine Doctor in NYC",
  "how-to-choose-regenerative-medicine-doctor-nyc-questions-to-ask":
    "Regenerative Medicine Doctor in NYC: 7 Questions to Ask",
  "dht-hair-loss-science-androgenetic-alopecia-nyc": "DHT and Hair Loss in NYC: Androgenetic Alopecia",
  "dht-hair-loss-nyc-natural-vs-pharmaceutical-blockers":
    "DHT and Hair Loss in NYC: Natural vs. Pharmaceutical Blockers",
  "exosome-therapy-nyc-how-it-differs-from-prp-science": "Exosome Therapy in NYC: How It Differs from PRP",
  "exosome-therapy-nyc-science-cell-free-regenerative-medicine":
    "Exosome Therapy in NYC: Cell-Free Regenerative Medicine",
  "exosome-therapy-nyc-what-patients-need-to-know-emerging-regenerative-option":
    "Exosome Therapy in NYC: What Patients Need to Know",
  "exosome-therapy-nyc-next-frontier-regenerative-medicine": "Exosome Therapy in NYC: The Next Frontier",
  "muse-stem-cells-neurological-conditions-nyc-early-research":
    "Muse Stem Cells for Neurological Conditions: NYC Research",
  "muse-stem-cells-neurological-conditions-nyc-patients":
    "Muse Stem Cells for Neurological Conditions: NYC Patients",
  "patellar-tendinopathy-nyc-prp-vs-cortisone-jumpers-knee": "Patellar Tendinopathy in NYC: PRP vs. Cortisone",
  "patellar-tendinopathy-nyc-prp-treatment-jumpers-knee": "Patellar Tendinopathy in NYC: PRP for Jumper's Knee",
  "concierge-medicine-nyc-why-patients-choosing-different-model-care":
    "Concierge Medicine in NYC: A Different Model of Care",
  "concierge-medicine-nyc-personalized-preventive-care":
    "Concierge Medicine in NYC: Personalized Preventive Care",
  "ss-31-peptide-nyc-targeting-mitochondrial-dysfunction": "SS-31 Peptide in NYC: Mitochondrial Dysfunction",
  "ss-31-peptide-nyc-targeting-mitochondria-combat-aging-at-source":
    "SS-31 Peptide in NYC: Combating Aging at the Source",
  "sacroiliac-joint-dysfunction-nyc-prp-vs-cortisone-si-joint-pain":
    "Sacroiliac Joint Dysfunction in NYC: PRP vs. Cortisone",
  "sacroiliac-joint-dysfunction-nyc-regenerative-medicine-treatment":
    "Sacroiliac Joint Dysfunction in NYC: Regenerative Options",
  "vo2-max-longevity-nyc-cardiorespiratory-fitness-healthspan":
    "VO2 Max and Longevity in NYC: Fitness and Healthspan",
  "vo2-max-longevity-nyc-cardiorespiratory-fitness-most-predictive-health-marker":
    "VO2 Max and Longevity in NYC: A Predictive Health Marker",
  "hip-pain-nyc-regenerative-medicine-alternative-hip-arthroscopy":
    "Hip Pain in NYC: An Alternative to Hip Arthroscopy",
  "hip-pain-nyc-prp-regenerative-medicine-avoid-hip-replacement": "Hip Pain in NYC: PRP Before Hip Replacement",
  "peptide-therapy-safety-nyc-sourcing-side-effects-monitoring": "Is Peptide Therapy Safe? A NYC Physician's Guide",
  "prp-hair-restoration-nyc-what-to-expect": "PRP Hair Restoration in NYC: What to Expect",
};

function baseTopic(title: string): string {
  const t = normTitle(title);
  const head = t.includes(":") ? t.slice(0, t.indexOf(":")).trim() : t.includes("?") ? `${t.split("?")[0].trim()}?` : t;
  return withNyc(stripEndPunct(head).replace(/\?$/, "") === stripEndPunct(head) ? head : head, t, 65);
}

/** Unique complete title tags. Duplicates get real wording from the original title, never a date suffix. */
export function uniqueMetaTitle(post: TitleFields, all: TitleFields[]): string {
  if (TITLE_TAG_OVERRIDES[post.slug]) return TITLE_TAG_OVERRIDES[post.slug];
  const first = new Map<string, string>();
  for (const p of all) {
    first.set(p.slug, TITLE_TAG_OVERRIDES[p.slug] ?? metaTitleFor(p.title));
  }
  const count = (title: string) => [...first.values()].filter((v) => v === title).length;
  if (count(first.get(post.slug)!) <= 1) return first.get(post.slug)!;

  const group = all.filter((p) => first.get(p.slug) === first.get(post.slug));
  const assigned = new Map<string, string>();
  for (const p of group) {
    if (TITLE_TAG_OVERRIDES[p.slug]) {
      assigned.set(p.slug, TITLE_TAG_OVERRIDES[p.slug]);
      continue;
    }
    const original = p.title;
    const after = original.includes(":") ? original.slice(original.indexOf(":") + 1).trim() : "";
    const base = (() => {
      const b = original.includes(":") ? original.slice(0, original.indexOf(":")).trim() : first.get(p.slug)!;
      const n = withNyc(b, original, 65);
      return n.length <= 65 && isComplete(n) ? n : b;
    })();
    const otherWords = new Set<string>();
    for (const o of group) {
      if (o.slug === p.slug) continue;
      for (const w of (o.title.split(":")[1] || o.title).toLowerCase().match(/[a-z0-9']+/g) || []) {
        otherWords.add(w);
      }
    }
    const cands: string[] = [];
    const consider = (frag: string) => {
      if (!isComplete(frag)) return;
      if (base.toLowerCase().includes(frag.toLowerCase())) return;
      const cand = `${base}: ${frag}`;
      if (cand.length <= 65 && isComplete(cand)) cands.push(cand);
    };
    for (const frag of afterFragments(after)) consider(frag);
    cands.sort((a, b) => b.length - a.length);
    const used = new Set([...assigned.values(), ...[...assigned.keys()].length ? [] : []]);
    const taken = () => new Set([...assigned.values(), ...group.filter((g) => g.slug !== p.slug && TITLE_TAG_OVERRIDES[g.slug]).map((g) => TITLE_TAG_OVERRIDES[g.slug])]);
    const already = taken();
    const pick = cands.find((c) => !already.has(c) && ![...already].some((x) => x === c)) || cands.find((c) => c !== base && !already.has(c));
    assigned.set(p.slug, pick || base);
  }
  // If two still share a tag, try remaining unique fragments
  const invert = () => {
    const m = new Map<string, string[]>();
    for (const [slug, title] of assigned) {
      const list = m.get(title) || [];
      list.push(slug);
      m.set(title, list);
    }
    return m;
  };
  for (const [title, slugs] of invert()) {
    if (slugs.length < 2) continue;
    for (const slug of slugs) {
      const p = group.find((g) => g.slug === slug)!;
      if (TITLE_TAG_OVERRIDES[slug]) continue;
      const after = p.title.includes(":") ? p.title.slice(p.title.indexOf(":") + 1).trim() : "";
      const base = withNyc(p.title.includes(":") ? p.title.slice(0, p.title.indexOf(":")).trim() : title, p.title, 65);
      const others = new Set([...assigned].filter(([s]) => s !== slug).map(([, t]) => t));
      let found: string | null = null;
      for (const frag of afterFragments(after)) {
        const cand = `${base}: ${frag}`;
        if (cand.length <= 65 && isComplete(cand) && !others.has(cand) && cand !== title) {
          found = cand;
          break;
        }
      }
      if (found) assigned.set(slug, found);
    }
  }
  return assigned.get(post.slug) ?? first.get(post.slug)!;
}

export function allPosts(): BlogPost[] {
  if (cache) return cache;
  cache = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".md") && !RETIRED_SLUGS.has(f.replace(/\.md$/, "")))
    .map(readPost)
    .sort((a, b) => (a.datePublished < b.datePublished ? 1 : a.datePublished > b.datePublished ? -1 : 0));
  return cache;
}

export function allCards(): BlogCard[] {
  return allPosts().map(toCard);
}

export function getPost(slug: string): BlogPost | undefined {
  if (RETIRED_SLUGS.has(slug)) return undefined;
  const file = `${slug}.md`;
  const fp = path.join(BLOG_DIR, file);
  if (!fs.existsSync(fp)) return undefined;
  return readPost(file);
}

export function allSlugs(): string[] {
  return allPosts().map((p) => p.slug);
}

export function postsInCategory(slug: string): BlogCard[] {
  return allCards().filter((p) => p.categorySlug === slug);
}

const STOP = new Set("the and for with what how why your you are can nyc new york in of to a an is it vs from when does do".split(" "));
function words(t: string): Set<string> {
  return new Set(t.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w)));
}

/** Same-category posts ranked by topic overlap with the current title/slug, then recency. */
export function relatedPosts(post: BlogPost, limit = 4): BlogCard[] {
  const mine = words(`${post.title} ${post.slug}`);
  const scored = allCards()
    .filter((p) => p.slug !== post.slug)
    .map((p) => {
      let score = 0;
      for (const w of words(`${p.title} ${p.slug}`)) if (mine.has(w)) score += 2;
      if (p.categorySlug && p.categorySlug === post.categorySlug) score += 3;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score || (a.p.datePublished < b.p.datePublished ? 1 : -1));
  // Skip near-identical duplicates (same opening words) so readers see variety.
  const out: BlogCard[] = [];
  const seen = new Set<string>([post.title.split(":")[0].toLowerCase()]);
  for (const { p } of scored) {
    const key = p.title.split(":")[0].toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}

export function postsMatching(keywords: string[], limit = 5): BlogCard[] {
  const keys = keywords.map((k) => k.toLowerCase());
  const scored = allCards().map((p) => {
    const hay = `${p.title} ${p.slug} ${p.description} ${p.category}`.toLowerCase();
    const score = keys.reduce((n, k) => n + (hay.includes(k) ? 1 : 0), 0);
    return { p, score };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.p);
}

export function extractHeadings(md: string): { id: string; text: string }[] {
  const heads: { id: string; text: string }[] = [];
  for (const line of md.split("\n")) {
    const m = line.match(/^##\s+(.+)/);
    if (!m) continue;
    const text = m[1].replace(/[*_`#]/g, "").trim();
    if (/^faq|frequently asked/i.test(text)) continue;
    const id = text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (id) heads.push({ id, text });
  }
  return heads;
}

export function extractFaqs(md: string): BlogFaq[] {
  const lines = md.split("\n");
  let start = lines.findIndex((l) => /^##\s+.*(faq|frequently asked)/i.test(l));
  if (start < 0) return [];
  const faqs: BlogFaq[] = [];
  let q = "";
  let a: string[] = [];
  const flush = () => {
    if (q && a.join("").trim()) faqs.push({ question: q, answer: a.join(" ").replace(/\s+/g, " ").trim() });
    q = "";
    a = [];
  };
  for (const line of lines.slice(start + 1)) {
    if (/^##\s+/.test(line)) break;
    const h3 = line.match(/^###\s+(.+)/);
    const boldQ = line.match(/^\*\*(.+?)\*\*\s*$/);
    if (h3 || (boldQ && line.endsWith("?"))) {
      flush();
      q = (h3 ? h3[1] : boldQ![1]).replace(/[*_`]/g, "").trim();
    } else if (q) {
      a.push(line.trim());
    }
  }
  flush();
  return faqs;
}

export { BLOG_CATEGORIES };
