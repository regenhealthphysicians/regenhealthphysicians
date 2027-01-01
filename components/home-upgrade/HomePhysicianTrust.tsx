import Image from "next/image";

const TEAM = [
  { src: "jhonelle-gravesandy", name: "Jhonelle Gravesandy", role: "Family Nurse Practitioner" },
  { src: "irene-kim", name: "Irene Kim, PA-C", role: "Physician Assistant" },
  { src: "jay-maly", name: "Jay Maly", role: "Health Coach" },
  { src: "rohit-mahankali", name: "Rohit Mahankali", role: "Patient Advocate & Care Coordinator" },
] as const;

export default function HomePhysicianTrust() {
  return (
    <section className="hp-doc" aria-label="Your care team">
      <div className="hp-wrap hp-doc-grid">
        <div className="hp-doc-photo">
          <Image
            src="/images/team/drajit-portrait.webp"
            alt="Dr. Ajit Dhaliwal, Founder, Clinical Strategy at Regen Health Physicians."
            fill
            sizes="(max-width: 860px) 90vw, 420px"
            style={{ objectFit: "cover", objectPosition: "50% 18%" }}
          />
          <p className="hp-doc-seal">
            <b>Ajit Dhaliwal, MD, MBA, Founder · Clinical Strategy</b>
          </p>
        </div>
        <div>
          <p className="hp-eyebrow">Meet our founder</p>
          <blockquote>“Medicine should be personal, precise and accountable.”</blockquote>
          <dl className="hp-creds">
            <div>
              <dt>Medical training</dt>
              <dd>MD, Royal College of Surgeons in Ireland</dd>
            </div>
            <div>
              <dt>Residency</dt>
              <dd>Internal medicine, Mount Sinai</dd>
            </div>
            <div>
              <dt>Business training</dt>
              <dd>MBA, Quantic School of Business and Technology</dd>
            </div>
            <div>
              <dt>Practice</dt>
              <dd>575 Madison Avenue, Suite 2300</dd>
            </div>
          </dl>
          <ul className="hp-points">
            <li>Our clinicians review imaging before recommending treatment.</li>
            <li>We put every plan in writing.</li>
            <li>We tell patients when surgery or another specialist is the better path.</li>
          </ul>
          <a className="hp-btn" href="/book">
            Book a consultation
          </a>
        </div>
      </div>

      <div className="hp-wrap hp-lead">
        <div className="hp-lead-photo">
          <Image
            src="/images/team/ravneet-dhaliwal.webp"
            alt="Dr. Ravneet Dhaliwal, Lead Physician and Medical Director at Regen Health Physicians."
            fill
            sizes="(max-width: 860px) 50vw, 240px"
            style={{ objectFit: "cover", objectPosition: "50% 15%" }}
          />
        </div>
        <div className="hp-lead-copy">
          <p className="hp-lead-name">Dr. Ravneet Dhaliwal</p>
          <p className="hp-lead-role">Lead Physician &amp; Medical Director</p>
        </div>
      </div>

      <div className="hp-wrap hp-team">
        <p className="hp-eyebrow">The care team</p>
        <h2 className="hp-h">
          Doctor-led, <em>start to finish.</em>
        </h2>
        <div className="hp-team-row">
          {TEAM.map((m) => (
            <figure key={m.src}>
              <Image
                src={`/images/team/${m.src}.webp`}
                alt=""
                width={400}
                height={500}
                sizes="(max-width: 860px) 45vw, 22vw"
                style={{ width: "100%", height: "auto", objectFit: "cover", objectPosition: "50% 15%" }}
              />
              <figcaption>
                <b>{m.name}</b>
                <span>{m.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
