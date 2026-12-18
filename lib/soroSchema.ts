import { SITE_NAME, SITE_ORIGIN } from "./site";
import { CLINIC_ID, PHYSICIAN_ID, WEBSITE_ID } from "./schema";
import { reviewerForPublished, type Reviewer } from "./soroReviewer";

export type SoroArticleMeta = {
  slug: string;
  title: string;
  excerpt?: string;
  isoDate: string;
  image?: string;
};

export function articleUrl(slug: string) {
  return SITE_ORIGIN + "/articles?post=" + encodeURIComponent(slug);
}

export function reviewerPerson(r: Reviewer) {
  const base: Record<string, unknown> = {
    "@type": r.id === "ajit-dhaliwal" ? ["Person", "Physician"] : "Person",
    ...(r.id === "ajit-dhaliwal" ? { "@id": PHYSICIAN_ID } : {}),
    name: r.personName + (r.credentials ? ", " + r.credentials : ""),
    ...(r.honorificPrefix ? { honorificPrefix: r.honorificPrefix } : {}),
    ...(r.honorificSuffix ? { honorificSuffix: r.honorificSuffix } : {}),
    jobTitle: r.role,
    url: SITE_ORIGIN + r.bioHref,
    image: SITE_ORIGIN + r.photo,
    worksFor: { "@id": CLINIC_ID },
  };
  return base;
}

/** MedicalWebPage (carries reviewedBy) plus the BlogPosting it describes, for one Soro article. */
export function soroArticleGraph(a: SoroArticleMeta) {
  const reviewer = reviewerForPublished(a.isoDate);
  if (!reviewer) return null;
  const url = articleUrl(a.slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebPage", "MedicalWebPage"],
        "@id": url + "#webpage",
        url,
        name: a.title,
        description: a.excerpt || undefined,
        datePublished: a.isoDate,
        inLanguage: "en-US",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": url + "#article" },
        reviewedBy: reviewerPerson(reviewer),
      },
      {
        "@type": "BlogPosting",
        "@id": url + "#article",
        headline: a.title,
        description: a.excerpt || undefined,
        datePublished: a.isoDate,
        url,
        mainEntityOfPage: { "@id": url + "#webpage" },
        image: a.image || undefined,
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_ORIGIN },
        publisher: { "@id": CLINIC_ID },
        inLanguage: "en-US",
      },
    ],
  };
}
