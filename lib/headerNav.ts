import { applyHereDrawerHtml } from "@/lib/applyHere";

export type NavLink = { href: string; label: string };
export type NavSection = { heading?: string; links: NavLink[] };
export type NavGroup = { id: string; label: string; wide?: boolean; sections: NavSection[] };

/** Grouped header navigation. Every link that was in the old flat header (and the old footer-level pages) is kept; links are only reorganized. */
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "care",
    label: "Care areas",
    sections: [
      {
        links: [
          { href: "/#areas", label: "All care areas" },
          { href: "/care/joints-and-pain", label: "Joints and pain" },
          { href: "/care/recovery", label: "Recovery" },
          { href: "/care/longevity", label: "Longevity" },
          { href: "/care/hair-restoration", label: "Hair restoration" },
          { href: "/care/skin-and-aesthetics", label: "Skin and aesthetics" },
          { href: "/care/sexual-health", label: "Sexual health" },
        ],
      },
    ],
  },
  {
    id: "treatments",
    label: "Treatments",
    sections: [
      {
        links: [
          { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
          { href: "/treatments/20m-program", label: "The 20M program" },
          { href: "/treatments/prp", label: "PRP therapy" },
          { href: "/treatments/exosomes", label: "Exosomes" },
          { href: "/treatments/peptide-therapy", label: "Peptide therapy" },
          { href: "/six-month-programs", label: "Six-month programs" },
        ],
      },
    ],
  },
  {
    id: "plans",
    label: "Plans",
    sections: [
      {
        links: [
          { href: "/packages", label: "Packages and financing" },
          { href: "/membership-programs", label: "Memberships" },
        ],
      },
    ],
  },
  {
    id: "about",
    label: "About",
    wide: true,
    sections: [
      {
        heading: "Practice",
        links: [
          { href: "/about", label: "Physicians and team" },
          { href: "/physician/ajit-dhaliwal", label: "Dr. Ajit Dhaliwal" },
          { href: "/reviews", label: "Patient reviews" },
          { href: "/press", label: "In the press" },
          { href: "/evidence-and-safety", label: "Evidence and safety" },
          { href: "/faq", label: "FAQ" },
          { href: "/locations/new-york", label: "Visit and contact" },
          { href: "/partners", label: "For partners" },
        ],
      },
      {
        heading: "Resources",
        links: [
          { href: "/learn", label: "Learn" },
          { href: "/blog", label: "Journal" },
        ],
      },
    ],
  },
];

const CHEVRON =
  '<svg aria-hidden="true" height="12" viewBox="0 0 12 12" width="12"><path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" stroke-width="1.4"></path></svg>';

function links(list: NavLink[]): string {
  return `<ul>${list.map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join("")}</ul>`;
}

/** Desktop grouped nav (dropdown buttons). */
export function groupedNavHtml(): string {
  const items = NAV_GROUPS.map((g) => {
    const sections = g.sections
      .map((s) => `<div class="hn-section">${s.heading ? `<p class="hn-heading">${s.heading}</p>` : ""}${links(s.links)}</div>`)
      .join("");
    return (
      `<li class="hn-item" data-hn-item="${g.id}" data-open="false">` +
      `<button type="button" class="hn-trigger" id="hn-btn-${g.id}" aria-expanded="false" aria-haspopup="true" aria-controls="hn-panel-${g.id}">${g.label}${CHEVRON}</button>` +
      `<div class="hn-panel${g.wide ? " hn-wide" : ""}" id="hn-panel-${g.id}" role="group" aria-labelledby="hn-btn-${g.id}">${sections}</div>` +
      `</li>`
    );
  }).join("");
  return `<nav aria-label="Main" class="hn" data-hn="true"><ul class="hn-list">${items}</ul></nav>`;
}

/** Mobile drawer contents: accordions, phone and the single Book button. */
export function drawerInnerHtml(): string {
  const acc = NAV_GROUPS.map((g) => {
    const body = g.sections
      .map((s) => `${s.heading ? `<p class="hn-heading">${s.heading}</p>` : ""}${links(s.links)}`)
      .join("");
    return `<details class="hn-acc"><summary>${g.label}${CHEVRON}</summary><div class="hn-acc-body">${body}</div></details>`;
  }).join("");
  return `${acc}<a href="tel:+19179059661">(917) 905-9661</a><a href="/book" class="btn-pill">Book a consultation</a>${applyHereDrawerHtml()}`;
}

/** Swap the flat header nav in artifact HTML for the grouped nav and add the mobile drawer. */
export function applyGroupedHeaderNav(html: string): string {
  const hs = html.indexOf("<header");
  const he = html.indexOf("</header>");
  if (hs < 0 || he < 0) return html;
  let header = html.slice(hs, he + "</header>".length);
  if (header.includes('data-grouped-nav')) return html;
  const navRe = /<nav[^>]*aria-label="Main"[^>]*>[\s\S]*?<\/nav>/i;
  if (!navRe.test(header)) return html;
  header = header.replace(navRe, groupedNavHtml());
  header = header.replace("<header ", '<header data-grouped-nav="true" ');
  header = header.replace(
    /<\/header>$/i,
    `<nav class="mobile-drawer" id="mobile-drawer" aria-label="Menu">${drawerInnerHtml()}</nav></header>`,
  );
  return html.slice(0, hs) + header + html.slice(he + "</header>".length);
}
