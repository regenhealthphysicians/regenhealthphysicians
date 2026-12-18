import { loadRawArtifactHtml } from "@/lib/pages";
import { normalizeArtifactHtml } from "@/lib/optimizeHtmlImages";

export type { HeroKey, PremiumKey } from "@/lib/heroConfig";
export { HERO_VARIANTS, PREMIUM_HEROES } from "@/lib/heroConfig";
import { HERO_VARIANTS } from "@/lib/heroConfig";

const HERO_SECTION =
  '<section class="art-sec-y-sm art-sec-y art-bg-dark" style="position: relative; overflow: hidden; background: rgb(5, 6, 8); padding: 88px 0px 96px;">';

const RUNNER_SRC = 'src="/images/photos/hero-runner.webp"';
const RUNNER_ALT = 'alt="Runner silhouetted against a sunset on a ridge"';
const RUNNER_POS = "object-position: 58% 50%";
const CAPTION_TITLE = "Physician-led, start to finish";
const CAPTION_SUB = "A physician reviews every regenerative plan";

const GRADIENT =
  '<div class="art-abs" aria-hidden="true" style="position: absolute; inset: 45% 0px 0px; background: linear-gradient(rgba(5, 6, 8, 0), rgba(5, 6, 8, 0.55));"></div>';

function captionBlock(title: string, sub: string) {
  return `<div class="art-pin-br art-r16 art-abs art-blur art-bottom" style="position: absolute; left: 16px; right: 16px; bottom: 16px; padding: 16px 18px; border-radius: 16px; background: rgba(8, 43, 50, 0.5); border: 1px solid rgba(255, 255, 255, 0.2); backdrop-filter: blur(16px);"><p class="art-c-white" style="margin: 0px; font-size: 17px; color: rgb(255, 255, 255);">${title}</p><p class="art-fs-14 art-c-w80 art-c-wr" style="margin: 4px 0px 0px; font-size: 14px; color: rgba(255, 255, 255, 0.8);">${sub}</p></div>`;
}

export function loadHeroVariantHtml(key: "a" | "b" | "c"): string {
  const v = HERO_VARIANTS[key];
  let html = loadRawArtifactHtml("home");

  if (!html.includes(RUNNER_SRC) || !html.includes(HERO_SECTION)) {
    throw new Error("Home hero markup changed; hero variant transform failed.");
  }

  html = html.replace(
    HERO_SECTION,
    `<section class="art-sec-y-sm art-sec-y art-bg-dark hero-option hero-option-${key}" data-hero-option="${key}" style="position: relative; overflow: hidden; background: rgb(5, 6, 8); padding: 88px 0px 96px;">`,
  );
  html = html.replace(RUNNER_SRC, `src="${v.src}"`);
  html = html.replace(RUNNER_ALT, `alt="${v.alt}"`);
  html = html.replace(RUNNER_POS, `object-position: ${v.objectPosition}`);
  html = html.replace(`>${CAPTION_TITLE}<`, `>${v.captionTitle}<`);
  html = html.replace(`>${CAPTION_SUB}<`, `>${v.captionSub}<`);

  if (key === "c") {
    html = html.replace(GRADIENT, "");
    const cap = captionBlock(v.captionTitle, v.captionSub);
    if (!html.includes(cap)) {
      throw new Error("Hero C caption block not found after text swap.");
    }
    html = html.replace(
      cap,
      `</div><div class="hero-frame-caption"><p>${v.captionTitle}</p><p>${v.captionSub}</p></div><div hidden>`,
    );
  }

  return normalizeArtifactHtml(html);
}


function stripLegacyTrustBand(html: string): string {
  return html.replace(
    /<div class="art-bg-dark" style="background: rgb\(5, 6, 8\); border-top: 1px solid rgba\(255, 255, 255, 0.12\);">[\s\S]*?<\/div><\/div>/,
    "",
  );
}

export function splitHomeHtml(): { before: string; after: string } {
  const html = loadRawArtifactHtml("home");
  const headerEnd = html.indexOf("</header>");
  const afterHeader = headerEnd + "</header>".length;
  const heroStart = html.indexOf("<section", afterHeader);
  const heroEnd = html.indexOf("</section>", heroStart);
  if (headerEnd < 0 || heroStart < 0 || heroEnd < 0) {
    throw new Error("Could not split home header and hero for the premium preview.");
  }
  // The page wrapper <div data-dc-tpl> opens before the header and closes after
  // the footer. Splitting at the hero would leave `before` unclosed, so the
  // browser would pull the React hero into that div and trigger hydration #418.
  const wrapEnd = html.indexOf(">");
  const wrapOpen = wrapEnd > 0 ? html.slice(0, wrapEnd + 1) : "";
  if (!wrapOpen.toLowerCase().startsWith("<div")) {
    throw new Error("Home page wrapper markup changed; hero split failed.");
  }

  return {
    before: normalizeArtifactHtml(html.slice(0, afterHeader) + "</div>"),
    after: normalizeArtifactHtml(stripLegacyTrustBand(wrapOpen + html.slice(heroEnd + "</section>".length))),
  };
}
