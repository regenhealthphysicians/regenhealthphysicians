import type { Metadata } from "next";
import { BlogHeader, BlogFooter } from "@/components/BlogChrome";
import ClientEnhancements from "@/components/ClientEnhancements";
import { Crumbs } from "@/components/Crumbs";
import { pageMetadata } from "@/lib/metadata";
import JsonLd from "@/components/JsonLd";
import { breadcrumbList, webPageSchema } from "@/lib/schema";
import SoroBlogEmbed, { SORO_API_BASE } from "@/components/SoroBlogEmbed";
import SoroReviewerByline from "@/components/SoroReviewerByline";
import { reviewerForPublished } from "@/lib/soroReviewer";
import { soroArticleGraph, type SoroArticleMeta } from "@/lib/soroSchema";

const DESCRIPTION =
  "Articles from Regen Health Physicians on regenerative medicine, joint pain, recovery, longevity, hair and skin, written for patients in New York City.";

export const metadata: Metadata = pageMetadata({
  title: "Articles | Regen Health Physicians",
  description: DESCRIPTION,
  path: "/articles",
});

// Soro's article JSON endpoint (same one the embed script calls). Revalidated every 10 minutes so new articles are picked up without a redeploy.
async function loadSoroArticle(slug: string): Promise<SoroArticleMeta | null> {
  try {
    const res = await fetch(SORO_API_BASE + "/articles/" + encodeURIComponent(slug), { next: { revalidate: 600 } });
    if (!res.ok) return null;
    const a = await res.json();
    if (!a || typeof a.slug !== "string" || typeof a.title !== "string" || typeof a.isoDate !== "string") return null;
    return { slug: a.slug, title: a.title, excerpt: a.excerpt, isoDate: a.isoDate, image: a.image };
  } catch {
    return null;
  }
}

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const post = typeof sp.post === "string" && /^[a-z0-9][a-z0-9-]{0,200}$/i.test(sp.post) ? sp.post : null;
  const article = post ? await loadSoroArticle(post) : null;
  const graph = article ? soroArticleGraph(article) : null;
  const reviewer = article ? reviewerForPublished(article.isoDate) : null;

  const crumbs = [
    { href: "/", name: "Home" },
    { href: "/articles", name: "Articles" },
  ];
  return (
    <div className="blog-page">
      <JsonLd
        data={[
          webPageSchema({ name: "Articles | Regen Health Physicians", description: DESCRIPTION, url: "/articles" }),
          breadcrumbList(crumbs),
          ...(graph ? [graph] : []),
        ]}
      />
      <BlogHeader />
      <main className="blog-hub bp">
        <Crumbs items={crumbs} />
        <header className="bp-hero">
          <h1>Articles</h1>
          <p className="bp-lede">
            Plain-language articles on joints, recovery, longevity, hair, skin and the science behind them, written
            for patients in New York City.
          </p>
        </header>
        {reviewer ? (
          <p className="rh-reviewer-ssr">
            Medically reviewed by {reviewer.name}, {reviewer.credentials}, {reviewer.role}.
          </p>
        ) : null}
        <SoroBlogEmbed />
        <SoroReviewerByline />
      </main>
      <BlogFooter />
      <ClientEnhancements />
    </div>
  );
}
