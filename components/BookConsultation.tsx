"use client";

import GhlSurvey from "./GhlSurvey";

export default function BookConsultation() {
  return (
    <section className="book-page" aria-labelledby="book-title">
      <div className="book-wrap">
        <p className="book-kicker">Book a consultation</p>
        <h1 id="book-title">
          A few short questions, <em>then you can pick a time.</em>
        </h1>
        <div className="book-layout">
          <div className="book-card book-card-schedule">
            <p className="book-lead">
              Consultations are about 20 minutes, in person at 575 Madison Avenue or by phone. Times are
              Monday–Friday, 10 AM–8 PM Eastern. There is no obligation to book treatment.
            </p>
            <GhlSurvey />
          </div>
          <aside className="book-aside">
            <h2>What happens next</h2>
            <ul>
              <li>Answer a few questions so the care team can prepare</li>
              <li>Choose a time, or send a request if you’d rather we call you</li>
              <li>Your consultation, in person or by phone</li>
              <li>If you’re a fit, a written plan with costs</li>
              <li>No obligation at any point</li>
            </ul>
            <p className="book-aside-label">Prefer to talk now?</p>
            <p>
              <a href="tel:+19179059661">Call (917) 905-9661</a>
            </p>
            <p>Monday–Friday 10 AM–8 PM.</p>
            <p className="book-disclaimer">
              Consultations can be booked online Monday–Friday, 10 AM–8 PM Eastern.
            </p>
            <p className="book-reviews">★★★★★ 4.8 on Google · 575 Madison Avenue</p>
            <p className="book-disclaimer">
              Requesting or booking a consultation doesn’t establish a doctor–patient relationship or confirm that any
              treatment is right for you. In an emergency, call 911. Stem cell, MUSE cell and exosome products are not
              FDA-approved to treat any condition.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
