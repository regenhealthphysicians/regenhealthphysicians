/** Reserved funnel paths and assets proxied to regenhealth-utah-20m. Do not point this at regenhealthny.com (loop after cutover). */
export const FUNNEL_ORIGIN = (process.env.FUNNEL_ORIGIN || "https://regenhealth-utah-20m.vercel.app").replace(
  /\/$/,
  "",
);

/** Page and API routes that must stay on the funnel, byte-for-byte. */
export const FUNNEL_PAGE_SOURCES = [
  // /joint itself is the main-site 20M MUSE page (app/joint/page.tsx); every /joint/* subpath stays on the funnel.
  "/joint/:path+",
  "/sms-opt-in",
  "/sms-terms",
  "/sms-privacy",
  "/memberships",
  "/20m-apply",
  "/20m-book",
  "/20m-confirmed",
  "/20m-infusion",
  "/20m-infusion-light-preview",
  "/qr",
  "/api/intake/:path*",
] as const;

/** Funnel public files that do not exist on the main site (or would collide if rewritten broadly). */
export const FUNNEL_ASSET_SOURCES = [
  "/photos/:path*",
  "/videos/:path*",
  "/sms-opt-in-proof.png",
  "/icon.svg",
  "/images/google-g-official.png",
  "/images/madison-clinic-concept.jpg",
  "/images/madison-entrance.jpg",
  "/images/madison-entrance.webp",
  "/images/madison-exterior-concept.jpg",
  "/images/madison-exterior-render.jpg",
  "/images/regen-guideline-white-logo.png",
  "/images/reviews/:path*",
] as const;

const FUNNEL_IMAGE_FILES = new Set([
  "/images/google-g-official.png",
  "/images/madison-clinic-concept.jpg",
  "/images/madison-entrance.jpg",
  "/images/madison-entrance.webp",
  "/images/madison-exterior-concept.jpg",
  "/images/madison-exterior-render.jpg",
  "/images/regen-guideline-white-logo.png",
]);

export function shouldProxyImageOptimizer(urlParam: string): boolean {
  let url = urlParam.trim();
  try {
    url = decodeURIComponent(url);
  } catch {
    // keep raw
  }
  if (url.startsWith("http://") || url.startsWith("https://")) {
    try {
      url = new URL(url).pathname;
    } catch {
      return false;
    }
  }
  if (url.startsWith("/photos/") || url.startsWith("/videos/") || url.startsWith("/images/reviews/")) return true;
  return FUNNEL_IMAGE_FILES.has(url);
}

/** Google Ads /consult landing page, proxied to regenhealth-gads-funnel. Do not point this at regenhealthny.com. */
export const CONSULT_ORIGIN = (process.env.CONSULT_ORIGIN || "https://regenhealth-gads-funnel.vercel.app").replace(
  /\/$/,
  "",
);

/** /consult page, its assets, and the lead-save API. Do not add unrelated routes here. */
export const CONSULT_PAGE_SOURCES = ["/consult", "/consult/:path*", "/api/consult-lead"] as const;
