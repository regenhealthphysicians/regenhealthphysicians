"use client";

import { useRef, useState } from "react";
import { readAttributionFrom } from "@/lib/lp/attribution";
import { PC_AREAS } from "@/lib/lp/privateConsult";
import { trackLead } from "@/lib/analytics";

export const PC_ATTRIBUTION_KEY = "rh_private_consult_attribution_v1";

const LABELS: Record<string, string> = { fn: "First name", ln: "Last name", ph: "Mobile phone", em: "Email", ar: "Area of concern" };

export default function PrivateConsultForm() {
  const [v, setV] = useState({ fn: "", ln: "", ph: "", em: "", ar: "", type: "In person", time: "Morning", ok: false, website: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const thanksRef = useRef<HTMLDivElement>(null);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setV({ ...v, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setErr("");
    const digits = v.ph.replace(/[^0-9]/g, "");
    const bad = (["fn", "ln", "ph", "em", "ar"] as const).find((k) =>
      k === "ph" ? !(digits.length === 10 || (digits.length === 11 && digits.startsWith("1"))) : k === "em" ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.em.trim()) : !v[k].trim(),
    );
    if (bad) {
      setErr(`Please complete: ${LABELS[bad]}.`);
      document.getElementById(bad)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/private-consult", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName: v.fn, lastName: v.ln, phone: v.ph, email: v.em, area: v.ar, consultType: v.type, bestTime: v.time,
          consent: v.ok, website: v.website, attribution: readAttributionFrom(PC_ATTRIBUTION_KEY),
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; mode?: string } | null;
      if (!res.ok || !data?.ok) throw new Error("save");
      if (data.mode === "dry-run") console.info("[private-consult] dry-run", data);
      // GOOGLE ADS CONVERSION: trackLead pushes GA4 generate_lead and fires the Ads conversion
      // "Lead Form Submissions" (ADS_LEAD_SEND_TO in lib/analytics.ts). No form values are attached.
      trackLead("private_consult", { dedupe: true });
      setDone(true);
      setTimeout(() => thanksRef.current?.focus(), 0);
    } catch {
      setErr("Something went wrong sending your request. Please call (917) 905-9661.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="thanks" id="thanks" tabIndex={-1} ref={thanksRef}>
        <h3>Thank you. Your request is with us.</h3>
        <p>Your patient advocate will call you personally, usually within one business day. If you&apos;d like to talk sooner, call <a href="tel:+19179059661">(917) 905-9661</a>, Monday–Friday, 10 AM–8 PM.</p>
      </div>
    );
  }

  return (
    <form id="lead" noValidate onSubmit={onSubmit}>
      <div className="row">
        <div className="f"><label htmlFor="fn">First name</label><input id="fn" name="first_name" type="text" autoComplete="given-name" required value={v.fn} onChange={set("fn")} /></div>
        <div className="f"><label htmlFor="ln">Last name</label><input id="ln" name="last_name" type="text" autoComplete="family-name" required value={v.ln} onChange={set("ln")} /></div>
      </div>
      <div className="row">
        <div className="f"><label htmlFor="ph">Mobile phone</label><input id="ph" name="phone" type="tel" autoComplete="tel" inputMode="tel" required value={v.ph} onChange={set("ph")} /></div>
        <div className="f"><label htmlFor="em">Email</label><input id="em" name="email" type="email" autoComplete="email" required value={v.em} onChange={set("em")} /></div>
      </div>
      <div className="f"><label htmlFor="ar">Area of concern</label>
        <select id="ar" name="area" required value={v.ar} onChange={set("ar")}>
          <option value="">Select one</option>
          {PC_AREAS.map((a) => <option key={a}>{a}</option>)}
        </select>
      </div>
      <fieldset><legend>Preferred consultation</legend>
        <div className="seg">
          {["In person", "Phone"].map((t) => (
            <label key={t}><input type="radio" name="consult_type" value={t} checked={v.type === t} onChange={set("type")} /> {t === "Phone" ? "By phone" : t}</label>
          ))}
        </div>
      </fieldset>
      <fieldset><legend>Best time to reach you</legend>
        <div className="seg">
          {["Morning", "Afternoon", "Evening"].map((t) => (
            <label key={t}><input type="radio" name="best_time" value={t} checked={v.time === t} onChange={set("time")} /> {t}</label>
          ))}
        </div>
      </fieldset>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={v.website} onChange={set("website")} style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
      <label className="consent"><input type="checkbox" id="ok" name="contact_consent" checked={v.ok} onChange={set("ok")} /><span>I agree that Regen Health Physicians may call or text me at the number above about my consultation request, including by automated means. Consent is not a condition of purchase. Message and data rates may apply; reply STOP to opt out. See our <a href="/privacy-policy">privacy policy</a> and <a href="/sms-terms">SMS terms</a>.</span></label>
      <p className="err" id="err" role="alert">{err}</p>
      <button className="btn" type="submit" disabled={busy}>{busy ? "Sending…" : "Request my private consultation"}</button>
      <p className="fine">Submitting this form does not create a doctor–patient relationship.</p>
    </form>
  );
}
