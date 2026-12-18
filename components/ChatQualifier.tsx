"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { trackLead } from "@/lib/analytics";
import {
  CONCERNS,
  DURATION_CHOICES,
  LONGEVITY,
  START_CHOICES,
  TRIED_CHOICES,
} from "@/lib/chatQualifier";
import "./ChatQualifier.css";

type StepId = "contact" | "concern" | "duration" | "tried" | "start" | "done";

type Props = {
  onClose: () => void;
  onChatNow: () => void;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_DISPLAY = "(917) 905-9661";
const PHONE_HREF = "tel:+19179059661";

function pagePath(): string {
  if (typeof window === "undefined") return "";
  return window.location.pathname;
}

async function post(body: Record<string, unknown>): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/chat-qualify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, sourcePage: pagePath() }),
    });
    if (res.ok) return { ok: true };
    const data = (await res.json().catch(() => null)) as { errors?: Record<string, string> } | null;
    const first = data?.errors ? Object.values(data.errors)[0] : "";
    return { ok: false, error: first || "We couldn’t save that just then." };
  } catch {
    return { ok: false, error: "We couldn’t save that just then. Check your connection and try again." };
  }
}

export default function ChatQualifier({ onClose, onChatNow }: Props) {
  const [step, setStep] = useState<StepId>("contact");
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [firstName, setFirstName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [concern, setConcern] = useState("");
  const [duration, setDuration] = useState("");
  const [tried, setTried] = useState<string[]>([]);
  const [start, setStart] = useState("");

  const savedKey = useRef("");
  const savePromise = useRef<Promise<{ ok: boolean }> | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const advanceTimer = useRef<number | null>(null);
  const lastFocus = useRef<Element | null>(null);

  const skipDuration = concern === LONGEVITY;
  const order = useMemo<StepId[]>(
    () => (skipDuration ? ["contact", "concern", "tried", "start"] : ["contact", "concern", "duration", "tried", "start"]),
    [skipDuration],
  );
  const stepIndex = step === "done" ? order.length : Math.max(0, order.indexOf(step));
  const progress = Math.round(((stepIndex + 1) / order.length) * 100);

  // Focus management, scroll lock, Escape.
  useEffect(() => {
    lastFocus.current = document.activeElement;
    document.documentElement.classList.add("rhpny-qualifier-open");
    return () => {
      document.documentElement.classList.remove("rhpny-qualifier-open");
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
      const el = lastFocus.current as HTMLElement | null;
      if (el && typeof el.focus === "function" && document.contains(el)) el.focus();
    };
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (step === "contact") firstFieldRef.current?.focus({ preventScroll: true });
      else headingRef.current?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(id);
  }, [step]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
      );
      if (!nodes || !nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  const go = (next: StepId, direction: "fwd" | "back" = "fwd") => {
    setDir(direction);
    setStep(next);
  };

  const back = () => {
    const i = order.indexOf(step);
    if (i > 0) go(order[i - 1], "back");
  };

  const next = (from: StepId, nextConcern?: string) => {
    const useOrder =
      (nextConcern ?? concern) === LONGEVITY
        ? (["contact", "concern", "tried", "start"] as StepId[])
        : (["contact", "concern", "duration", "tried", "start"] as StepId[]);
    const i = useOrder.indexOf(from);
    if (i >= 0 && i < useOrder.length - 1) go(useOrder[i + 1]);
  };

  async function submitContact(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    const errs: Record<string, string> = {};
    const f = firstName.trim();
    const p = phone.trim();
    const m = email.trim();
    if (!f) errs.firstName = "Enter your first name.";
    if (!p) errs.phone = "Enter a mobile phone number.";
    else if (p.replace(/\D/g, "").length < 10 || p.replace(/\D/g, "").length > 15) {
      errs.phone = "Enter a phone number with at least 10 digits.";
    }
    if (!m) errs.email = "Enter an email address.";
    else if (!EMAIL_RE.test(m)) errs.email = "Enter a valid email address.";
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) {
      const key = errs.firstName ? "firstName" : errs.phone ? "phone" : "email";
      panelRef.current?.querySelector<HTMLInputElement>(`[name="${key}"]`)?.focus();
      return;
    }
    const key = [f, p, m.toLowerCase(), smsOptIn].join("|");
    if (savedKey.current === key) {
      go("concern");
      return;
    }
    setSaving(true);
    const req = post({ stage: "contact", firstName: f, phone: p, email: m, smsOptIn, website });
    savePromise.current = req;
    const res = await req;
    setSaving(false);
    if (!res.ok) {
      savePromise.current = null;
      setFormError(res.error || "We couldn’t save that just then.");
      return;
    }
    savedKey.current = key;
    trackLead("chat", { dedupe: true });
    go("concern");
  }

  const finish = (startChoice: string) => {
    setStart(startChoice);
    go("done");
    const body = {
      stage: "answers",
      firstName: firstName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      smsOptIn,
      concern,
      duration: skipDuration ? "" : duration,
      tried,
      start: startChoice,
      website,
    };
    void (async () => {
      try {
        await savePromise.current;
      } catch {
        /* the contact call reports its own failure */
      }
      await post(body);
    })();
  };

  const choose = (value: string, kind: "concern" | "duration" | "start") => {
    if (kind === "concern") setConcern(value);
    if (kind === "duration") setDuration(value);
    if (kind === "start") setStart(value);
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      if (kind === "start") finish(value);
      else next(kind, kind === "concern" ? value : undefined);
    }, 190);
  };

  const toggleTried = (value: string) => {
    setTried((prev) => {
      if (value === "Nothing yet") return prev.includes(value) ? [] : [value];
      const without = prev.filter((t) => t !== "Nothing yet");
      return without.includes(value) ? without.filter((t) => t !== value) : [...without, value];
    });
  };

  const bookHref = "/book?from=chat";
  const shownName = firstName.trim();

  const choiceList = (items: readonly string[], selected: string, kind: "concern" | "duration" | "start") => (
    <div className="rq-choices" role="group" aria-labelledby="rq-title">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          className={`rq-choice${selected === item ? " is-selected" : ""}`}
          aria-pressed={selected === item}
          onClick={() => choose(item, kind)}
        >
          <span>{item}</span>
          <i aria-hidden="true" />
        </button>
      ))}
    </div>
  );

  return (
    <div className="rq-root" onKeyDown={onKeyDown}>
      <div className="rq-scrim" onClick={onClose} aria-hidden="true" />
      <div
        className="rq-panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rq-title"
        data-lenis-prevent=""
      >
        <header className="rq-head">
          <span className="rq-avatar" aria-hidden="true">RH</span>
          <span className="rq-head-copy">
            <strong>Regen Health Physicians</strong>
            <small>Patient advocate team</small>
          </span>
          <button type="button" className="rq-close" onClick={onClose} aria-label="Close chat">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </button>
        </header>

        {step !== "done" ? (
          <div
            className="rq-progress"
            role="progressbar"
            aria-label="Progress"
            aria-valuemin={0}
            aria-valuemax={order.length}
            aria-valuenow={stepIndex + 1}
            aria-valuetext={`Step ${stepIndex + 1} of ${order.length}`}
          >
            <span style={{ width: `${progress}%` }} />
          </div>
        ) : null}

        <div className="rq-body">
          <div className={`rq-step rq-${dir}`} key={step}>
            {step === "contact" ? (
              <form onSubmit={submitContact} noValidate>
                <h2 id="rq-title" ref={headingRef} tabIndex={-1}>
                  Let’s start with your details
                </h2>
                <p className="rq-sub">So an advocate can reach you. A few quick taps come next.</p>

                <div className={`rq-field${errors.firstName ? " has-error" : ""}`}>
                  <label htmlFor="rq-first">First name</label>
                  <input
                    id="rq-first"
                    name="firstName"
                    ref={firstFieldRef}
                    type="text"
                    autoComplete="given-name"
                    enterKeyHint="next"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    aria-invalid={Boolean(errors.firstName)}
                    aria-describedby={errors.firstName ? "rq-first-err" : undefined}
                    required
                  />
                  {errors.firstName ? <p id="rq-first-err" className="rq-err" role="alert">{errors.firstName}</p> : null}
                </div>
                <div className={`rq-field${errors.phone ? " has-error" : ""}`}>
                  <label htmlFor="rq-phone">Mobile phone</label>
                  <input
                    id="rq-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    placeholder="(917) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "rq-phone-err" : undefined}
                    required
                  />
                  {errors.phone ? <p id="rq-phone-err" className="rq-err" role="alert">{errors.phone}</p> : null}
                </div>
                <div className={`rq-field${errors.email ? " has-error" : ""}`}>
                  <label htmlFor="rq-email">Email</label>
                  <input
                    id="rq-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    enterKeyHint="go"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "rq-email-err" : undefined}
                    required
                  />
                  {errors.email ? <p id="rq-email-err" className="rq-err" role="alert">{errors.email}</p> : null}
                </div>
                <label className="rq-hp" aria-hidden="true">
                  Website
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </label>

                <label className="rq-check">
                  <input type="checkbox" name="smsOptIn" checked={smsOptIn} onChange={(e) => setSmsOptIn(e.target.checked)} />
                  <span>
                    Optional: text me about scheduling and appointment reminders. Message frequency varies. Msg &amp; data
                    rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of purchase.{" "}
                    <a href="/policies">SMS terms</a>
                  </span>
                </label>
                <p className="rq-legal">
                  By continuing you agree to our <a href="/policies">privacy policy</a>. We use your details only to arrange
                  your care, and we never sell them.
                </p>
                {formError ? (
                  <p className="rq-err rq-form-err" role="alert">
                    {formError} Or call <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>.
                  </p>
                ) : null}
                <button type="submit" className="rq-primary" disabled={saving}>
                  {saving ? "Saving…" : "Continue"}
                </button>
              </form>
            ) : null}

            {step === "concern" ? (
              <div>
                <button type="button" className="rq-back" onClick={back}>
                  <span aria-hidden="true">←</span> Back
                </button>
                <h2 id="rq-title" ref={headingRef} tabIndex={-1}>What brings you in?</h2>
                {choiceList(CONCERNS, concern, "concern")}
              </div>
            ) : null}

            {step === "duration" ? (
              <div>
                <button type="button" className="rq-back" onClick={back}>
                  <span aria-hidden="true">←</span> Back
                </button>
                <h2 id="rq-title" ref={headingRef} tabIndex={-1}>How long has it been going on?</h2>
                {choiceList(DURATION_CHOICES, duration, "duration")}
              </div>
            ) : null}

            {step === "tried" ? (
              <div>
                <button type="button" className="rq-back" onClick={back}>
                  <span aria-hidden="true">←</span> Back
                </button>
                <h2 id="rq-title" ref={headingRef} tabIndex={-1}>What have you tried?</h2>
                <p className="rq-sub">Choose all that apply.</p>
                <div className="rq-choices" role="group" aria-labelledby="rq-title">
                  {TRIED_CHOICES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`rq-choice rq-multi${tried.includes(item) ? " is-selected" : ""}`}
                      aria-pressed={tried.includes(item)}
                      onClick={() => toggleTried(item)}
                    >
                      <span>{item}</span>
                      <i aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <button type="button" className="rq-primary" disabled={!tried.length} onClick={() => go("start")}>
                  Continue
                </button>
              </div>
            ) : null}

            {step === "start" ? (
              <div>
                <button type="button" className="rq-back" onClick={back}>
                  <span aria-hidden="true">←</span> Back
                </button>
                <h2 id="rq-title" ref={headingRef} tabIndex={-1}>When would you like to start?</h2>
                {choiceList(START_CHOICES, start, "start")}
              </div>
            ) : null}

            {step === "done" ? (
              <div className="rq-done">
                <span className="rq-check-badge" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
                </span>
                <h2 id="rq-title" ref={headingRef} tabIndex={-1}>
                  Thanks{shownName ? `, ${shownName}` : ""}. A patient advocate will reach out shortly.
                </h2>
                <a className="rq-primary rq-link" href={bookHref}>
                  Request your free 20-minute consultation
                </a>
                <button type="button" className="rq-secondary" onClick={onChatNow}>
                  Chat with us now
                </button>
                <p className="rq-call">
                  Or call <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
