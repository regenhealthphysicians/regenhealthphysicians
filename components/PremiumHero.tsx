import Image from "next/image";
import PremiumHeroMotion from "@/components/PremiumHeroMotion";
import { PREMIUM_HEROES, type PremiumKey } from "@/lib/heroConfig";

export default function PremiumHero({ variant }: { variant: PremiumKey }) {
  const v = PREMIUM_HEROES[variant];

  return (
    <>
    <section
      className={`hero-premium hero-premium-quiet hero-premium-${variant}`}
      data-hero-option={variant}
      data-hero-premium="true"
    >
      <div className="hero-premium-media">
        <div className="hero-premium-parallax" data-hero-parallax>
          <div className="hero-premium-lcp-frame" data-hero-kb>
            <Image
              className="hero-premium-lcp"
              src={v.src}
              alt={v.alt}
              fill
              priority
              quality={75}
              sizes="100vw"
              decoding="sync"
              fetchPriority="high"
              data-hero-lcp=""
              style={{ objectFit: "cover", objectPosition: v.objectPosition }}
            />
          </div>
        </div>
        <div className="hero-premium-shade" aria-hidden="true" />
        <div className="hero-premium-mesh" data-hero-mesh aria-hidden="true" />
        <svg
          className="hero-premium-strands"
          data-hero-strands
          viewBox="0 0 1200 800"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M-40 620 C 180 520, 280 220, 560 300 S 920 560, 1240 220" />
          <path d="M-20 700 C 240 580, 360 340, 640 400 S 980 620, 1260 360" />
          <path d="M-30 480 C 200 400, 420 160, 700 240 S 1040 420, 1280 160" />
          <path d="M 80 760 C 320 640, 500 480, 780 520 S 1100 700, 1300 480" />
        </svg>
        {null}
        {v.pinLabel ? (
          <div className="hero-premium-pin" data-hero-pin aria-hidden="true">
            <span className="hero-premium-pin-glow" />
            <span className="hero-premium-pin-dot" />
            <span className="hero-premium-pin-label">{v.pinLabel}</span>
          </div>
        ) : null}
      </div>

      <div className="hero-premium-copy">
        <h1>
          <span className="hero-premium-line hero-premium-in">Restore function.</span>
          <em className="hero-premium-line hero-premium-in">Protect your future.</em>
        </h1>
        <p className="hero-premium-lead hero-premium-in">
          Physician-led regenerative care on Madison Avenue, with a written plan before you decide.
        </p>
        <div className="hero-premium-cta hero-premium-in">
          <a className="hero-premium-btn magnetic-btn" href="/book">
            Book a consultation<span className="magnetic-arrow" aria-hidden="true">→</span>
          </a>
        </div>
        <div className="hero-review-badge hero-review-badge-compact hero-premium-in" aria-label="Rated 4.8 on Google">
          <img className="hero-review-g" src="/images/google-g.png" alt="" width={20} height={20} />
          <span className="hero-review-avatars" aria-hidden="true">
            <span>A</span>
            <span>M</span>
            <span>J</span>
            <span>S</span>
            <span>L</span>
          </span>
          <span className="hero-review-copy">
            <strong>4.8</strong>
            <span className="hero-review-stars" aria-hidden="true">★★★★★</span>
            on Google
          </span>
        </div>
      </div>
    </section>
    <section className="hero-follow" aria-label="How a consultation works">
      <div className="hero-follow-inner">
        <p className="hero-follow-lead">
          A physician-led plan,{" "}
          <em>written before you decide.</em>
        </p>
        <p className="hero-follow-meta">
          <a className="hero-follow-btn" href="/book">Request a consultation</a>
          <span>In person or by phone</span>
        </p>
      </div>
    </section>
      <PremiumHeroMotion />
    </>
  );
}
