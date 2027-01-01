import {
  ADDRESS,
  CLINIC_IMAGE_PATH,
  EMAIL,
  LEGAL_NAME,
  LOGO_PATH,
  OG_IMAGE_PATH,
  PHONE_SCHEMA,
  SITE_NAME,
  SOCIAL_PROFILES,
  SITE_ORIGIN,
  WEEKDAY_HOURS,
  absoluteAsset,
  absoluteUrl,
} from "./site";

export const CLINIC_ID = `${SITE_ORIGIN}/#clinic`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
export const PHYSICIAN_ID = `${SITE_ORIGIN}/physician/ajit-dhaliwal#person`;

const address = {
  "@type": "PostalAddress",
  ...ADDRESS,
};

const hours = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: WEEKDAY_HOURS.opens,
    closes: WEEKDAY_HOURS.closes,
  },
];

/** MedicalClinic + Organization. AggregateRating is omitted: Google reviews are cited in visible copy only. */
export function clinicOrganization() {
  return {
    "@type": ["MedicalClinic", "MedicalBusiness", "Organization"],
    "@id": CLINIC_ID,
    name: SITE_NAME,
    legalName: LEGAL_NAME,
    alternateName: ["RHPNY", "Regen Health Physicians NYC"],
    url: SITE_ORIGIN,
    telephone: PHONE_SCHEMA,
    email: EMAIL,
    image: [absoluteAsset(CLINIC_IMAGE_PATH), absoluteAsset(LOGO_PATH), absoluteAsset(OG_IMAGE_PATH)],
    logo: absoluteAsset(LOGO_PATH),
    address,
    openingHoursSpecification: hours,
    areaServed: [
      { "@type": "City", name: "New York" },
      { "@type": "AdministrativeArea", name: "New York" },
    ],
    sameAs: SOCIAL_PROFILES.map((p) => p.href),
    founder: { "@id": PHYSICIAN_ID },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "appointments",
        telephone: PHONE_SCHEMA,
        email: EMAIL,
        areaServed: "US-NY",
        availableLanguage: "English",
      },
    ],
    availableService: [
      { "@type": "MedicalProcedure", name: "Stem cell therapy", url: absoluteUrl("/treatments/stem-cell-therapy") },
      { "@type": "MedicalProcedure", name: "PRP therapy", url: absoluteUrl("/treatments/prp") },
      { "@type": "MedicalProcedure", name: "Exosome therapy", url: absoluteUrl("/treatments/exosomes") },
      { "@type": "MedicalProcedure", name: "The MUSE Combo Program", url: absoluteUrl("/treatments/20m-program") },
      { "@type": "MedicalProcedure", name: "Peptide therapy", url: absoluteUrl("/treatments/peptide-therapy") },
      { "@type": "Service", name: "Six-month programs", url: absoluteUrl("/six-month-programs") },
      { "@type": "MedicalProcedure", name: "Hair restoration", url: absoluteUrl("/care/hair-restoration") },
      { "@type": "Service", name: "Skin and aesthetics", url: absoluteUrl("/care/skin-and-aesthetics") },
      { "@type": "MedicalProcedure", name: "Sexual health evaluation", url: absoluteUrl("/care/sexual-health") },
      { "@type": "MedicalProcedure", name: "Joint care and recovery programs", url: absoluteUrl("/care/joints-and-pain") },
    ],
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_ORIGIN,
    name: SITE_NAME,
    publisher: { "@id": CLINIC_ID },
    inLanguage: "en-US",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_ORIGIN}/blog?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [clinicOrganization(), websiteSchema()],
  };
}

/** Credentials limited to those stated on the redesign physician page. */
export function physicianSchema() {
  return {
    "@context": "https://schema.org",
    // Person carries the individual's properties (honorific, jobTitle, alumniOf, worksFor); Physician adds the medical type.
    "@type": ["Person", "Physician"],
    "@id": PHYSICIAN_ID,
    name: "Ajit Dhaliwal, MD, MBA",
    alternateName: "Ajitpal Dhaliwal",
    honorificPrefix: "Dr.",
    honorificSuffix: "MD, MBA",
    jobTitle: "Founder",
    url: absoluteUrl("/physician/ajit-dhaliwal"),
    image: absoluteAsset("/images/team/ajit-dhaliwal.webp"),
    worksFor: { "@id": CLINIC_ID },
    medicalSpecialty: "InternalMedicine",
    alumniOf: { "@type": "CollegeOrUniversity", name: "Quantic School of Business and Technology" },
    hasCredential: [
      {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "BoardCertification",
        recognizedBy: { "@type": "Organization", name: "American Board of Internal Medicine" },
      },
      {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "MedicalLicense",
        recognizedBy: { "@type": "AdministrativeArea", name: "New York" },
      },
    ],
  };
}

export function breadcrumbList(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}

export function faqPage(faqs: { question: string; answer: string }[]) {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function serviceSchema(opts: { name: string; description: string; url: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.url),
    provider: { "@id": CLINIC_ID },
    areaServed: { "@type": "City", name: "New York" },
  };
}

export function medicalProcedureSchema(opts: { name: string; description: string; url: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.url),
    howPerformed: "Physician-directed, after a consultation and a written plan.",
    followup: "Follow-up is set in the written plan when a procedure is appropriate.",
  };
}

export function blogPostingSchema(opts: {
  title: string;
  description: string;
  url: string;
  date: string;
  dateModified?: string;
  section?: string;
  image?: string;
  wordCount?: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: opts.title,
    description: opts.description,
    datePublished: opts.date || undefined,
    dateModified: opts.dateModified || opts.date || undefined,
    articleSection: opts.section || undefined,
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_ORIGIN },
    publisher: { "@id": CLINIC_ID },
    mainEntityOfPage: absoluteUrl(opts.url),
    image: opts.image ? absoluteAsset(opts.image) : undefined,
    wordCount: opts.wordCount || undefined,
    inLanguage: "en-US",
  };
}

export type WebPageKind = "WebPage" | "MedicalWebPage" | "AboutPage" | "ContactPage" | "ProfilePage";

export function webPageSchema(opts: { name: string; description: string; url: string; kind?: WebPageKind; mainEntityId?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": opts.kind && opts.kind !== "WebPage" ? ["WebPage", opts.kind] : "WebPage",
    ...(opts.mainEntityId ? { mainEntity: { "@id": opts.mainEntityId } } : {}),
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.url),
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": CLINIC_ID },
    inLanguage: "en-US",
  };
}
