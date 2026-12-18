function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const HAIR = ["/images/journal/hair.webp", "/images/journal/olive-eucalyptus.webp", "/images/journal/flowers.webp"];
const SKIN = ["/images/journal/flowers.webp", "/images/journal/leaves.webp", "/images/journal/olive-eucalyptus.webp", "/images/journal/linen-morning.webp"];
const JOINTS = [
  "/images/journal/stone-ripple.webp",
  "/images/journal/olive-eucalyptus.webp",
  "/images/journal/still-carafe.webp",
  "/images/journal/park.webp",
  "/images/hero/editorial-water-stone.webp",
];
const RECOVERY = [
  "/images/journal/glass-vessels.webp",
  "/images/journal/stone-ripple.webp",
  "/images/journal/linen-morning.webp",
  "/images/journal/still-carafe.webp",
  "/images/hero/editorial-water-stone.webp",
];
const LONGEVITY = [
  "/images/journal/linen-morning.webp",
  "/images/journal/linen.webp",
  "/images/journal/still-carafe.webp",
  "/images/journal/olive-eucalyptus.webp",
  "/images/journal/glass-vessels.webp",
];
const SEXUAL = [
  "/images/journal/linen-morning.webp",
  "/images/journal/leaves.webp",
  "/images/journal/still-carafe.webp",
  "/images/journal/olive-eucalyptus.webp",
];
const SCIENCE = [
  "/images/journal/glass-vessels.webp",
  "/images/journal/still-carafe.webp",
  "/images/journal/stone-ripple.webp",
  "/images/journal/olive-eucalyptus.webp",
];
const NYC = ["/images/journal/nyc.webp", "/images/hero/editorial-nyc-aerial.webp", "/images/journal/park.webp"];
const CALM = [
  "/images/journal/still-carafe.webp",
  "/images/journal/linen-morning.webp",
  "/images/journal/stone-ripple.webp",
  "/images/journal/olive-eucalyptus.webp",
  "/images/journal/glass-vessels.webp",
  "/images/journal/leaves.webp",
  "/images/journal/flowers.webp",
  "/images/hero/editorial-water-stone.webp",
  "/images/photos/texture-water.webp",
  "/images/photos/science-cells.webp",
];

const BY_CATEGORY: Record<string, string[]> = {
  hair: HAIR,
  skin: SKIN,
  "joints-and-pain": JOINTS,
  recovery: RECOVERY,
  longevity: LONGEVITY,
  "sexual-health": SEXUAL,
  peptides: SCIENCE,
  "stem-cells": SCIENCE,
};

function pick(pool: string[], key: string): string {
  return pool[hashString(key) % pool.length];
}

export function journalCoverFor(slug: string, title: string, categorySlug: string | null): string {
  const hay = `${slug} ${title}`.toLowerCase();
  if (/\b(nyc|new york|manhattan|madison)\b/.test(hay) && /location|visit|clinic|manhattan|madison/.test(hay)) {
    return pick(NYC, slug);
  }
  const pool = (categorySlug && BY_CATEGORY[categorySlug]) || CALM;
  const cover = pick(pool, slug);
  return cover;
}

export const JOURNAL_COVER_CREDITS: { file: string; source: string; note: string }[] = [
  { file: "/images/journal/still-carafe.webp", source: "Generated editorial still", note: "Water, stone tray and eucalyptus. Illustrative, not a practice photograph." },
  { file: "/images/journal/linen-morning.webp", source: "Generated editorial still", note: "Linen and morning tea. Illustrative, not a practice photograph." },
  { file: "/images/journal/stone-ripple.webp", source: "Generated editorial still", note: "Water over pale stones. Illustrative, not a practice photograph." },
  { file: "/images/journal/olive-eucalyptus.webp", source: "Generated editorial still", note: "Olive and eucalyptus in a ceramic vase. Illustrative, not a practice photograph." },
  { file: "/images/journal/glass-vessels.webp", source: "Generated editorial still", note: "Clear glass vessels in soft light. Illustrative, not a practice photograph." },
  { file: "/images/journal/beach-calm.webp", source: "Pexels License, photo 189349, https://www.pexels.com/photo/189349/", note: "Ocean at sunset." },
  { file: "/images/journal/forest-light.webp", source: "Pexels License, photo 1578750, https://www.pexels.com/photo/1578750/", note: "Forest path." },
  { file: "/images/journal/running.webp", source: "Pexels License, photo 2803158, https://www.pexels.com/photo/2803158/", note: "Cyclist at dusk." },
  { file: "/images/journal/linen.webp", source: "Pexels License, photo 1034584, https://www.pexels.com/photo/1034584/", note: "White bedding. Not a photograph of the clinic." },
  { file: "/images/journal/leaves.webp", source: "Pexels License, photo 886521, https://www.pexels.com/photo/886521/", note: "Seedling in hand." },
  { file: "/images/journal/flowers.webp", source: "Pexels License, photo 931177, https://www.pexels.com/photo/931177/", note: "Soft pink flowers." },
  { file: "/images/journal/hair.webp", source: "Pexels License, photo 3993444, https://www.pexels.com/photo/3993444/", note: "Hair wash, stock editorial, not a patient of the practice." },
  { file: "/images/journal/tea.webp", source: "Pexels License, photo 1417945, https://www.pexels.com/photo/1417945/", note: "Cup of tea." },
  { file: "/images/journal/park.webp", source: "Pexels License, photo 158028, https://www.pexels.com/photo/158028/", note: "Garden path (Bellingrath Gardens)." },
  { file: "/images/journal/nyc.webp", source: "Pexels License, photo 466685, https://www.pexels.com/photo/466685/", note: "Midtown Manhattan skyline. Not a pin on 575 Madison Avenue." },
  { file: "/images/journal/hands.webp", source: "Pexels License, photo 3762875, https://www.pexels.com/photo/3762875/", note: "Hand applying cream, stock editorial, not a patient of the practice." },
];
