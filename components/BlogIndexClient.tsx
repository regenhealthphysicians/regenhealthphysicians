"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { BlogCard } from "@/lib/blog";
import { BLOG_CATEGORIES } from "@/lib/categories";

const PAGE = 12;
const DATE_FMT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function fmt(d: string): string {
  if (!d) return "";
  const t = new Date(d.length === 10 ? `${d}T00:00:00Z` : d);
  return isNaN(t.getTime()) ? "" : DATE_FMT.format(t);
}

function Meta({ p }: { p: BlogCard }) {
  return (
    <p className="bp-meta">
      {p.date ? <time dateTime={p.date}>{fmt(p.date)}</time> : null}
      {p.date && p.readingTime ? <span aria-hidden="true"> · </span> : null}
      {p.readingTime ? `${p.readingTime} min read` : null}
    </p>
  );
}

export default function BlogIndexClient({
  posts,
  initialCategory = "",
  initialQuery = "",
  showFeatured = true,
}: {
  posts: BlogCard[];
  initialCategory?: string;
  initialQuery?: string;
  showFeatured?: boolean;
}) {
  const [query, setQuery] = useState(initialQuery);
  const category = initialCategory;
  // Topic pages list every article; the main index pages through them (all links stay in the HTML for crawlers).
  const [visible, setVisible] = useState(category ? 1000 : PAGE);

  const chipsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    // Bring the active topic chip into view on phones without moving the page vertically.
    const nav = chipsRef.current;
    const on = nav?.querySelector<HTMLElement>(".is-on");
    if (nav && on && nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft = Math.max(0, on.offsetLeft - nav.offsetLeft - 16);
    }
  }, []);

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const p of posts) if (p.categorySlug) m[p.categorySlug] = (m[p.categorySlug] || 0) + 1;
    return m;
  }, [posts]);

  const pool = useMemo(() => (category ? posts.filter((p) => p.categorySlug === category) : posts), [posts, category]);
  const q = query.trim().toLowerCase();
  const featured = showFeatured && !q ? pool[0] : undefined;
  const secondary = showFeatured && !q ? pool.slice(1, 3) : [];

  const filtered = useMemo(() => {
    const skip = new Set([featured?.slug, ...secondary.map((s) => s.slug)].filter(Boolean) as string[]);
    return pool.filter((p) => {
      if (skip.has(p.slug)) return false;
      if (!q) return true;
      return `${p.title} ${p.description} ${p.category}`.toLowerCase().includes(q);
    });
  }, [pool, q, featured, secondary]);

  const shown = filtered.slice(0, visible);
  const rest = filtered.slice(visible);

  return (
    <>
      <div className="bp-toolbar">
        <label className="bp-search">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M20 20l-3.6-3.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            placeholder="Search articles, e.g. knee, PRP, peptides"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(category ? 1000 : PAGE);
            }}
            aria-label="Search articles"
          />
        </label>
        <nav className="bp-chips" aria-label="Topics" ref={chipsRef}>
          <Link href="/blog" className={!category ? "is-on" : ""} aria-current={!category ? "page" : undefined}>
            All <span>{category ? "" : posts.length}</span>
          </Link>
          {BLOG_CATEGORIES.filter((c) => counts[c.slug] || c.slug === category).map((c) => (
            <Link
              key={c.slug}
              href={`/blog/category/${c.slug}`}
              className={category === c.slug ? "is-on" : ""}
              aria-current={category === c.slug ? "page" : undefined}
            >
              {c.label} {counts[c.slug] ? <span>{counts[c.slug]}</span> : null}
            </Link>
          ))}
        </nav>
      </div>

      {featured ? (
        <section className="bp-lead" aria-label="Featured articles">
          <Link href={`/blog/${featured.slug}`} className="bp-feature">
            <div className="bp-feature-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={featured.featuredImage} alt="" width={1200} height={800} fetchPriority="high" />
            </div>
            <div className="bp-feature-copy">
              <p className="bp-kicker">Latest · {featured.category || "Journal"}</p>
              <h2>{featured.title}</h2>
              {featured.description ? <p className="bp-dek">{featured.description}</p> : null}
              <Meta p={featured} />
              <span className="bp-readmore">Read the article <span aria-hidden="true">→</span></span>
            </div>
          </Link>
          {secondary.length ? (
            <div className="bp-secondary">
              {secondary.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="bp-mini">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.featuredImage} alt="" width={1200} height={800} loading="lazy" />
                  <div>
                    <p className="bp-kicker">{p.category || "Journal"}</p>
                    <h3>{p.title}</h3>
                    <Meta p={p} />
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      <div className="bp-section-head">
        <h2>{q ? `Results for “${query.trim()}”` : category ? "All articles in this topic" : "All articles"}</h2>
        <p className="bp-meta" aria-live="polite">
          {filtered.length + (q ? 0 : (featured ? 1 : 0) + secondary.length)} article
          {filtered.length === 1 && !featured ? "" : "s"}
        </p>
      </div>

      {shown.length ? (
        <div className="bp-grid">
          {shown.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="bp-card">
              <div className="bp-card-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.featuredImage} alt="" width={1200} height={800} loading="lazy" decoding="async" />
              </div>
              <div className="bp-card-copy">
                <p className="bp-kicker">{p.category || "Journal"}</p>
                <h3>{p.title}</h3>
                {p.description ? <p className="bp-excerpt">{p.description}</p> : null}
                <Meta p={p} />
              </div>
            </Link>
          ))}
        </div>
      ) : null}
      {!shown.length ? (
        <div className="bp-empty">
          <p>No articles match “{query.trim()}”.</p>
          <button type="button" onClick={() => setQuery("")}>
            Clear search
          </button>
        </div>
      ) : null}

      {visible < filtered.length ? (
        <div className="bp-more">
          <button type="button" onClick={() => setVisible((n) => n + PAGE)}>
            Show more articles
          </button>
          <p className="bp-meta">
            Showing {shown.length} of {filtered.length}
          </p>
        </div>
      ) : null}
      {rest.length ? (
        <details className="bp-archive">
          <summary>Browse the full archive ({rest.length} more)</summary>
          <ul>
            {rest.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`}>{p.title}</Link>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}
