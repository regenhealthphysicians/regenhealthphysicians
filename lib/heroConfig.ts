export type HeroKey = "a" | "b" | "c" | "d" | "e" | "f" | "g";
export type PremiumKey = "d" | "e" | "f" | "g";

export const HERO_VARIANTS: Record<
  "a" | "b" | "c",
  {
    label: string;
    short: string;
    src: string;
    alt: string;
    objectPosition: string;
    captionTitle: string;
    captionSub: string;
    source: "real" | "stock";
  }
> = {
  a: {
    label: "Clinic",
    short: "A · Clinic",
    src: "/images/clinic/madison-entrance-hero.webp",
    alt: "The entrance and lobby at 575 Madison Avenue, where Regen Health Physicians sees patients in New York City.",
    objectPosition: "50% 55%",
    captionTitle: "575 Madison Avenue",
    captionSub: "Consultations in person on Madison Avenue",
    source: "real",
  },
  b: {
    label: "Lifestyle",
    short: "B · Lifestyle",
    src: "/images/photos/lifestyle-ride.webp",
    alt: "Two cyclists riding along a coastal road, an image of active recovery.",
    objectPosition: "32% 42%",
    captionTitle: "Active recovery",
    captionSub: "Care planned around the life you want to return to",
    source: "stock",
  },
  c: {
    label: "Physician",
    short: "C · Physician",
    src: "/images/team/drajit-portrait.webp",
    alt: "Dr. Ajit Dhaliwal, founder and physician at Regen Health Physicians.",
    objectPosition: "50% 28%",
    captionTitle: "Dr. Ajit Dhaliwal",
    captionSub: "Founder and treating physician",
    source: "real",
  },
};

export const PREMIUM_HEROES: Record<
  PremiumKey,
  {
    label: string;
    short: string;
    src: string;
    alt: string;
    objectPosition: string;
    source: "real" | "stock" | "rendering";
    credit?: string;
    pinLabel?: string;
  }
> = {
  d: {
    label: "Presence",
    short: "D · Presence",
    src: "/images/hero/editorial-madison-entrance.webp",
    alt: "The street entrance and lobby at 575 Madison Avenue, where Regen Health Physicians sees patients in New York City.",
    objectPosition: "52% 60%",
    source: "real",
  },
  e: {
    label: "Atmosphere",
    short: "E · Atmosphere",
    src: "/images/hero/editorial-water-stone.webp",
    alt: "Pale stone floors and a stone wall opening through tall glass to still water and trees, with long afternoon shadows.",
    objectPosition: "42% 38%",
    source: "stock",
  },
  f: {
    label: "Midtown",
    short: "F · Midtown",
    src: "/images/hero/nyc-midtown-avenue.webp",
    alt: "A tree-lined Midtown Manhattan avenue looking toward the Chrysler Building.",
    objectPosition: "50% 32%",
    source: "stock",
  },
  g: {
    label: "Aerial",
    short: "G · Aerial",
    src: "/images/hero/editorial-nyc-aerial.webp",
    alt: "Aerial view of Midtown Manhattan at blue hour, with the Empire State Building and the downtown skyline beyond.",
    objectPosition: "70% 42%",
    source: "stock",
    pinLabel: "Midtown",
  },
};
