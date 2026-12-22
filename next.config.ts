import type { NextConfig } from "next";
import { CONSULT_ORIGIN, CONSULT_PAGE_SOURCES, FUNNEL_ASSET_SOURCES, FUNNEL_ORIGIN, FUNNEL_PAGE_SOURCES } from "./lib/funnel-proxy";

const funnelRewrites = [...FUNNEL_PAGE_SOURCES, ...FUNNEL_ASSET_SOURCES].map((source) => ({
  source,
  destination: `${FUNNEL_ORIGIN}${source}`,
}));

const consultRewrites = CONSULT_PAGE_SOURCES.map((source) => ({
  source,
  destination: `${CONSULT_ORIGIN}${source}`,
}));


const OLD_CATEGORY_MAP: Record<string, string> = {
  "joint-orthopedic": "joints-and-pain",
  "joint-and-orthopedic": "joints-and-pain",
  "longevity-wellness": "longevity",
  "longevity-and-wellness": "longevity",
  "hormone-optimization": "longevity",
  aesthetics: "skin",
  "hair-restoration": "hair",
  "peptide-therapy": "peptides",
  "regenerative-medicine": "stem-cells",
  "chronic-disease": "recovery",
};

const LEGACY_REDIRECTS = [
  ...Object.entries(OLD_CATEGORY_MAP).flatMap(([from, to]) => [
    { source: `/blog/category/${from}`, destination: `/blog/category/${to}`, statusCode: 301 },
    { source: `/category/${from}`, destination: `/blog/category/${to}`, statusCode: 301 },
  ]),
  { source: "/blog/category/general", destination: "/blog", statusCode: 301 },
  { source: "/category/:slug*", destination: "/blog", statusCode: 301 },
  { source: "/blog/tag/:slug*", destination: "/blog", statusCode: 301 },
  { source: "/tag/:slug*", destination: "/blog", statusCode: 301 },
  { source: "/blog/author/:slug*", destination: "/blog", statusCode: 301 },
  { source: "/author/:slug*", destination: "/blog", statusCode: 301 },
  { source: "/blog/page/:n", destination: "/blog", statusCode: 301 },
  { source: "/page/:n", destination: "/blog", statusCode: 301 },
  { source: "/feed", destination: "/blog", statusCode: 301 },
  { source: "/blog/feed", destination: "/blog", statusCode: 301 },
  { source: "/rss", destination: "/blog", statusCode: 301 },
  { source: "/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug", destination: "/blog/:slug", statusCode: 301 },
  { source: "/:year(\\d{4})/:month(\\d{2})/:slug", destination: "/blog/:slug", statusCode: 301 },
  { source: "/blog/regenerative-medicine-salt-lake-city-utah-rhpny", destination: "/locations/new-york", statusCode: 301 },
  { source: "/blog/rhpny-salt-lake-city-regenerative-medicine-utah", destination: "/locations/new-york", statusCode: 301 },
  { source: "/hormone-optimization", destination: "/care/longevity", statusCode: 301 },
  { source: "/hormone-optimization-for-men-and-women", destination: "/care/longevity", statusCode: 301 },
  { source: "/longevity-wellness", destination: "/care/longevity", statusCode: 301 },
  {
    source: "/sleep-optimization-longevity-nyc-most-powerful-anti-aging-tool",
    destination: "/blog/sleep-optimization-longevity-nyc-most-powerful-anti-aging-tool",
    statusCode: 301,
  },
  { source: "/home", destination: "/", statusCode: 301 },
  { source: "/contact", destination: "/locations/new-york", statusCode: 301 },
  { source: "/contact-us", destination: "/locations/new-york", statusCode: 301 },
  { source: "/about-us", destination: "/about", statusCode: 301 },
  { source: "/about/doctors/ajit-dhaliwal", destination: "/physician/ajit-dhaliwal", statusCode: 301 },
  { source: "/services", destination: "/", statusCode: 301 },
  { source: "/start", destination: "/book", statusCode: 301 },
  { source: "/book-a-consultation", destination: "/book", statusCode: 301 },
  { source: "/stem-cell-therapy", destination: "/treatments/stem-cell-therapy", statusCode: 301 },
  { source: "/prp", destination: "/treatments/prp", statusCode: 301 },
  { source: "/treatments/prp-and-bmc", destination: "/treatments/prp", statusCode: 301 },
  { source: "/exosomes", destination: "/treatments/exosomes", statusCode: 301 },
];


