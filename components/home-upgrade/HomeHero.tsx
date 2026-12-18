import Image from "next/image";
import { ADDRESS_LINE, PHONE_DISPLAY, PHONE_E164 } from "@/lib/site";

const AVATARS = [1, 2, 3, 4, 5] as const;

export default function HomeHero() {
  return (
    <>
      <section className="hp-hero" aria-label="Regen Health Physicians">
        <div className="hp-wrap hp-hero-grid">
          <div className="hp-hero-copy">
            <p className="hp-eyebrow">Physician-led regenerative care · New York City</p>
            <h1>
              Restore function.
              <em>Protect your future.</em>
            </h1>
            <p className="hp-hero-lead">
              Physician-led regenerative care on Madison Avenue, with a written plan before you decide.
            </p>
            <div className="hp-hero-cta">
              <a className="hp-btn" href="/book">
               Book a consultation
              </a>
              <a className="hp-tel" href={`tel:${PHONE_E164}`}>
                {PHONE_DISPLAY}
              </a>
            </div>
            <div className="hp-reviews" aria-label="Rated 4.8 on Google">
              <img className="hp-reviews-g" src="/images/google-g.png" alt="" width={20} height={20} />
              <span className="hp-faces" aria-hidden="true">
                {AVATARS.map((i) => (
                  <img
                    key={i}
                    src={`/images/home-upgrade/av-${i}.webp`}
                    alt=""
                    width={38}
                    height={38}
                  />
                ))}
              </span>
              <span className="hp-reviews-copy">
                <span className="hp-score">4.8</span>
                <span className="hp-stars" aria-hidden="true">
                  ★★★★★
                </span>{" "}
                on Google
              </span>
            </div>
          </div>
          <div className="hp-hero-media">
            <div className="hp-hero-arch">
              <Image
                src="/images/clinic/madison-entrance-hero.webp"
                alt="The entrance at 575 Madison Avenue, where Regen Health Physicians sees patients in New York City."
                fill
                priority
                quality={75}
                sizes="(max-width: 860px) 90vw, 40vw"
                style={{ objectFit: "cover", objectPosition: "50% 60%" }}
              />
            </div>
            <div className="hp-hero-inset" aria-hidden="true">
              <Image
                src="/images/hero/nyc-midtown-avenue.webp"
                alt=""
                fill
                sizes="160px"
                style={{ objectFit: "cover", objectPosition: "50% 32%" }}
              />
            </div>
            <p className="hp-hero-tag">
              <b>575 Madison Avenue</b>
              Suite 2300 · Midtown, New York
            </p>
          </div>
        </div>
      </section>
      <div className="hp-ribbon" aria-label="Practice facts">
        <div className="hp-wrap">
          <div className="hp-ribbon-in">
            <div>
              <b>A physician on your case</b>
              <span>From first visit to follow-up</span>
            </div>
            <div>
              <b>A clear written plan</b>
              <span>Before you spend a dollar</span>
            </div>
            <div>
              <b>In person or by phone</b>
              <span>{ADDRESS_LINE.replace(", New York, NY 10022", "")}</span>
            </div>
            <div>
              <b>Mon–Fri, 10 AM–8 PM</b>
              <span>Consultations about 20 minutes</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
