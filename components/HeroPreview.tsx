import ArtifactPage from "@/components/ArtifactPage";
import HomePremiumPage from "@/components/HomePremiumPage";
import {
  HERO_VARIANTS,
  PREMIUM_HEROES,
  loadHeroVariantHtml,
  type HeroKey,
} from "@/lib/heroVariants";

const OPTIONS: Array<{ href: string; key: HeroKey | "current"; label: string }> = [
  { href: "/", key: "current", label: "Current" },
  { href: "/hero-a", key: "a", label: HERO_VARIANTS.a.short },
  { href: "/hero-b", key: "b", label: HERO_VARIANTS.b.short },
  { href: "/hero-c", key: "c", label: HERO_VARIANTS.c.short },
  { href: "/hero-d", key: "d", label: PREMIUM_HEROES.d.short },
  { href: "/hero-e", key: "e", label: PREMIUM_HEROES.e.short },
  { href: "/hero-f", key: "f", label: PREMIUM_HEROES.f.short },
  { href: "/hero-g", key: "g", label: PREMIUM_HEROES.g.short },
];

function Chooser({ variant }: { variant: HeroKey }) {
  return (
    <nav className="hero-chooser" aria-label="Hero preview options">
      <p>Hero preview — compare options. The live home page uses option F.</p>
      <div>
        {OPTIONS.map((opt) => (
          <a key={opt.href} href={opt.href} aria-current={opt.key === variant ? "page" : undefined}>
            {opt.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

export default function HeroPreview({ variant }: { variant: HeroKey }) {
  if (variant === "d" || variant === "e" || variant === "f" || variant === "g") {
    return (
      <>
        <Chooser variant={variant} />
        <HomePremiumPage variant={variant} />
      </>
    );
  }

  const html = loadHeroVariantHtml(variant);
  return (
    <>
      <Chooser variant={variant} />
      <ArtifactPage html={html} />
    </>
  );
}
