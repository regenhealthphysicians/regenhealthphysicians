import Image from "next/image";

const SCENES = [
  {
    src: "/images/home-upgrade/living-run.webp",
    title: "The early run",
    caption: "Starting the day the way you want to",
    alt: "Illustrative photograph of a mature adult running on a city path in the morning. Not a patient of the practice.",
  },
  {
    src: "/images/home-upgrade/living-ride.webp",
    title: "The weekend ride",
    caption: "Keeping pace with the people you love",
    alt: "Illustrative photograph of an older adult cycling through trees in autumn. Not a patient of the practice.",
  },
  {
    src: "/images/home-upgrade/living-coast.webp",
    title: "The trip",
    caption: "Walking the coast, not planning around it",
    alt: "Illustrative photograph of a couple walking barefoot along a sandy coastline. Not patients of the practice.",
  },
] as const;

export default function HomeLiving() {
  return (
    <section className="hp-live" aria-labelledby="hp-live-heading">
      <div className="hp-wrap">
        <div className="hp-live-head">
          <div>
            <p className="hp-eyebrow">What patients want back</p>
            <h2 id="hp-live-heading" className="hp-h">
              More room <em>for living.</em>
            </h2>
          </div>
          <p className="hp-live-note">Lifestyle imagery. Individual results vary.</p>
        </div>
        <div className="hp-live-grid">
          {SCENES.map((s) => (
            <figure key={s.src}>
              <div className="hp-live-frame">
                <Image
                  src={s.src}
                  alt={s.alt}
                  fill
                  sizes="(max-width: 860px) 92vw, 32vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <figcaption>
                <strong>{s.title}</strong>
                <span>{s.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
