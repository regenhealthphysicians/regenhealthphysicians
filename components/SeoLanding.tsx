import Link from "next/link";
import type { SeoLanding as SeoLandingType } from "@/lib/seoLandings";
import type { BlogCard } from "@/lib/blog";
import { BlogHeader, BlogFooter } from "@/components/BlogChrome";
import ClientEnhancements from "@/components/ClientEnhancements";
import JsonLd from "@/components/JsonLd";
import { Crumbs, KeyFacts, RelatedServices } from "@/components/Crumbs";
import { breadcrumbList, faqPage, medicalProcedureSchema, serviceSchema, webPageSchema } from "@/lib/schema";
import { CATEGORY_RELATED } from "@/lib/internalLinks";

const PROCEDURE_SLUGS = new Set([
  "prp-knee-pain-nyc",
  "stem-cell-therapy-knee-nyc",
  "prp-hair-loss-nyc",
  "shoulder-pain-treatment-nyc",
  "back-pain-regenerative-nyc",
  "exosome-therapy-nyc",
  "rotator-cuff-treatment-nyc",
  "meniscus-tear-treatment-nyc",
]);

function categoryFromKicker(kicker: string): string | null {
  const k = kicker.toLowerCase();
  if (k.includes("joint")) return "joints-and-pain";
  if (k.includes("hair")) return "hair";
  if (k.includes("recover")) return "recovery";
  if (k.includes("peptide")) return "peptides";
  if (k.includes("exosome") || k.includes("stem")) return "stem-cells";
  return null;
}

export default function SeoLanding({ page, related }: { page: SeoLandingType; related: BlogCard[] }) {
  const crumbs = [
    { href: "/", name: "Home" },
    { href: page.careLinks[0]?.href || "/learn", name: page.kicker },
    { href: `/${page.slug}`, name: page.h1.replace(/\.$/, "") },
  ];
  const facts = [...page.overview];
  const cat = categoryFromKicker(page.kicker);
  const extraRelated = [
    ...page.careLinks,
    ...(cat ? CATEGORY_RELATED[cat] || [] : []),
  ].filter((l, i, arr) => arr.findIndex((x) => x.href === l.href) === i);

  const schemas: object[] = [
    webPageSchema({ name: page.title, description: page.description, url: `/${page.slug}`, kind: "MedicalWebPage" }),
    breadcrumbList(crumbs),
    serviceSchema({ name: page.h1.replace(/\.$/, ""), description: page.description, url: `/${page.slug}` }),
    faqPage(page.faqs)!,
  ];
  if (PROCEDURE_SLUGS.has(page.slug)) {
    schemas.push(
      medicalProcedureSchema({ name: page.h1.replace(/\.$/, ""), description: page.description, url: `/${page.slug}` })
    );
  }

  return (
    <div className="blog-page seo-page">
      <JsonLd data={schemas} />
      <BlogHeader />
      <header className="seo-hero">
        <div className="wrap">
          <Crumbs items={crumbs} />
          <p className="blog-kicker">{page.kicker} · New York City</p>
          <h1>{page.h1}</h1>
          <p>{page.overview[0]}</p>
          <p style={{ marginTop: 24 }}>
            <Link href="/book" className="btn-pill">
              Book a consultation
            </Link>
          </p>
        </div>
      </header>
      <main className="seo-body">
        <KeyFacts facts={facts} />
        <section>
          <h2>An overview</h2>
          {page.overview.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </section>
        <section>
          <h2>{page.approachHeading}</h2>
          {page.approach.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
          <RelatedServices links={extraRelated} heading="Related care" />
        </section>
        <section>
          <h2>What a consultation covers</h2>
          <ol>
            {page.process.map((s) => (
              <li key={s.slice(0, 24)}>{s}</li>
            ))}
          </ol>
        </section>
        <section>
          <h2>Questions people ask</h2>
          <div className="seo-faq">
            {page.faqs.map((f) => (
              <details key={f.question}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
        {related.length ? (
          <section>
            <h2>Related reading</h2>
            <div className="seo-related">
              {related.map((r) => (
                <Link key={r.slug} href={`/blog/${r.slug}`}>
                  {r.category ? <p className="blog-kicker">{r.category}</p> : null}
                  <h3>{r.title}</h3>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
        <div className="blog-cta-band" style={{ marginTop: 48 }}>
          <h2>Start with a consultation.</h2>
          <p>In person at 575 Madison Avenue, Suite 2300, or by phone. No obligation. We reply within one business day.</p>
          <Link href="/book" className="btn-pill">
            Book a consultation
          </Link>
        </div>
        <p className="blog-meta" style={{ marginTop: 32 }}>
          Stem cell, MUSE cell and exosome products are not approved by the FDA to treat any condition. PRP is prepared with FDA-cleared devices, but its use for the purposes described here is not
          FDA-approved. Information on this page is educational and is not medical advice. Individual results vary, and
          no outcome is guaranteed.
        </p>
      </main>
      <BlogFooter />
      <ClientEnhancements />
    </div>
  );
}
