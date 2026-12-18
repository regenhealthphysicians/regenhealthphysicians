const WIDTHS_WIDE = [384, 640, 750, 828, 1080];
const WIDTHS_TEAM = [256, 384, 640];

function attr(tag: string, name: string): string | null {
  const re = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i");
  const m = tag.match(re);
  return m ? (m[2] ?? m[3] ?? null) : null;
}

function withoutAttr(tag: string, name: string): string {
  return tag.replace(new RegExp(`\\s+${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"), "");
}

function imageUrl(src: string, width: number, quality = 75): string {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
}

export function optimizeHtmlImages(html: string): string {
  let imageIndex = 0;
  return html.replace(/<img\b([^>]*?)(\s*\/?\s*)>/gi, (full, rawAttrs) => {
    const attrs = rawAttrs as string;
    const src = attr(`<img ${attrs}>`, "src");
    if (!src || src.startsWith("data:") || src.startsWith("http") || src.includes("/_next/image") || src.endsWith(".svg")) {
      let tag = full;
      if (src && !src.startsWith("data:") && !/\bloading=/i.test(tag)) {
        tag = tag.replace(/<img/i, '<img loading="lazy" decoding="async"');
      }
      return tag;
    }

    imageIndex += 1;
    const eager = imageIndex === 1;
    const isTeam = src.includes("/images/team/");
    const widths = isTeam ? WIDTHS_TEAM : WIDTHS_WIDE;
    const sizes = isTeam ? "(max-width: 860px) 42vw, 220px" : "(max-width: 860px) 100vw, 42vw";
    const fallback = widths[Math.min(widths.length - 1, isTeam ? 1 : 3)];
    const srcset = widths.map((w) => `${imageUrl(src, w)} ${w}w`).join(", ");

    let rest = withoutAttr(withoutAttr(withoutAttr(withoutAttr(attrs, "src"), "srcset"), "sizes"), "loading");
    rest = withoutAttr(withoutAttr(rest, "decoding"), "fetchpriority");
    rest = rest.replace(/\s+/g, " ").trim();

    const bits = [
      `src="${imageUrl(src, fallback)}"`,
      `srcset="${srcset}"`,
      `sizes="${sizes}"`,
      eager ? 'loading="eager"' : 'loading="lazy"',
      'decoding="async"',
    ];
    if (eager) bits.push('fetchpriority="high"');
    return `<img ${bits.join(" ")}${rest ? ` ${rest}` : ""}>`;
  });
}

export function normalizeArtifactHtml(html: string): string {
  let out = html.replace(/\bviewbox=/gi, "viewBox=");
  // Keep a single in-page target for /#areas.
  let areas = 0;
  out = out.replace(/\bid="areas"/g, () => {
    areas += 1;
    return areas === 1 ? 'id="areas"' : "";
  });
  return optimizeHtmlImages(out);
}
