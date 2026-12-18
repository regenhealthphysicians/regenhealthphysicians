"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ATTRIBUTION_STORAGE_KEY, readAttributionFrom } from "@/lib/lp/attribution";
import { JOINTS, LOW_COST, MUSE_QUESTIONS } from "@/lib/lp/jointLead";
import { trackLead } from "@/lib/analytics";

const ROHIT_CALENDAR_ID = "BcuAq05l6tPYrxpbD6ZQ"; // same booking widget the live /joint/assessment uses

type W = Window & { dataLayer?: unknown[]; fbq?: (...args: unknown[]) => void };

function push(event: string, extra: Record<string, string> = {}) {
  const w = window as W;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...extra });
}
function pixel(kind: "track" | "trackCustom", name: string) {
  const w = window as W;
  try {
    if (typeof w.fbq === "function") w.fbq(kind, name);
  } catch {
    /* pixel blocked */
  }
}

function bookingSrc(c: { firstName: string; email: string; phone: string }) {
  const p = new URLSearchParams({ timezone: "America/New_York" });
  if (c.firstName.trim()) p.set("first_name", c.firstName.trim());
  if (c.email.trim()) p.set("email", c.email.trim());
  const digits = c.phone.replace(/[^0-9]/g, "");
  if (digits.length === 10) p.set("phone", `+1${digits}`);
  else if (digits.length === 11 && digits.startsWith("1")) p.set("phone", `+${digits}`);
  return `https://api.leadconnectorhq.com/widget/booking/${ROHIT_CALENDAR_ID}?${p.toString()}`;
}

const S = {
  label: { display: "flex", flexDirection: "column", gap: 4, fontSize: 14, fontWeight: 500 } as const,
  input: { minHeight: 48, padding: "0 12px", border: "1px solid #B8B0A3", borderRadius: 8, background: "#FFFFFF", fontSize: 16, color: "#0B0B0B" } as const,
  primary: { minHeight: 54, border: 0, background: "#0F4A56", color: "#FFFFFF", borderRadius: 10, font: "inherit", fontSize: 17, fontWeight: 600, cursor: "pointer" } as const,
  h2: { margin: "0 0 6px", fontSize: 24, lineHeight: 1.2, fontWeight: 600 } as const,
  err: { margin: "4px 0 0", fontSize: 13, color: "#B00020" } as const,
};

/** Same as the funnel's RohitBookingWidget: /joint/confirmed with only the slot time (never contact details). */
function confirmedUrl(payload: unknown): string {
  const params = new URLSearchParams();
  if (payload && typeof payload === "object") {
    const p = payload as Record<string, unknown>;
    const pick = (...keys: string[]) => {
      for (const key of keys) {
        const v = p[key];
        if (typeof v === "string" || typeof v === "number") {
          const d = new Date(typeof v === "number" ? v : v);
          if (!Number.isNaN(d.getTime())) return d.toISOString();
        }
      }
      return "";
    };
    const start = pick("startTime", "start_time", "selectedSlot", "start");
    const end = pick("endTime", "end_time", "end");
    if (start) params.set("start", start);
    if (end) params.set("end", end);
  }
  const q = params.toString();
  return "/joint/confirmed" + (q ? "?" + q : "");
}

