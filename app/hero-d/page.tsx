import type { Metadata } from "next";
import HeroPreview from "@/components/HeroPreview";

export const metadata: Metadata = {
  title: { absolute: "Hero option D (preview) · Regen Health Physicians" },
  robots: { index: false, follow: false, nocache: true },
};

export default function Page() {
  return <HeroPreview variant="d" />;
}
