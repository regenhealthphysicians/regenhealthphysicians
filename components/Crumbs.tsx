import Link from "next/link";
import type { Crumb, SeoLink } from "@/lib/internalLinks";
import { ENTITY_BLURB } from "@/lib/site";

export function Crumbs({ items }: { items: Crumb[] }) {
  if (!items.length) return null;
  return (
    <nav className="seo-crumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((c, i) => (
          <li key={`${c.href}-${i}`}>
            {i === items.length - 1 ? (
              <span aria-current="page">{c.name}</span>
            ) : (
              <Link href={c.href}>{c.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function KeyFacts({ facts, heading = "Key facts" }: { facts: string[]; heading?: string }) {
  if (!facts.length) return null;
  return (
    <aside className="seo-facts" aria-label="Key facts">
      <h2>{heading}</h2>
      <ul>
        {facts.map((f) => (
          <li key={f.slice(0, 48)}>{f}</li>
        ))}
      </ul>
      <p className="seo-entity">{ENTITY_BLURB}</p>
    </aside>
  );
}

export function RelatedServices({ links, heading = "Related care and reading" }: { links: SeoLink[]; heading?: string }) {
  if (!links.length) return null;
  return (
    <section className="seo-related-services">
      <h2>{heading}</h2>
      <div className="seo-links">
        {links.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
