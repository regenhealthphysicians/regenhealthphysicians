import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  allPosts,
  allSlugs,
  extractFaqs,
  extractHeadings,
  formatDate,
  getPost,
  uniqueMetaTitle,
  relatedPosts,
} from "@/lib/blog";
import { blogImageUrl } from "@/lib/blogImages";
import { BlogHeader, BlogFooter } from "@/components/BlogChrome";
import ClientEnhancements from "@/components/ClientEnhancements";
import JsonLd from "@/components/JsonLd";
import { Crumbs, RelatedServices } from "@/components/Crumbs";
import { pageMetadata } from "@/lib/metadata";
import { blogPostingSchema, breadcrumbList, faqPage } from "@/lib/schema";
import { CATEGORY_RELATED } from "@/lib/internalLinks";
import { FDA_DISCLAIMER } from "@/lib/site";

export function generateStaticParams() {
  return allSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { robots: { index: false, follow: false } };
  const title = uniqueMetaTitle(post, allPosts());
  return pageMetadata({
    title,
    description: post.description,
    path: `/blog/${post.slug}`,
    image: post.featuredImage || undefined,
    type: "article",
    publishedTime: post.datePublished || undefined,
    modifiedTime: post.dateModified || undefined,
  });
}

function rewriteMdImages(md: string): string {
  return md.replace(/\]\((?:\.\.\/|\.\/)?(?:\/)?blog-images\/([^)]+)\)/g, (_m, file: string) => `](${blogImageUrl(file)})`);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const headings = extractHeadings(post.content);
  const faqs = extractFaqs(post.content);
  const related = relatedPosts(post, 3);
  // The old CMS put the article image first in the body; lift it into the header.
  let body = rewriteMdImages(post.content);
  let hero = post.heroImage;
  let heroAlt = post.title;
  const firstImg = body.match(/^\s*(?:#[^\n]*\n+)?\s*!\[([^\]]*)\]\(([^)]+)\)\s*\n/);
  if (firstImg) {
    hero = firstImg[2];
    heroAlt = firstImg[1] || post.title;
    body = body.replace(firstImg[0], (m) => m.replace(/!\[[^\]]*\]\([^)]+\)\s*\n/, ""));
  }
  const updated = post.dateModified && post.dateModified.slice(0, 10) !== post.date ? post.dateModified.slice(0, 10) : "";
  const crumbs = [
    { href: "/", name: "Home" },
    { href: "/blog", name: "Journal" },
    ...(post.categorySlug
      ? [{ href: `/blog/category/${post.categorySlug}`, name: post.category || "Category" }]
      : []),
    { href: `/blog/${post.slug}`, name: post.title },
  ];
  const relatedServices = post.categorySlug ? CATEGORY_RELATED[post.categorySlug] || [] : [];

  const schemas: object[] = [
    blogPostingSchema({
      title: post.title,
      description: post.description,
      url: `/blog/${post.slug}`,
      date: post.datePublished,
      dateModified: post.dateModified,
      section: post.category,
      image: hero || post.featuredImage || undefined,
      wordCount: post.wordCount,
    }),
    breadcrumbList(crumbs),
  ];
  const faq = faqs.length ? faqPage(faqs) : null;
  if (faq) schemas.push(faq);

  return (
    <div className="blog-page">
      <JsonLd data={schemas} />
      <BlogHeader />
      <article className="blog-article bp-article">
        <Crumbs items={crumbs} />
        <header className="bp-article-head">
          <p className="bp-kicker">
            <Link href="/blog">The Journal</Link>
            {post.categorySlug ? (
              <>
                {" · "}
                <Link href={`/blog/category/${post.categorySlug}`}>{post.category}</Link>
              </>
            ) : post.category ? (
              <> · {post.category}</>
            ) : null}
          </p>
          <h1>{post.title}</h1>
          {post.description ? <p className="bp-dek">{post.description}</p> : null}
          <div className="bp-byline">
            <span className="bp-avatar" aria-hidden="true">R</span>
            <div>
              <p className="bp-byline-name">Regen Health Physicians</p>
              <p className="bp-meta">
                {post.date ? (
                  <>
                    Published <time dateTime={post.datePublished}>{formatDate(post.date)}</time>
                  </>
                ) : null}
                {updated ? (
                  <>
                    {" · "}Updated <time dateTime={post.dateModified}>{formatDate(updated)}</time>
                  </>
                ) : null}
                {post.readingTime ? ` · ${post.readingTime} min read` : ""}
              </p>
            </div>
          </div>
        </header>
        {hero ? (
          <figure className="bp-hero-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero} alt={heroAlt} width={1200} height={800} fetchPriority="high" />
          </figure>
        ) : null}
        {headings.length > 2 ? (
          <details className="bp-toc" open>
            <summary>In this article</summary>
            <ol>
              {headings.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
            </ol>
          </details>
        ) : null}
        <div className="prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => {
                const text = String(children).trim();
                if (text === post.title.trim()) return null;
                return <h2 id={slugify(text)}>{children}</h2>;
              },
              h2: ({ children, ...props }) => {
                const text = String(children);
                return (
                  <h2 id={slugify(text)} {...props}>
                    {children}
                  </h2>
                );
              },
              img: ({ src, alt }) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={typeof src === "string" ? src : undefined}
                  alt={alt || post.title}
                  loading="lazy"
                  decoding="async"
                />
              ),
              table: ({ children }) => (
                <div className="bp-table">
                  <table>{children}</table>
                </div>
              ),
            }}
          >
            {body}
          </ReactMarkdown>
        </div>
        <aside className="bp-disclaimer" aria-label="Medical disclaimer">
          <p>{FDA_DISCLAIMER}</p>
        </aside>
        <div className="bp-inline-cta">
          <div>
            <p className="bp-kicker">Talk it through with a physician</p>
            <p className="bp-inline-cta-title">Get a written plan for your own situation.</p>
          </div>
          <Link href="/book" className="btn-pill">
            Book a consultation
          </Link>
        </div>
        <RelatedServices links={relatedServices} />
      </article>
      {related.length ? (
        <section className="bp-related-wrap" aria-labelledby="related-heading">
          <div className="bp-related-inner">
            <p className="bp-kicker">Keep reading</p>
            <h2 id="related-heading">Related articles</h2>
            <div className="bp-grid bp-grid-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/blog/${r.slug}`} className="bp-card">
                  <div className="bp-card-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.featuredImage} alt="" width={1200} height={800} loading="lazy" decoding="async" />
                  </div>
                  <div className="bp-card-copy">
                    <p className="bp-kicker">{r.category || "Journal"}</p>
                    <h3>{r.title}</h3>
                    <p className="bp-meta">
                      {r.date ? formatDate(r.date) : ""}
                      {r.readingTime ? ` · ${r.readingTime} min read` : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <div className="blog-hub" style={{ paddingTop: 0 }}>
        <div className="blog-cta-band">
          <h2>A written plan before you commit.</h2>
          <p>Questions about your own care belong in a consultation. In person on Madison Avenue or by phone.</p>
          <Link href="/book" className="btn-pill">
            Book a consultation
          </Link>
        </div>
      </div>
      <BlogFooter />
      <ClientEnhancements />
    </div>
  );
}
