import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allCards, postsInCategory } from "@/lib/blog";
import { BLOG_CATEGORIES, categoryBySlug } from "@/lib/categories";
import { BlogHeader, BlogFooter } from "@/components/BlogChrome";
import BlogIndexClient from "@/components/BlogIndexClient";
import ClientEnhancements from "@/components/ClientEnhancements";
import { Crumbs, RelatedServices } from "@/components/Crumbs";
import { pageMetadata, robotsMeta } from "@/lib/metadata";
import JsonLd from "@/components/JsonLd";
import { breadcrumbList, webPageSchema } from "@/lib/schema";
import { CATEGORY_RELATED } from "@/lib/internalLinks";

const CATEGORY_INTRO: Record<string, string> = {
  "joints-and-pain": "Knee, shoulder, hip, back and tendon conditions, and how physicians weigh non-surgical options such as PRP against conventional care.",
  recovery: "Sports injuries, post-procedure healing and chronic conditions, explained for patients in New York City.",
  longevity: "Hormones, metabolic health, sleep and the measurable markers behind healthy aging.",
  hair: "Causes of thinning and shedding in men and women, and what evaluation and treatment involve.",
  skin: "Collagen, scarring, texture and regenerative aesthetics, with realistic expectations.",
  "sexual-health": "Hormonal and vascular contributors to sexual health for men and women, and how care is approached.",
  peptides: "What individual peptides are, what the evidence says, and how sourcing and monitoring work.",
  "stem-cells": "Stem cells, exosomes and other biologics: the science, the FDA status and the open questions.",
};

export function generateStaticParams() {
  return BLOG_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = categoryBySlug(slug);
  if (!cat) return { robots: robotsMeta() };
  return pageMetadata({
    title: `${cat.label} articles | Regen Health Physicians`,
    description: `Educational articles on ${cat.label.toLowerCase()} from Regen Health Physicians in New York City.`,
    path: `/blog/category/${slug}`,
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = categoryBySlug(slug);
  if (!cat) notFound();
  const count = postsInCategory(slug).length;
  const intro = CATEGORY_INTRO[slug] || "Educational articles from Regen Health Physicians in New York City.";
  const crumbs = [
    { href: "/", name: "Home" },
    { href: "/blog", name: "Journal" },
    { href: `/blog/category/${slug}`, name: cat.label },
  ];
  const related = CATEGORY_RELATED[slug] || [];
  return (
    <div className="blog-page">
      <JsonLd
        data={[
          webPageSchema({
            name: `${cat.label} articles | Regen Health Physicians`,
            description: `Educational articles on ${cat.label.toLowerCase()} from Regen Health Physicians in New York City.`,
            url: `/blog/category/${slug}`,
          }),
          breadcrumbList(crumbs),
        ]}
      />
      <BlogHeader />
      <main className="blog-hub bp">
        <Crumbs items={crumbs} />
        <header className="bp-hero">
          <p className="bp-kicker">
            <Link href="/blog">The Journal</Link> · {count} articles
          </p>
          <h1>{cat.label}</h1>
          <p className="bp-lede">{intro}</p>
        </header>
        <BlogIndexClient posts={allCards()} initialCategory={slug} />
        <RelatedServices links={related} heading="Related care" />
        <div className="blog-cta-band">
          <h2>Questions about your own care?</h2>
          <p>A consultation is the place to ask them. No obligation. In person or by phone.</p>
          <Link href="/book" className="btn-pill">
            Book a consultation
          </Link>
        </div>
      </main>
      <BlogFooter />
      <ClientEnhancements />
    </div>
  );
}
