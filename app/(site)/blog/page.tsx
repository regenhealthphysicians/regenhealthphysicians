import type { Metadata } from "next";
import Link from "next/link";
import { allCards } from "@/lib/blog";
import { BlogHeader, BlogFooter } from "@/components/BlogChrome";
import BlogIndexClient from "@/components/BlogIndexClient";
import SoroLatestSection from "@/components/SoroLatestSection";
import ClientEnhancements from "@/components/ClientEnhancements";
import { Crumbs, RelatedServices } from "@/components/Crumbs";
import { pageMetadata } from "@/lib/metadata";
import JsonLd from "@/components/JsonLd";
import { breadcrumbList, webPageSchema } from "@/lib/schema";

export const metadata: Metadata = pageMetadata({
  title: "Regenerative Medicine Journal | Regen Health Physicians",
  description:
    "Physician-led articles on joint pain, PRP, stem cells, peptides, hormones, hair and skin from Regen Health Physicians on Madison Avenue, New York City.",
  path: "/blog",
});

const careLinks = [
  { href: "/care/joints-and-pain", label: "Joints and pain" },
  { href: "/care/recovery", label: "Recovery" },
  { href: "/care/longevity", label: "Longevity" },
  { href: "/care/hair-restoration", label: "Hair restoration" },
  { href: "/care/skin-and-aesthetics", label: "Skin and aesthetics" },
  { href: "/care/sexual-health", label: "Sexual health" },
  { href: "/learn", label: "Learn" },
];

export default async function BlogIndex({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const posts = allCards();
  const q = (await searchParams)?.q || "";
  const crumbs = [
    { href: "/", name: "Home" },
    { href: "/blog", name: "Journal" },
  ];
  return (
    <div className="blog-page">
      <JsonLd
        data={[
          webPageSchema({
            name: "The Journal | Regen Health Physicians",
            description:
              "Physician-led articles on joint pain, PRP, stem cells, peptides, hormones, hair and skin from Regen Health Physicians in New York City.",
            url: "/blog",
          }),
          breadcrumbList(crumbs),
        ]}
      />
      <BlogHeader />
      <main className="blog-hub bp">
        <Crumbs items={crumbs} />
        <header className="bp-hero">
          <p className="bp-kicker">The Journal · {posts.length} articles</p>
          <h1>
            Clear answers on <em>regenerative care.</em>
          </h1>
          <p className="bp-lede">
            Plain-language articles on joints, recovery, longevity, hair, skin and the science behind them, written
            for patients in New York City.
          </p>
        </header>
        <SoroLatestSection />
        <BlogIndexClient posts={posts} initialQuery={q} />
        <RelatedServices links={careLinks} heading="Explore care areas" />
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
