"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type TypeformChoiceStep = {
  id: string;
  type: "choice";
  title: string;
  lead?: string;
  options: readonly string[];
  columns?: 2 | 3 | 7;
};

export type TypeformInputStep = {
  id: string;
  type: "text" | "email" | "tel" | "textarea";
  title: string;
  lead?: string;
  placeholder?: string;
  autoComplete?: string;
};

export type TypeformSmsStep = {
  id: "smsOptIn";
  type: "sms";
  title: string;
  lead?: string;
};

export type TypeformContactStep = {
  id: "contact";
  type: "contact";
  title: string;
  lead?: string;
};

export type TypeformStep = TypeformChoiceStep | TypeformInputStep | TypeformSmsStep | TypeformContactStep;

type Props = {
  steps: TypeformStep[];
  values: Record<string, string | boolean>;
  errors?: Record<string, string>;
  formError?: string;
  submitting?: boolean;
  submitLabel?: string;
  onChange: (id: string, value: string | boolean) => void;
  onSubmit: () => void;
  validateStep?: (step: TypeformStep, value: string | boolean) => string | undefined;
};

export default function TypeformFlow({
  steps,
  values,
  errors = {},
  formError = "",
  submitting = false,
  submitLabel = "Send",
  onChange,
  onSubmit,
  validateStep,
}: Props) {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [localError, setLocalError] = useState("");
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const step = steps[index];
  const isLast = index === steps.length - 1;
  const progress = useMemo(() => `${Math.round(((index + 1) / steps.length) * 100)}%`, [index, steps.length]);
  const value = values[step.id];

  useEffect(() => {
    setLocalError("");
    const t = window.setTimeout(() => inputRef.current?.focus(), 180);
    return () => window.clearTimeout(t);
  }, [index]);

  function currentError() {
    return localError || errors[step.id] || "";
  }

  function validateCurrent(): boolean {
    const err = validateStep?.(step, value);
    if (err) {
      setLocalError(err);
      return false;
    }
    if (step.type === "sms") {
      /* optional */
    } else if (step.type === "contact") {
      const first = String(values.firstName || "").trim();
      const last = String(values.lastName || "").trim();
      const email = String(values.email || "").trim();
      const phone = String(values.phone || "").trim();
      if (!first) { setLocalError("Enter your first name."); return false; }
      if (!last) { setLocalError("Enter your last name."); return false; }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setLocalError("Enter a valid email address.");
        return false;
      }
      const digits = phone.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 15) {
        setLocalError("Enter a mobile number with at least 10 digits.");
        return false;
      }
    } else {
      const empty = typeof value !== "string" || !value.trim();
      if (empty) {
        setLocalError("This is needed to continue.");
        return false;
      }
    }
    setLocalError("");
    return true;
  }

  function goNext() {
    if (!validateCurrent()) return;
    if (isLast) {
      onSubmit();
      return;
    }
    setDir("fwd");
    setIndex((i) => Math.min(steps.length - 1, i + 1));
  }

  function goBack() {
    setLocalError("");
    setDir("back");
    setIndex((i) => Math.max(0, i - 1));
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      if (step.type === "textarea" && !e.metaKey && !e.ctrlKey) return;
      e.preventDefault();
      goNext();
    }
  }

  const err = currentError();

  return (
    <div className="tf-flow" onKeyDown={onKey}>
      <div className="tf-progress-row">
        <p>
          {index + 1} of {steps.length}
        </p>
        <p>Press Enter</p>
      </div>
      <div className="tf-progress" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1}>
        <span style={{ width: progress }} />
      </div>

      <div key={step.id} className={`tf-step tf-step-${dir}`}>
        <h2 className="tf-title">{step.title}</h2>
        {step.lead ? <p className="tf-lead">{step.lead}</p> : null}

        {step.type === "choice" ? (
          <div className={`tf-choices tf-choices-${step.columns || 2}`}>
            {step.options.map((option, i) => {
              const on = value === option;
              return (
                <button
                  key={option}
                  type="button"
                  className={on ? "is-on" : undefined}
                  aria-pressed={on}
                  onClick={() => {
                    onChange(step.id, option);
                    setLocalError("");
                    window.setTimeout(() => {
                      setDir("fwd");
                      if (index === steps.length - 1) onSubmit();
                      else setIndex((n) => n + 1);
                    }, 160);
                  }}
                >
                  <span className="tf-key" aria-hidden="true">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {option}
                </button>
              );
            })}
          </div>
        ) : null}

        {step.type === "text" || step.type === "email" || step.type === "tel" ? (
          <input
            ref={(el) => {
              inputRef.current = el;
            }}
            className="tf-input"
            id={`tf-${step.id}`}
            name={step.id}
            type={step.type}
            autoComplete={step.autoComplete}
            placeholder={step.placeholder || ""}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => {
              onChange(step.id, e.target.value);
              setLocalError("");
            }}
          />
        ) : null}

        {step.type === "textarea" ? (
          <textarea
            ref={(el) => {
              inputRef.current = el;
            }}
            className="tf-input tf-textarea"
            id={`tf-${step.id}`}
            name={step.id}
            rows={5}
            placeholder={step.placeholder || ""}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => {
              onChange(step.id, e.target.value);
              setLocalError("");
            }}
          />
        ) : null}


        {step.type === "contact" ? (
          <div className="tf-contact">
            <div className="tf-contact-row">
              <label>
                <span>First name</span>
                <input
                  className="tf-input"
                  name="firstName"
                  autoComplete="given-name"
                  placeholder="First name"
                  value={String(values.firstName || "")}
                  onChange={(e) => { onChange("firstName", e.target.value); setLocalError(""); }}
                />
              </label>
              <label>
                <span>Last name</span>
                <input
                  className="tf-input"
                  name="lastName"
                  autoComplete="family-name"
                  placeholder="Last name"
                  value={String(values.lastName || "")}
                  onChange={(e) => { onChange("lastName", e.target.value); setLocalError(""); }}
                />
              </label>
            </div>
            <label>
              <span>Email</span>
              <input
                className="tf-input"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@email.com"
                value={String(values.email || "")}
                onChange={(e) => { onChange("email", e.target.value); setLocalError(""); }}
              />
            </label>
            <label>
              <span>Mobile number</span>
              <input
                className="tf-input"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="(917) 000-0000"
                value={String(values.phone || "")}
                onChange={(e) => { onChange("phone", e.target.value); setLocalError(""); }}
              />
            </label>
            <label className="tf-check">
              <input
                type="checkbox"
                name="smsOptIn"
                checked={Boolean(values.smsOptIn)}
                onChange={(e) => onChange("smsOptIn", e.target.checked)}
              />
              <span>
                Optional: text me about scheduling and appointment reminders. Message frequency varies. Msg &amp; data
                rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of purchase.{" "}
                <a href="/policies">SMS terms</a>
              </span>
            </label>
            <p className="tf-legal">
              By continuing you agree to our <a href="/policies">privacy policy</a>. We use your details only to arrange
              your care, and we never sell them.
            </p>
          </div>
        ) : null}

        {step.type === "sms" ? (
          <label className="tf-check">
            <input
              type="checkbox"
              name="smsOptIn"
              checked={Boolean(value)}
              onChange={(e) => onChange("smsOptIn", e.target.checked)}
            />
            <span>
              Optional: text me about scheduling and appointment reminders. Message frequency varies. Msg &amp; data
              rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of purchase.{" "}
              <a href="/policies">SMS terms</a>
            </span>
          </label>
        ) : null}

        {err ? <p className="tf-error">{err}</p> : null}
        {isLast && formError ? <p className="tf-error">{formError}</p> : null}

        {step.type === "sms" ? (
          <p className="tf-legal">
            By continuing you agree to our <a href="/policies">privacy policy</a>. We use your details only to arrange
            your care, and we never sell them.
          </p>
        ) : null}

        <div className="tf-actions">
          {index > 0 ? (
            <button type="button" className="tf-back" onClick={goBack}>
              Back
            </button>
          ) : (
            <span />
          )}
          {step.type !== "choice" ? (
            <button type="button" className="tf-next" onClick={goNext} disabled={submitting}>
              {submitting ? "Sending…" : isLast ? submitLabel : "OK"}
              {!isLast && !submitting ? <span className="tf-enter">Enter ↵</span> : null}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
