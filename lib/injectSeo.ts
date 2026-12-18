import { ENTITY_BLURB } from "./site";
import { postsMatching } from "./blog";
import { KEY_FACTS, RELATED_BY_PATH, crumbsFor, type Crumb, type SeoLink } from "./internalLinks";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function crumbsHtml(crumbs: Crumb[]): string {
  const items = crumbs
    .map((c, i) => {
      const last = i === crumbs.length - 1;
      const inner = last
        ? `<span aria-current="page">${escapeHtml(c.name)}</span>`
        : `<a href="${escapeHtml(c.href)}">${escapeHtml(c.name)}</a>`;
      return `<li>${inner}</li>`;
    })
    .join("");
  return `<nav class="seo-crumbs" aria-label="Breadcrumb"><ol>${items}</ol></nav>`;
}

function factsHtml(path: string): string {
  const block = KEY_FACTS[path];
  if (!block) return "";
  const items = block.facts.map((f) => `<li>${escapeHtml(f)}</li>`).join("");
  return `<aside class="seo-facts" aria-label="Key facts">
  <h2>Key facts</h2>
  <ul>${items}</ul>
  <p class="seo-entity">${escapeHtml(ENTITY_BLURB)}</p>
</aside>`;
}

function relatedHtml(links: SeoLink[]): string {
  if (!links.length) return "";
  const items = links
    .map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`)
    .join("");
  return `<section class="seo-related-services">
  <h2>Related care and reading</h2>
  <div class="seo-links">${items}</div>
</section>`;
}

/** Topic keywords used to pull related journal articles onto service pages (service -> blog links). */
const JOURNAL_TOPICS: Record<string, { keys: string[]; more: string }> = {
  "/care/joints-and-pain": { keys: ["knee", "shoulder", "back pain", "hip", "joint", "arthritis"], more: "/blog/category/joints-and-pain" },
  "/conditions/knee-arthritis": { keys: ["knee", "osteoarthritis", "arthritis", "cartilage"], more: "/blog/category/joints-and-pain" },
  "/care/hair-restoration": { keys: ["hair", "alopecia", "thinning"], more: "/blog/category/hair" },
  "/care/longevity": { keys: ["longevity", "aging", "nad", "biological age"], more: "/blog/category/longevity" },
  "/care/recovery": { keys: ["recovery", "injury", "athlete", "tendon"], more: "/blog/category/recovery" },
  "/care/sexual-health": { keys: ["testosterone", "sexual", "libido", "erectile"], more: "/blog/category/sexual-health" },
  "/care/skin-and-aesthetics": { keys: ["skin", "collagen", "acne", "microneedling", "facial"], more: "/blog/category/skin" },
  "/treatments/exosomes": { keys: ["exosome"], more: "/blog/category/stem-cells" },
  "/treatments/peptide-therapy": { keys: ["peptide", "bpc-157", "sermorelin"], more: "/blog/category/peptides" },
  "/treatments/prp": { keys: ["prp", "platelet"], more: "/blog/category/joints-and-pain" },
  "/treatments/stem-cell-therapy": { keys: ["stem cell", "muse", "mesenchymal"], more: "/blog/category/stem-cells" },
  "/treatments/20m-program": { keys: ["muse", "stem cell"], more: "/blog/category/stem-cells" },
  "/learn": { keys: ["regenerative medicine", "evaluate", "evidence", "fda"], more: "/blog" },
  "/locations/new-york": { keys: ["first visit", "consultation", "what to expect"], more: "/blog" },
  "/faq": { keys: ["insurance", "cost", "first visit", "what to expect"], more: "/blog" },
};

function journalHtml(path: string): string {
  const topic = JOURNAL_TOPICS[path];
  if (!topic) return "";
  const posts = postsMatching(topic.keys, 4);
  if (!posts.length) return "";
  const items = posts
    .map((p) => `<a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a>`)
    .join("");
  return `<section class="seo-related-services seo-journal">
  <h2>From the journal</h2>
  <div class="seo-links">${items}<a href="${escapeHtml(topic.more)}">More articles →</a></div>
</section>`;
}

function insertAfterFirst(html: string, needle: string, insert: string): string {
  const idx = html.toLowerCase().indexOf(needle);
  if (idx < 0) return html;
  const end = idx + needle.length;
  return html.slice(0, end) + insert + html.slice(end);
}

function insertBeforeFirst(html: string, needle: string, insert: string): string {
  const idx = html.toLowerCase().indexOf(needle);
  if (idx < 0) return html;
  return html.slice(0, idx) + insert + html.slice(idx);
}

/** Insert breadcrumbs, key facts, and related-service links into artifact HTML. Does not change hero markup. */
export function injectSeoBlocks(html: string, path: string, leafName?: string): string {
  let out = html;
  const crumbs = crumbsFor(path, leafName);
  const alreadyHasCrumbs = /aria-label=["']Breadcrumb["']/i.test(out) || /class=["'][^"']*seo-crumbs/.test(out);
  if (!alreadyHasCrumbs) {
    out = insertAfterFirst(out, "</header>", crumbsHtml(crumbs));
  }

  const facts = factsHtml(path);
  if (facts) {
    const h1 = out.search(/<h1\b/i);
    if (h1 >= 0) {
      const afterH1Section = out.slice(h1).search(/<\/section>/i);
      if (afterH1Section >= 0) {
        const at = h1 + afterH1Section + "</section>".length;
        out = out.slice(0, at) + facts + out.slice(at);
      } else {
        out = insertAfterFirst(out, "</h1>", facts);
      }
    }
  }

  const related = journalHtml(path) + relatedHtml(RELATED_BY_PATH[path] || []);
  if (related) {
    out = insertBeforeFirst(out, "<footer", related);
  }
  return out;
}