export default function MuseForm() {
  const [step, setStep] = useState(1);
  const [joint, setJoint] = useState("");
  const [firstName, setFirstName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [sms, setSms] = useState(false);
  const [website, setWebsite] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const lowCost = answers.budget === LOW_COST;

  useEffect(() => {
    if (step > 1) boxRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step]);

  // Same postMessage handling as the funnel's RohitBookingWidget: resize, and send completed bookings to /joint/confirmed.
  useEffect(() => {
    if (step !== 4 || lowCost) return;
    function onMessage(event: MessageEvent) {
      const origin = event.origin || "";
      if (!origin.includes("leadconnectorhq.com") && !origin.includes("msgsndr.com")) return;
      if (Array.isArray(event.data) && event.data[0] === "msgsndr-booking-complete") {
        push("joint_booking_confirmed_redirect");
        window.location.href = confirmedUrl(event.data[1]);
        return;
      }
      const d = event.data as { scrollHeight?: number; height?: number } | number | null;
      const h = typeof d === "number" ? d : d && typeof d === "object" ? Number(d.scrollHeight || d.height || 0) : 0;
      if (h >= 400 && iframeRef.current) iframeRef.current.style.height = `${Math.min(Math.max(h, 640), 1400)}px`;
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [step, lowCost]);

  const src = useMemo(() => bookingSrc({ firstName, email, phone }), [firstName, email, phone]);

  async function send(stage: "contact" | "qualify") {
    const res = await fetch("/api/joint-lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ stage, joint, firstName, phone, email, smsConsent: sms, answers, website, attribution: readAttributionFrom(ATTRIBUTION_STORAGE_KEY) }),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; errors?: Record<string, string>; mode?: string } | null;
    if (!res.ok || !data?.ok) throw Object.assign(new Error("save"), { errors: data?.errors || {} });
    if (data.mode === "dry-run") console.info("[joint-lead] dry-run", stage, data);
    return data;
  }

  async function toStep3() {
    const e: Record<string, string> = {};
    if (!firstName.trim()) e.firstName = "Please enter your first name.";
    const d = phone.replace(/[^0-9]/g, "");
    if (!(d.length === 10 || (d.length === 11 && d.startsWith("1")))) e.phone = "Enter a 10-digit U.S. mobile number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = "Please enter a valid email address.";
    setErrors(e);
    if (Object.keys(e).length || busy) return;
    setBusy(true);
    try {
      await send("contact");
      push("joint_application_submitted", { result: "contact", page: "muse_lp" });
      pixel("track", "Lead");
      trackLead("joint_muse", { dedupe: true });
      setStep(3);
    } catch (err) {
      const fe = (err as { errors?: Record<string, string> }).errors || {};
      setErrors({ ...fe, form: fe.form || "We couldn't save your details. Please try again, or call us at (917) 905-9661." });
    } finally {
      setBusy(false);
    }
  }

  async function toStep4() {
    if (MUSE_QUESTIONS.some((q) => !answers[q.id])) {
      setErrors({ form: "Please answer all three questions." });
      return;
    }
    if (busy) return;
    setErrors({});
    setBusy(true);
    try {
      await send("qualify");
    } catch {
      /* contact is already saved at step 2; never block the booking screen on the answers note */
    } finally {
      setBusy(false);
    }
    const result = answers.budget === LOW_COST ? "membership" : "qualified";
    push("joint_qualified_lead", { result, page: "muse_lp" });
    pixel("trackCustom", "QualifiedLead");
    setStep(4);
  }

  const stepNum = step >= 3 ? 3 : step;
  const progress = step === 1 ? "33%" : step === 2 ? "66%" : "100%";

  return (
    <div ref={boxRef} id="form" data-no-reveal style={{ flex: "4 1 340px", minWidth: 0, background: "#F6F3EE", color: "#0B0B0B", borderRadius: 16, padding: 28, boxSizing: "border-box", scrollMarginTop: 16 }}>
      <p style={{ margin: "0 0 6px", fontSize: 13, color: "#4A4A4A" }}>Step {stepNum} of 3 · about 2 minutes</p>
      <div style={{ height: 4, background: "#E2DCD2", borderRadius: 2, marginBottom: 22 }}>
        <div style={{ height: 4, background: "#0F4A56", borderRadius: 2, width: progress, transition: "width .3s" }} />
      </div>

      {step === 1 && (
        <>
          <h2 style={S.h2}>See if your joint is a candidate</h2>
          <p style={{ margin: "0 0 16px", fontSize: 15, color: "#4A4A4A" }}>Which joint is bothering you most?</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
            {JOINTS.map((j) => (
              <button key={j} type="button" className="muse-choice" onClick={() => { setJoint(j); setStep(2); push("joint_muse_step", { step: "2" }); }} style={{ minHeight: 56, border: "1px solid #0F4A56", background: "#FFFFFF", color: "#0B0B0B", borderRadius: 10, font: "inherit", fontSize: 16, fontWeight: 500, cursor: "pointer" }}>
                {j}
              </button>
            ))}
          </div>
          <p style={{ margin: "16px 0 0", fontSize: 13, color: "#4A4A4A" }}>No obligation. A physician reviews every answer.</p>
        </>
      )}

      {step === 2 && (
        <form onSubmit={(e) => { e.preventDefault(); void toStep3(); }} noValidate>
          <h2 style={S.h2}>Who should our team <em>contact?</em></h2>
          <p style={{ margin: "0 0 16px", fontSize: 14, lineHeight: 1.5, color: "#4A4A4A" }}>
            A patient advocate will reach out to talk through your options. Joint: {joint}{" "}
            <button type="button" onClick={() => setStep(1)} style={{ border: 0, background: "none", padding: 0, color: "#0F4A56", textDecoration: "underline", font: "inherit", cursor: "pointer" }}>Change</button>
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <label style={S.label}>First name
              <input id="muse-first" type="text" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} style={S.input} aria-invalid={!!errors.firstName} />
              {errors.firstName && <span style={S.err}>{errors.firstName}</span>}
            </label>
            <label style={S.label}>Mobile
              <input id="muse-phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} style={S.input} aria-invalid={!!errors.phone} />
              {errors.phone && <span style={S.err}>{errors.phone}</span>}
            </label>
            <label style={S.label}>Email
              <input id="muse-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} style={S.input} aria-invalid={!!errors.email} />
              {errors.email && <span style={S.err}>{errors.email}</span>}
            </label>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
            <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 12, lineHeight: 1.45, color: "#4A4A4A" }}>
              <input id="muse-sms" type="checkbox" checked={sms} onChange={(e) => setSms(e.target.checked)} style={{ marginTop: 2, width: 18, height: 18, flex: "none" }} />
              <span>Text me about my consultation. Msg &amp; data rates may apply. Reply STOP to opt out. Not required to book. <a href="/sms-terms">SMS Terms</a> · <a href="/sms-privacy">SMS Privacy</a></span>
            </label>
            {errors.form && <p role="alert" style={S.err}>{errors.form}</p>}
            <button type="submit" disabled={busy} style={{ ...S.primary, opacity: busy ? 0.7 : 1 }}>{busy ? "Sending…" : "Request my consultation"}</button>
          </div>
        </form>
      )}

      {step === 3 && (
        <>
          <h2 style={{ ...S.h2, margin: "0 0 16px", fontSize: 22 }}>Three quick questions for Dr. Dhaliwal</h2>
          {MUSE_QUESTIONS.map((q) => (
            <fieldset key={q.id} style={{ border: 0, margin: "0 0 16px", padding: 0 }}>
              <legend style={{ fontSize: 15, fontWeight: 600, marginBottom: 8, padding: 0 }}>{q.title}</legend>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {q.opts.map((o) => {
                  const sel = answers[q.id] === o;
                  return (
                    <button key={o} type="button" aria-pressed={sel} className="muse-choice" onClick={() => setAnswers({ ...answers, [q.id]: o })} style={{ minHeight: 46, textAlign: "left", padding: "0 14px", border: `1px solid ${sel ? "#0F4A56" : "#B8B0A3"}`, background: sel ? "#0F4A56" : "#FFFFFF", color: sel ? "#FFFFFF" : "#0B0B0B", borderRadius: 8, font: "inherit", fontSize: 15, cursor: "pointer" }}>
                      {o}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
          {errors.form && <p role="alert" style={{ ...S.err, margin: "0 0 10px" }}>{errors.form}</p>}
          <button type="button" onClick={() => void toStep4()} disabled={busy} style={{ ...S.primary, width: "100%", opacity: busy ? 0.7 : 1 }}>{busy ? "Sending…" : "Finish my request"}</button>
        </>
      )}

      {step === 4 && !lowCost && (
        <div data-booking>
          <h2 style={{ ...S.h2, margin: "0 0 8px" }}>You may be a <em>good fit.</em></h2>
          <p style={{ margin: "0 0 16px", fontSize: 15, lineHeight: 1.5 }}>Pick a time for your private consultation with Rohit, our patient advocate.</p>
          <div style={{ border: "1px solid #B8B0A3", borderRadius: 12, background: "#FFFFFF", overflow: "hidden" }}>
            <iframe ref={iframeRef} src={src} title="Stem cell consult with Rohit" loading="lazy" referrerPolicy="no-referrer-when-downgrade" style={{ width: "100%", height: 720, border: 0, display: "block" }} />
          </div>
        </div>
      )}

      {step === 4 && lowCost && (
        <>
          <h2 style={{ ...S.h2, margin: "0 0 10px" }}>Start with <em>ongoing care.</em></h2>
          <p style={{ margin: "0 0 18px", fontSize: 15, lineHeight: 1.55 }}>Joint membership gives you month-to-month, physician-led care for $299/month, with 30 days&apos; notice to cancel. It isn&apos;t credited toward the 20M MUSE stem cell program and isn&apos;t insurance.</p>
          <a href="/joint/membership" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 54, background: "#0F4A56", color: "#FFFFFF", borderRadius: 10, fontSize: 17, fontWeight: 600, textDecoration: "none" }}>See the membership</a>
        </>
      )}

      <p style={{ margin: "12px 0 0", fontSize: 13, color: "#4A4A4A", textAlign: "center" }}>Your details stay private. A patient advocate reaches out within one business day.</p>
      <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px solid #E2DCD2" }}>
        <p style={{ margin: "0 0 6px", fontSize: 14, lineHeight: 1.5, fontStyle: "italic" }}>&quot;You can tell they actually care and aren&apos;t just rushing people in and out.&quot;</p>
        <p style={{ margin: 0, fontSize: 12, color: "#4A4A4A" }}>★★★★★ Mel P. · Google review</p>
      </div>
    </div>
  );
}