const RHPNY_HOSTS = ["rhpny.com", "www.rhpny.com"] as const;

function hostRedirects(source: string, destination: string) {
  return RHPNY_HOSTS.map((host) => ({
    source,
    has: [{ type: "host" as const, value: host }],
    destination,
    statusCode: 301,
  }));
}

/** Collapse old rhpny.com service slugs to the final new-site URL in one hop. */
const RHPNY_ONE_HOP = [
  ...hostRedirects("/", "https://regenhealthny.com/"),
  ...hostRedirects("/aesthetics", "https://regenhealthny.com/care/skin-and-aesthetics"),
  ...hostRedirects("/peptides", "https://regenhealthny.com/treatments/peptide-therapy"),
  ...hostRedirects("/longevity-program", "https://regenhealthny.com/care/longevity"),
  ...hostRedirects("/precision-hair-restoration-for-men-and-women", "https://regenhealthny.com/care/hair-restoration"),
  ...hostRedirects("/joint-back-orthopedic", "https://regenhealthny.com/care/joints-and-pain"),
  ...hostRedirects("/regenerative-medicine-for-joint-back-and-shoulder-pain", "https://regenhealthny.com/care/joints-and-pain"),
  ...hostRedirects("/mens-sexual-health", "https://regenhealthny.com/care/sexual-health"),
  ...hostRedirects("/womens-sexual-health", "https://regenhealthny.com/care/sexual-health"),
  ...hostRedirects("/locations/salt-lake-city", "https://regenhealthny.com/locations/new-york"),
  ...hostRedirects("/contact", "https://regenhealthny.com/locations/new-york"),
  ...hostRedirects("/contact-us", "https://regenhealthny.com/locations/new-york"),
  ...hostRedirects("/start", "https://regenhealthny.com/book"),
  ...hostRedirects("/book-a-consultation", "https://regenhealthny.com/book"),
  ...hostRedirects("/about/doctors/ajit-dhaliwal", "https://regenhealthny.com/physician/ajit-dhaliwal"),
  ...hostRedirects("/stem-cell-therapy", "https://regenhealthny.com/treatments/stem-cell-therapy"),
  ...hostRedirects("/prp", "https://regenhealthny.com/treatments/prp"),
  ...hostRedirects("/treatments/prp-and-bmc", "https://regenhealthny.com/treatments/prp"),
  ...hostRedirects("/exosomes", "https://regenhealthny.com/treatments/exosomes"),
  ...hostRedirects("/hormone-optimization", "https://regenhealthny.com/care/longevity"),
  ...hostRedirects("/hormone-optimization-for-men-and-women", "https://regenhealthny.com/care/longevity"),
  ...hostRedirects("/longevity-wellness", "https://regenhealthny.com/care/longevity"),
  ...hostRedirects("/blog/regenerative-medicine-salt-lake-city-utah-rhpny", "https://regenhealthny.com/locations/new-york"),
  ...hostRedirects("/blog/rhpny-salt-lake-city-regenerative-medicine-utah", "https://regenhealthny.com/locations/new-york"),
  ...hostRedirects(
    "/blog/oral-vs-topical-minoxidil-nyc-low-dose-hair-loss-safety-results",
    "https://regenhealthny.com/blog/androgenetic-alopecia-understanding-most-common-hair-loss",
  ),
  ...hostRedirects("/privacy", "https://regenhealthny.com/privacy-policy"),
  ...hostRedirects("/privacy-policy", "https://regenhealthny.com/privacy-policy"),
  ...hostRedirects("/terms", "https://regenhealthny.com/terms-and-conditions"),
  ...hostRedirects("/terms-and-conditions", "https://regenhealthny.com/terms-and-conditions"),

  // Remaining paths keep a 1:1 map onto the new host.
  ...hostRedirects("/:path*", "https://regenhealthny.com/:path*"),
];

