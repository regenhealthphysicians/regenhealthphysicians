"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { trackLead } from "@/lib/analytics";
import TypeformFlow, { type TypeformStep } from "@/components/TypeformFlow";

const STEPS: TypeformStep[] = [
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
    autoComplete: "email",
    placeholder: "you@email.com",
  },
  {
    id: "phone",
    type: "tel",
    title: "And a mobile number?",
    autoComplete: "tel",
    placeholder: "(917) 000-0000",
  },
  {
    id: "subject",
    type: "text",
    title: "What is this about?",
    placeholder: "A short subject",
  },
  {
    id: "message",
    type: "textarea",
    title: "How can we help?",
    lead: "Please don’t include medical details here. In an emergency, call 911.",
    placeholder: "A short message",
  },
  {
    id: "smsOptIn",
    type: "sms",
    title: "Would you like optional text reminders?",
    lead: "This is optional, and you can say no. We won’t text you unless you opt in.",
  },
];

function ContactTypeform() {
  const [values, setValues] = useState<Record<string, string | boolean>>({ smsOptIn: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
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
      const firstName = String(values.firstName || "").trim();
      const lastName = String(values.lastName || "").trim();
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "contact",
          firstName,
          lastName,
          name: `${firstName} ${lastName}`.trim(),
          email: values.email,
          phone: values.phone,
          subject: values.subject,
          message: values.message,
          smsOptIn: Boolean(values.smsOptIn),
          website,
          sourcePage: window.location.pathname,
          service: values.subject,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; errors?: Record<string, string> };
      if (!res.ok || !data.ok) {
        setErrors(data.errors || {});
        setFormError(data.errors?.form || (data.errors ? Object.values(data.errors)[0] : "") || "Please check the form and try again.");
        return;
      }
      trackLead("contact");
      setDone(true);
    } catch {
      setFormError("We couldn’t send your message just then. Please call (917) 905-9661.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="tf-flow" role="status">
        <h2 className="tf-title">Thank you.</h2>
        <p className="tf-lead">We received your message and will reply within one business day.</p>
      </div>
    );
  }

  return (
    <form className="tf-contact" onSubmit={(e) => e.preventDefault()} noValidate>
      <div className="book-hp" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      <TypeformFlow
        steps={STEPS}
        values={values}
        errors={errors}
        formError={formError}
        submitting={submitting}
        submitLabel="Send message"
        onChange={onChange}
        onSubmit={onSubmit}
      />
    </form>
  );
}

export default function ContactForm() {
  const [target, setTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const mount = document.getElementById("rhpny-contact-form");
    setTarget(mount);
  }, []);

  if (!target) return null;
  return createPortal(<ContactTypeform />, target);
}
