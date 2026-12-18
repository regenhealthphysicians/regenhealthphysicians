"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { trackLead } from "@/lib/analytics";

export default function NewsletterSignup() {
  const pathname = usePathname();
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const footer = document.querySelector("footer");
    let slot = document.getElementById("site-newsletter-slot") as HTMLElement | null;
    if (!slot) {
      slot = document.createElement("div");
      slot.id = "site-newsletter-slot";
    }
    if (footer && footer.parentElement) {
      if (slot.nextElementSibling !== footer) footer.parentElement.insertBefore(slot, footer);
    } else if (slot.parentElement !== document.body) {
      // Pages without a footer (such as /book) should still show this at the bottom, not inside the header.
      document.body.appendChild(slot);
    }
    setHost(slot);
  }, [pathname]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          firstName,
          website,
          sourcePage: pathname || "/",
        }),
      });
      const data = (await res.json()) as { ok?: boolean; errors?: Record<string, string> };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.errors?.email || data.errors?.form || "Please check your email and try again.");
        return;
      }
      trackLead("newsletter");
      setStatus("success");
      setMessage("You’re subscribed. We’ll write only when there’s something worth reading.");
      setEmail("");
      setFirstName("");
    } catch {
      setStatus("error");
      setMessage("We couldn’t add you just then. Please try again, or call (917) 905-9661.");
    }
  }

  // Landing pages (/joint, /private-consult) keep a single call to action.
  if (!host || pathname === "/joint" || pathname === "/private-consult") return null;

  return createPortal(
    <section className="site-newsletter" aria-labelledby="newsletter-title">
      <div className="site-newsletter-inner">
        <div className="site-newsletter-copy">
          <p className="site-newsletter-kicker">The practice, by email</p>
          <h2 id="newsletter-title">Occasional notes from Madison Avenue.</h2>
          <p>Announcements and useful updates from the practice. No series, and you can unsubscribe at any time.</p>
        </div>
        {status === "success" ? (
          <p className="site-newsletter-success" role="status">
            {message}
          </p>
        ) : (
          <form className="site-newsletter-form" onSubmit={onSubmit} noValidate>
            <div className="book-hp" aria-hidden="true">
              <label>
                Website
                <input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </label>
            </div>
            <label className="site-newsletter-field">
              <span className="sr-only">First name (optional)</span>
              <input
                type="text"
                name="firstName"
                autoComplete="given-name"
                placeholder="First name (optional)"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </label>
            <label className="site-newsletter-field site-newsletter-email">
              <span className="sr-only">Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <button type="submit" className="site-newsletter-btn" disabled={status === "submitting"}>
              {status === "submitting" ? "Sending…" : "Subscribe"}
            </button>
            {status === "error" && message ? (
              <p className="site-newsletter-error" role="alert">
                {message}
              </p>
            ) : null}
            <p className="site-newsletter-consent">
              This is for email only. We won’t text you from this form. You can unsubscribe at any time.
            </p>
          </form>
        )}
      </div>
    </section>,
    host,
  );
}
