import type { Metadata } from "next";
import HeroPreview from "@/components/HeroPreview";

export const metadata: Metadata = {
  title: { absolute: "Hero option G (preview) · Regen Health Physicians" },
  robots: { index: false, follow: false, nocache: true },
};

export default function Page() {
  return <HeroPreview variant="g" />;
}
