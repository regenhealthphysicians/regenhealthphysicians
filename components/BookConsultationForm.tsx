"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TypeformFlow, { type TypeformStep } from "@/components/TypeformFlow";
import { trackLead } from "@/lib/analytics";
import {
  CALL_TIMES,
  CARE_AREAS,
  DURATIONS,
  MODES,
  type FieldErrors,
} from "@/lib/consultation";

const STEPS: TypeformStep[] = [
  {
    id: "area",
    type: "choice",
    title: "What would you like help with?",
    lead: "Choose the closest fit. You can mention anything else on the call.",
    options: CARE_AREAS,
    columns: 7,
  },
  {
    id: "duration",
    type: "choice",
    title: "How long has this been going on?",
    lead: "No medical detail is needed here.",
    options: DURATIONS,
    columns: 3,
  },
  {
    id: "mode",
    type: "choice",
    title: "How would you like to meet?",
    options: MODES,
    columns: 2,
  },
  {
    id: "firstName",
    type: "text",
    title: "What’s your first name?",
    autoComplete: "given-name",
    placeholder: "First name",
  },
  {
    id: "lastName",
    type: "text",
    title: "And your last name?",
    autoComplete: "family-name",
    placeholder: "Last name",
  },
  {
    id: "email",
    type: "email",
    title: "What’s the best email for you?",
    lead: "We’ll use this to follow up on your request.",
    autoComplete: "email",
    placeholder: "you@email.com",
  },
  {
    id: "phone",
    type: "tel",
    title: "And a mobile number?",
    lead: "Your patient advocate will use this to reach you.",
    autoComplete: "tel",
    placeholder: "(917) 000-0000",
  },
  {
    id: "bestTime",
    type: "choice",
    title: "When is the best time to call?",
    options: CALL_TIMES,
    columns: 3,
  },
  {
    id: "smsOptIn",
    type: "sms",
    title: "Would you like optional text reminders?",
    lead: "This is optional, and you can say no. We won’t text you unless you opt in.",
  },
];

const QUIZ_COVERED = new Set(["area", "duration", "mode"]);
const QUIZ_EXTRA = ["symptoms", "priorCare", "timeline", "referral"] as const;

export default function BookConsultationForm({
  embedded = false,
  quiz,
}: { embedded?: boolean; quiz?: Record<string, string | boolean> } = {}) {
  const router = useRouter();
  // After the /book questions, reuse those answers instead of asking again.
  const answered = Boolean(quiz && quiz.area && quiz.duration && quiz.mode);
  const steps = answered ? STEPS.filter((s) => !QUIZ_COVERED.has(s.id)) : STEPS;
  const [values, setValues] = useState<Record<string, string | boolean>>({
    smsOptIn: false,
    website: "",
    ...(answered ? { area: quiz!.area, duration: quiz!.duration, mode: quiz!.mode } : {}),
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [website, setWebsite] = useState("");

  function onChange(id: string, value: string | boolean) {
    setValues((curr) => ({ ...curr, [id]: value }));
    setErrors((curr) => {
      if (!curr[id]) return curr;
      const next = { ...curr };
      delete next[id];
      return next;
    });
    setFormError("");
  }

  async function onSubmit() {
    setFormError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "book",
          area: values.area,
          duration: values.duration,
          mode: values.mode,
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          phone: values.phone,
          bestTime: values.bestTime,
          smsOptIn: Boolean(values.smsOptIn),
          website,
          sourcePage: window.location.pathname,
          service: values.area,
          questionnaire: answered,
          ...(answered
            ? Object.fromEntries(QUIZ_EXTRA.map((k) => [k, typeof quiz![k] === "string" ? quiz![k] : undefined]))
            : {}),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; errors?: FieldErrors };
      if (!res.ok || !data.ok) {
        setErrors(data.errors || {});
        setFormError(data.errors?.form || "Please check the highlighted fields.");
        return;
      }
      trackLead("book_request");
      router.push("/consultation-requested");
    } catch {
      setFormError("We couldn’t send your request just then. Please call (917) 905-9661.");
    } finally {
      setSubmitting(false);
    }
  }

  const form = (
    <form
      className={embedded ? "book-form-only" : "book-card"}
      onSubmit={(e) => e.preventDefault()}
      noValidate
    >
      <div className="book-hp" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      <TypeformFlow
        steps={steps}
        values={values}
        errors={errors}
        formError={formError}
        submitting={submitting}
        submitLabel="Request my consultation"
        onChange={onChange}
        onSubmit={onSubmit}
      />
    </form>
  );

  if (embedded) return form;

  return (
    <section className="book-page" aria-labelledby="book-title">
      <div className="book-wrap">
        <p className="book-kicker">Book a consultation</p>
        <h1 id="book-title">
          Tell us a little, <em>we’ll take it from there.</em>
        </h1>
        <div className="book-layout">
          {form}
          <aside className="book-aside">
            <h2>What happens next</h2>
            <ul>
              <li>We call within one business day to find a time</li>
              <li>Your consultation, in person or by phone</li>
              <li>If you’re a fit, a written plan with costs</li>
              <li>No obligation at any point</li>
            </ul>
            <p className="book-aside-label">Prefer to talk now?</p>
            <p>
              <a href="tel:+19179059661">Call (917) 905-9661</a>
            </p>
            <p>Monday–Friday 10 AM–8 PM</p>
            <p className="book-reviews">★★★★★ 4.8 on Google · 575 Madison Avenue</p>
            <p className="book-disclaimer">
              Requesting a consultation doesn’t establish a doctor–patient relationship or confirm that any treatment
              is right for you. In an emergency, call 911. Stem cell, MUSE cell and exosome products are not
              FDA-approved to treat any condition.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
