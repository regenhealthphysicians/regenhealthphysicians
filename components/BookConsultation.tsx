"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import BookConsultationForm from "./BookConsultationForm";
import TypeformFlow from "@/components/TypeformFlow";
import { QUESTIONNAIRE_STEPS } from "@/lib/questionnaire";

const BookingWidget = dynamic(() => import("./BookingWidget"), {
  ssr: false,
  loading: () => <p className="book-lead">Loading available times…</p>,
});

export default function BookConsultation({ applyHref }: { applyHref?: string }) {
  const [stage, setStage] = useState<"questions" | "calendar" | "request">("questions");
  const [values, setValues] = useState<Record<string, string | boolean>>({});

  function onChange(id: string, value: string | boolean) {
    setValues((curr) => ({ ...curr, [id]: value }));
  }

  function onSubmit() {
    setStage("calendar");
  }

  return (
    <section className="book-page" aria-labelledby="book-title">
      <div className="book-wrap">
        <p className="book-kicker">Book a consultation</p>
        <h1 id="book-title">
          {stage === "calendar" ? (
            <>Pick a time that works for you.</>
          ) : stage === "request" ? (
            <>Tell us when to call, <em>we’ll take it from there.</em></>
          ) : (
            <>A few short questions, <em>then you can pick a time.</em></>
          )}
        </h1>
        <div className="book-layout">
          <div className="book-card book-card-schedule">
            {stage === "questions" ? (
              <>
                <p className="book-lead">
                  Consultations are about 20 minutes, in person at 575 Madison Avenue or by phone. Times are
                  Monday–Friday, 10 AM–8 PM Eastern. There is no obligation to book treatment.
                </p>
                <TypeformFlow
                  steps={QUESTIONNAIRE_STEPS}
                  values={values}
                  submitLabel="Continue to available times"
                  onChange={onChange}
                  onSubmit={onSubmit}
                />
              </>
            ) : null}

            {stage === "calendar" ? (
              <>
                <h2>Choose a time</h2>
                <p className="book-lead">
                  Pick a time below, Monday–Friday, 10 AM–8 PM Eastern.
                </p>
                <BookingWidget quiz={values} />
                <p className="book-legal">
                  Can’t find a time that works?{" "}
                  <button type="button" className="book-text-btn" onClick={() => setStage("request")}>
                    Send a request
                  </button>{" "}
                  and we’ll call you within one business day.
                </p>
              </>
            ) : null}

            {stage === "request" ? (
              <>
                <p className="book-legal" style={{ marginTop: 0 }}>
                  <button type="button" className="book-text-btn" onClick={() => setStage("calendar")}>
                    ← Back to available times
                  </button>
                </p>
                <BookConsultationForm embedded quiz={values} />
              </>
            ) : null}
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
            {applyHref ? (
              <p style={{ marginTop: 16 }}>
                <a href={applyHref} className="apply-here" style={{ borderRadius: 999, textDecoration: "none" }}>
                  Apply Here
                </a>
              </p>
            ) : null}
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