const NOINDEX_HEADER = { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" };
const INDEX_HEADER = { key: "X-Robots-Tag", value: "index, follow" };
const NOINDEX_SOURCES = [
  "/patient-application",
  "/consult",
  "/consult/:path*",
  "/private-consult",
  "/consultation-requested",
  "/joint",
  "/joint/:path*",
  "/memberships",
  "/memberships/:path*",
  "/sms-opt-in",
  "/sms-terms",
  "/sms-privacy",
  "/qr",
  "/qr/:path*",
  "/20m-apply",
  "/20m-book",
  "/20m-confirmed",
  "/20m-infusion",
  "/20m-infusion-light-preview",
  "/hero-a",
  "/hero-b",
  "/hero-c",
  "/hero-d",
  "/hero-e",
  "/hero-f",
  "/hero-g",
];

const nextConfig: NextConfig = {
  trailingSlash: false,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Next 16 / Vercel only serve listed qualities; anything else 400s (INVALID_IMAGE_OPTIMIZE_REQUEST).
    qualities: [70, 75, 80],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // Keep main-site assets off /_next so funnel CSS/JS/fonts can use that path on the shared domain.
  assetPrefix: "/_site",
  // The site and the patient application have separate root layouts; app/global-not-found.tsx keeps the 404 page unchanged.
  experimental: { globalNotFound: true },
  async redirects() {
    return [
      // rhpny.com homepage goes to the new homepage (no UTMs, one hop).
      // Service slugs are mapped to the final care/treatment URL in one hop.
      ...RHPNY_ONE_HOP,
      { source: "/aesthetics", destination: "/care/skin-and-aesthetics", statusCode: 301 },
      { source: "/peptides", destination: "/treatments/peptide-therapy", statusCode: 301 },
      { source: "/longevity-program", destination: "/care/longevity", statusCode: 301 },
      {
        source: "/precision-hair-restoration-for-men-and-women",
        destination: "/care/hair-restoration",
        statusCode: 301,
      },
      { source: "/joint-back-orthopedic", destination: "/care/joints-and-pain", statusCode: 301 },
      {
        source: "/regenerative-medicine-for-joint-back-and-shoulder-pain",
        destination: "/care/joints-and-pain",
        statusCode: 301,
      },
      { source: "/mens-sexual-health", destination: "/care/sexual-health", statusCode: 301 },
      { source: "/womens-sexual-health", destination: "/care/sexual-health", statusCode: 301 },
      { source: "/locations/salt-lake-city", destination: "/locations/new-york", statusCode: 301 },
      { source: "/privacy", destination: "/privacy-policy", statusCode: 301 },
      { source: "/terms", destination: "/terms-and-conditions", statusCode: 301 },
      {
        source: "/blog/oral-vs-topical-minoxidil-nyc-low-dose-hair-loss-safety-results",
        destination: "/blog/androgenetic-alopecia-understanding-most-common-hair-loss",
        statusCode: 301,
      },
      // Old-site (rhpny.com) legacy and WordPress-style URL patterns. Funnel paths are untouched.
      ...LEGACY_REDIRECTS,
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Serve prefixed main-site assets from this deployment's /_next output.
        { source: "/_site/_next/:path*", destination: "/_next/:path*" },
        ...funnelRewrites,
        ...consultRewrites,
      ],
      // Fallback is not used for /_next/static on Vercel; funnel /_next is proxied in middleware.
    };
  },
  async headers() {
    return [
      // Preview and non-canonical hosts stay noindex. "/" is listed separately
      // because "/:path*" does not match the root in Next.js.
      { source: "/", missing: [{ type: "host" as const, value: "regenhealthny.com" }], headers: [NOINDEX_HEADER] },
      { source: "/:path*", missing: [{ type: "host" as const, value: "regenhealthny.com" }], headers: [NOINDEX_HEADER] },
      // Live apex is indexable by default.
      { source: "/", has: [{ type: "host" as const, value: "regenhealthny.com" }], headers: [INDEX_HEADER] },
      { source: "/:path*", has: [{ type: "host" as const, value: "regenhealthny.com" }], headers: [INDEX_HEADER] },
      // Funnel, consult, SMS, hero, and thank-you paths stay noindex on every host.
      ...NOINDEX_SOURCES.map((source) => ({ source, headers: [NOINDEX_HEADER] })),
    ];
  },
};


export default nextConfig;
