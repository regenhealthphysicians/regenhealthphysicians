export type CategoryDef = {
  slug: string;
  label: string;
};

export const BLOG_CATEGORIES: CategoryDef[] = [
  { slug: "joints-and-pain", label: "Joints & Pain" },
  { slug: "recovery", label: "Recovery" },
  { slug: "longevity", label: "Longevity" },
  { slug: "hair", label: "Hair" },
  { slug: "skin", label: "Skin" },
  { slug: "sexual-health", label: "Sexual Health" },
  { slug: "peptides", label: "Peptides" },
  { slug: "stem-cells", label: "Stem Cells" },
];

const SEXUAL = /\b(sexual|libido|erectile|\bed\b|vaginal|testosterone|hormone.?sex)/i;
const RECOVERY = /\b(recover|sports.?injur|athlete|post-?surgical|rehab)/i;
const STEM = /\b(stem.?cell|muse|exosome)/i;
const JOINT = /\b(knee|shoulder|back pain|spine|disc|meniscus|rotator|achilles|elbow|hip|joint|arthritis|orthopedic)/i;
const HAIR = /\b(hair|alopecia|scalp|beard)/i;
const SKIN = /\b(aesthetic|skin|microneedl|facial|wrinkle)/i;
const PEPTIDE = /\bpeptide/i;
const LONG = /\b(longevity|anti-?aging|nad|rapamycin|hormone)/i;

export function categorySlugFor(category: string, title: string, slug: string): string | null {
  const cat = category.toLowerCase();
  const hay = `${title} ${slug}`;
  if (cat.includes("joint") || cat.includes("orthopedic")) return "joints-and-pain";
  if (cat.includes("hair")) return "hair";
  if (cat.includes("aesthetic")) return "skin";
  if (cat.includes("peptide")) return "peptides";
  if (cat.includes("longevity")) return "longevity";
  if (SEXUAL.test(hay) || SEXUAL.test(cat)) return "sexual-health";
  if (STEM.test(hay) || cat.includes("regenerative")) return "stem-cells";
  if (RECOVERY.test(hay)) return "recovery";
  if (JOINT.test(hay)) return "joints-and-pain";
  if (HAIR.test(hay)) return "hair";
  if (SKIN.test(hay)) return "skin";
  if (PEPTIDE.test(hay)) return "peptides";
  if (LONG.test(hay) || cat.includes("hormone")) return "longevity";
  if (cat.includes("chronic")) return "recovery";
  return null;
}

export function categoryBySlug(slug: string): CategoryDef | undefined {
  return BLOG_CATEGORIES.find((c) => c.slug === slug);
}
