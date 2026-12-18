import JourneyTrack from "./JourneyTrack";

const STEPS = [
  ["1", "Consultation", "Your patient advocate learns your history and goals, by phone or in person on Madison Avenue.", "About 20 minutes"],
  ["2", "Physician evaluation", "Exam, imaging or labs where needed. A physician tells you what fits, and what doesn’t.", "A physician decides"],
  ["3", "Your written plan", "Options, risks, alternatives and costs, in writing, before you commit to anything.", "Before you commit"],
  ["4", "Treatment and check-ins", "Progress measured at set points, so you and your physician can see what’s working.", "Same care team"],
] as const;

export default function HomeJourney() {
  return (
    <section className="hp-j" aria-label="How a consultation works">
      <JourneyTrack steps={4}>
        <div className="hp-wrap">
          <div className="hp-j-head">
            <div>
              <p className="hp-eyebrow hp-eyebrow-light">The patient journey</p>
              <h2 className="hp-h">
                One care team, <em>first call to follow-up.</em>
              </h2>
            </div>
          </div>
          <div className="hp-j-line" aria-hidden="true">
            <i />
          </div>
          <ol className="hp-j-steps">
            {STEPS.map(([n, title, copy, chip]) => (
              <li key={n} className="hp-j-step" data-i={n}>
                <span className="hp-j-n">{n}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
                <span className="hp-j-chip">{chip}</span>
              </li>
            ))}
          </ol>
          <div className="hp-j-foot">
            <a className="hp-btn light" href="/book">
             Request a consultation
            </a>
            <small>In person at 575 Madison Avenue or by phone · Mon–Fri, 10 AM–8 PM</small>
          </div>
        </div>
      </JourneyTrack>
    </section>
  );
}
