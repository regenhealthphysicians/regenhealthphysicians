import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SeoLanding from "@/components/SeoLanding";
import { SEO_BY_SLUG, allSeoSlugs } from "@/lib/seoLandings";
import { postsMatching } from "@/lib/blog";
import { pageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return allSeoSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = SEO_BY_SLUG[slug];
  if (!page) return { robots: { index: false, follow: false } };
  return pageMetadata({
    title: page.title,
    description: page.description,
    path: `/${page.slug}`,
  });
}

export default async function SeoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = SEO_BY_SLUG[slug];
  if (!page) notFound();
  const related = postsMatching(page.keywords, 5);
  return <SeoLanding page={page} related={related} />;
}
