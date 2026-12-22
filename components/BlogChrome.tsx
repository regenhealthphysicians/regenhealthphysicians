import Link from "next/link";
import { PATIENT_APPLICATION_PATH, isPatientApplicationEnabled } from "@/lib/patient-application/flag";
import { drawerInnerHtml, groupedNavHtml } from "@/lib/headerNav";
import { SOCIAL_PROFILES } from "@/lib/site";
import { SOCIAL_ICON_PATHS } from "@/lib/footerSocial";

export function BlogHeader() {
  return (
    <>
      <div className="util-bar">
        <div className="wrap">
          <span>Physician-led care on Madison Avenue · Consultations in person or by phone</span>
          <span>A written plan before you commit · Financing available, subject to approval</span>
        </div>
      </div>
      <header className="site-header" data-site-header="true" data-grouped-nav="true">
        <div className="wrap header-inner">
          <Link href="/" className="wordmark" aria-label="Regen Health Physicians">
            <Logo />
            <span>
              REGEN HEALTH
              <small>PHYSICIANS</small>
            </span>
          </Link>
          <div className="desktop-nav">
            <span dangerouslySetInnerHTML={{ __html: groupedNavHtml() }} />
            <a href="tel:+19179059661" className="header-phone">
              (917) 905-9661
            </a>
            {isPatientApplicationEnabled() ? (
              <a href={PATIENT_APPLICATION_PATH} className="apply-here apply-here-header" data-apply-here="true">
                Apply Here
              </a>
            ) : null}
            <Link href="/book" className="btn-pill">
              Book a consultation
            </Link>
          </div>
          <button type="button" data-mobile-toggle="true" className="mobile-menu-btn" aria-label="Open menu">
            Menu
          </button>
        </div>
        <nav className="mobile-drawer" id="mobile-drawer" aria-label="Menu" dangerouslySetInnerHTML={{ __html: drawerInnerHtml() }} />
      </header>
    </>
  );
}

export function Logo() {
  return (
    <svg aria-hidden="true" height="29" width="17.4" viewBox="0 0 24 40">
      <circle cx="5" cy="4" fill="#FFFFFF" r="2.6" />
      <circle cx="19" cy="4" fill="#FFFFFF" r="2.6" />
      <circle cx="8.5" cy="12" fill="#FFFFFF" r="3.3" />
      <circle cx="15.5" cy="12" fill="#FFFFFF" r="3.3" />
      <circle cx="12" cy="20" fill="#FFFFFF" r="4.2" />
      <circle cx="8.5" cy="28" fill="#FFFFFF" r="3.3" />
      <circle cx="15.5" cy="28" fill="#FFFFFF" r="3.3" />
      <circle cx="5" cy="36" fill="#FFFFFF" r="2.6" />
      <circle cx="19" cy="36" fill="#FFFFFF" r="2.6" />
    </svg>
  );
}

export function BlogFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p className="footer-cta-line">Your questions belong here.</p>
        <p>
          <Link href="/book" className="btn-pill light">
            Book a consultation
          </Link>
          <a href="tel:+19179059661" className="text-link">
            Call (917) 905-9661
          </a>
        </p>
        <p className="wordmark-foot">
          REGEN HEALTH
          <br />
          PHYSICIANS
        </p>
        <p>
          Regen Health Physicians
          <br />
          575 Madison Ave, Suite 2300
          <br />
          New York, NY 10022
        </p>
        <p>
          <a href="tel:+19179059661">(917) 905-9661</a>
          <br />
          Monday–Friday 10 AM–8 PM
        </p>
        <div className="footer-social">
          {SOCIAL_PROFILES.map((p) => (
            <a
              key={p.id}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer me"
              aria-label={`Regen Health Physicians on ${p.label} (opens in a new tab)`}
            >
              <svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SOCIAL_ICON_PATHS[p.id] }} />
            </a>
          ))}
        </div>
        <p className="tagline">REGENERATE. REPAIR. RESTORE.</p>
        <div className="footer-cols">
          <div>
            <h2>Care areas</h2>
            <ul>
              <li><Link href="/care/joints-and-pain">Joints and pain</Link></li>
              <li><Link href="/care/recovery">Recovery</Link></li>
              <li><Link href="/care/longevity">Longevity</Link></li>
              <li><Link href="/care/hair-restoration">Hair restoration</Link></li>
              <li><Link href="/care/skin-and-aesthetics">Skin and aesthetics</Link></li>
              <li><Link href="/care/sexual-health">Sexual health</Link></li>
            </ul>
          </div>
          <div>
            <h2>Treatments</h2>
            <ul>
              <li><Link href="/treatments/stem-cell-therapy">Stem cell therapy</Link></li>
              <li><Link href="/treatments/20m-program">The 20M program</Link></li>
              <li><Link href="/treatments/prp">PRP therapy</Link></li>
              <li><Link href="/treatments/exosomes">Exosomes</Link></li>
              <li><Link href="/treatments/peptide-therapy">Peptide therapy</Link></li>
              <li><Link href="/six-month-programs">Six-month programs</Link></li>
            </ul>
          </div>
          <div>
            <h2>Practice</h2>
            <ul>
              <li><Link href="/packages">Packages and financing</Link></li>
              <li><Link href="/membership-programs">Memberships</Link></li>
              <li><Link href="/about">Physicians and team</Link></li>
              <li><Link href="/evidence-and-safety">Evidence and safety</Link></li>
              <li><Link href="/reviews">Patient reviews</Link></li>
              <li><Link href="/press">In the press</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
              <li><Link href="/locations/new-york">Visit and contact</Link></li>
              <li><Link href="/partners">For partners</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-cols">
          <div>
            <h2>NYC care guides</h2>
            <ul>
              <li><Link href="/prp-knee-pain-nyc">PRP for knee pain</Link></li>
              <li><Link href="/stem-cell-therapy-knee-nyc">Stem cell therapy for the knee</Link></li>
              <li><Link href="/prp-hair-loss-nyc">PRP for hair loss</Link></li>
              <li><Link href="/shoulder-pain-treatment-nyc">Shoulder pain</Link></li>
              <li><Link href="/back-pain-regenerative-nyc">Back pain</Link></li>
              <li><Link href="/peptide-therapy-nyc">Peptide therapy</Link></li>
              <li><Link href="/exosome-therapy-nyc">Exosome therapy</Link></li>
              <li><Link href="/sports-injury-recovery-nyc">Sports injury recovery</Link></li>
              <li><Link href="/blog">The journal</Link></li>
            </ul>
          </div>
        </div>
        <p className="legal">
          Stem cell, MUSE cell and exosome products are not approved by the FDA to treat any condition. PRP is prepared with FDA-cleared devices, but its use for the purposes described
          here is not FDA-approved. Information on this site is educational and is not medical advice. A licensed
          physician decides whether any treatment is appropriate for you. Individual results vary, and no outcome
          is guaranteed. Consultations are in person at our Manhattan clinic or by phone.
        </p>
        <p className="legal">
          If you pay for care yourself, you have the right to a Good Faith Estimate of expected charges. Financing
          is offered by third-party lenders, subject to credit approval; terms vary.
        </p>
        <p className="legal-links">
          <Link href="/privacy-policy">Privacy policy</Link>
          <Link href="/policies">Policies</Link>
          <Link href="/terms-and-conditions">Terms</Link>
          <a href="https://regenhealthny.com/sms-terms">SMS terms</a>
        </p>
        <p className="copy">© 2026 Regen Health Physicians LLC</p>
      </div>
    </footer>
  );
}
