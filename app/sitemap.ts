import type { MetadataRoute } from "next";
import { ARTIFACT_ROUTES } from "@/lib/routes";
import { allPosts } from "@/lib/blog";
import { BLOG_CATEGORIES } from "@/lib/categories";
import { SEO_LANDINGS } from "@/lib/seoLandings";
import { ALWAYS_NOINDEX, SITE_ORIGIN } from "@/lib/site";

const SKIP = new Set(["/consultation-requested", "/privacy", "/terms", ...ALWAYS_NOINDEX]);

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = SITE_ORIGIN;
  const pages: MetadataRoute.Sitemap = ARTIFACT_ROUTES.filter((r) => !SKIP.has(r.path)).map((r) => ({
    url: r.path === "/" ? origin : `${origin}${r.path}`,
    changeFrequency: r.path === "/privacy" || r.path === "/privacy-policy" || r.path === "/terms" || r.path === "/terms-and-conditions" ? "yearly" : "weekly",
    priority: r.path === "/" ? 1 : r.path === "/privacy" || r.path === "/privacy-policy" || r.path === "/terms" || r.path === "/terms-and-conditions" ? 0.3 : 0.7,
  }));
  pages.push({ url: `${origin}/blog`, changeFrequency: "weekly", priority: 0.6 });
  pages.push({ url: `${origin}/articles`, changeFrequency: "weekly", priority: 0.6 });
  pages.push({ url: `${origin}/partners`, changeFrequency: "monthly", priority: 0.6 });
  pages.push({ url: `${origin}/chronic-disease`, changeFrequency: "monthly", priority: 0.5 });
  for (const post of allPosts()) {
    pages.push({
      url: `${origin}/blog/${post.slug}`,
      lastModified: post.dateModified || post.datePublished || undefined,
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }
  for (const c of BLOG_CATEGORIES) {
    pages.push({ url: `${origin}/blog/category/${c.slug}`, changeFrequency: "weekly", priority: 0.5 });
  }
  for (const s of SEO_LANDINGS) {
    pages.push({ url: `${origin}/${s.slug}`, changeFrequency: "monthly", priority: 0.6 });
  }
  return pages;
}
