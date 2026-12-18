import Link from "next/link";
import { SORO_API_BASE } from "@/components/SoroBlogEmbed";
import { reviewerForPublished } from "@/lib/soroReviewer";

// "Latest" strip at the top of the Journal (/blog): newest Soro articles with the rotating physician byline.
// Fetched on the server and revalidated every 10 minutes, so new Soro articles appear without a redeploy.
// Any failure (network, bad JSON, empty list) renders nothing, so /blog is never affected.

const MAX = 6;

type SoroItem = { slug: string; title: string; excerpt?: string; isoDate: string; image?: string };

const DATE_FMT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" });

async function loadLatest(): Promise<SoroItem[]> {
  try {
    const res = await fetch(SORO_API_BASE + "/articles", { next: { revalidate: 600 } });
    if (!res.ok) return [];
    const data = await res.json();
    const list: unknown = data && (data as { articles?: unknown }).articles;
    if (!Array.isArray(list)) return [];
    const items: SoroItem[] = [];
    for (const a of list) {
      if (!a || typeof a.slug !== "string" || typeof a.title !== "string" || typeof a.isoDate !== "string") continue;
      if (!/^[a-z0-9][a-z0-9-]{0,200}$/i.test(a.slug)) continue;
      const t = new Date(a.isoDate).getTime();
      if (Number.isNaN(t)) continue;
      items.push({
        slug: a.slug,
        title: a.title,
        excerpt: typeof a.excerpt === "string" ? a.excerpt : undefined,
        isoDate: a.isoDate,
        image: typeof a.image === "string" && a.image.startsWith("https://") ? a.image : undefined,
      });
    }
    items.sort((x, y) => new Date(y.isoDate).getTime() - new Date(x.isoDate).getTime());
    return items.slice(0, MAX);
  } catch {
    return [];
  }
}

export default async function SoroLatestSection() {
  const items = await loadLatest();
  if (!items.length) return null;
  return (
    <section className="bp-latest" aria-labelledby="bp-latest-title">
      <div className="bp-section-head bp-latest-head">
        <h2 id="bp-latest-title">Latest from our physicians</h2>
        <Link href="/articles" className="bp-latest-all">
          View all <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="bp-grid">
        {items.map((a) => {
          const reviewer = reviewerForPublished(a.isoDate);
          return (
            <Link key={a.slug} href={"/articles?post=" + encodeURIComponent(a.slug)} className="bp-card">
              {a.image ? (
                <div className="bp-card-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.image} alt="" width={1200} height={800} loading="lazy" decoding="async" />
                </div>
              ) : null}
              <div className="bp-card-copy">
                <p className="bp-kicker">Latest</p>
                <h3>{a.title}</h3>
                {a.excerpt ? <p className="bp-excerpt">{a.excerpt}</p> : null}
                {reviewer ? (
                  <p className="bp-latest-byline">
                    Medically reviewed by {reviewer.name}, {reviewer.credentials}
                  </p>
                ) : null}
                <p className="bp-meta">
                  <time dateTime={a.isoDate}>{DATE_FMT.format(new Date(a.isoDate))}</time>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
