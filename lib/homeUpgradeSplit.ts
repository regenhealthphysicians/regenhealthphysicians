import { splitHomeHtml } from "@/lib/heroVariants";

function endOfSection(html: string, start: number): number {
  let i = start;
  let depth = 0;
  while (i < html.length) {
    if (html.startsWith("<section", i)) {
      depth += 1;
      i += 8;
    } else if (html.startsWith("</section>", i)) {
      depth -= 1;
      if (depth === 0) return i + "</section>".length;
      i += 10;
    } else {
      i += 1;
    }
  }
  throw new Error("Unclosed section while splitting the home page.");
}

function sectionStarts(html: string): number[] {
  const starts: number[] = [];
  let i = 0;
  while (i < html.length) {
    const j = html.indexOf("<section", i);
    if (j < 0) break;
    starts.push(j);
    i = j + 8;
  }
  return starts;
}

function visibleText(html: string, start: number, end: number): string {
  return html
    .slice(start, Math.min(end, start + 900))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Split the existing home artifact so we can replace three home-only
 * regions without touching the shared header or footer markup.
 */
export function splitHomeUpgrade(): {
  before: string;
  afterHero: string;
  afterJourney: string;
  afterPhysician: string;
  footer: string;
} {
  const { before, after } = splitHomeHtml();
  const starts = sectionStarts(after);
  if (starts.length < 6) {
    throw new Error("Home page sections changed; upgrade split failed.");
  }

  let how = -1;
  let living = -1;
  let physician = -1;
  let cta = -1;
  for (const start of starts) {
    const end = endOfSection(after, start);
    const htmlSlice = after.slice(start, end);
    if (how < 0 && htmlSlice.includes("How it works") && htmlSlice.includes("One care team") && htmlSlice.includes("Your written plan")) how = start;
    else if (living < 0 && htmlSlice.includes("What patients want back") && htmlSlice.includes("The early run") && htmlSlice.includes("The weekend ride")) living = start;
    else if (physician < 0 && htmlSlice.includes("Your care team") && htmlSlice.includes("Doctor-led")) physician = start;
    else if (cta < 0 && htmlSlice.includes("Your questions") && htmlSlice.includes("belong here") && htmlSlice.includes("Tell us") && htmlSlice.includes("patient advocate will listen")) cta = start;
  }

  const footer = after.indexOf("<footer");
  if (how < 0 || living < 0 || physician < 0 || cta < 0 || footer < 0) {
    throw new Error("Could not find home journey, living, physician, closing CTA or footer.");
  }

  const howEnd = endOfSection(after, how);
  const livingEnd = endOfSection(after, living);
  const physicianEnd = endOfSection(after, physician);

  const wrapMatch = after.match(/^<div\b[^>]*>/);
  if (!wrapMatch) {
    throw new Error("Home after-wrapper markup changed; upgrade split failed.");
  }
  const wrapOpen = wrapMatch[0];
  const island = (start: number, end: number) => {
    const inner = after.slice(start, end);
    if (start === 0) return inner + "</div>";
    return wrapOpen + inner + "</div>";
  };

  return {
    before,
    afterHero: island(0, how),
    afterJourney: island(livingEnd, physician),
    afterPhysician: island(physicianEnd, cta),
    footer: wrapOpen + after.slice(footer),
  };
}
