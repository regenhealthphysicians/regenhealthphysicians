"use client";

import { useEffect, useRef } from "react";
import { SETTINGS } from "@/lib/patient-application/config/settings";

export type Receipt = { reference: string; receivedAt: string; status: "submitted" | "pending-staff-verification"; version: number };

export default function Confirmation({ receipt, onCorrect }: { receipt: Receipt; onCorrect: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: "start" });
  }, []);
  const pending = receipt.status === "pending-staff-verification";
  const received = new Date(receipt.receivedAt).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short", timeZone: SETTINGS.clinicTimeZone });
  return (
    <div className="pa-card pa-confirmation">
      <h2 ref={heading} tabIndex={-1} className="pa-step-title">
        {pending ? "Pending staff verification" : receipt.version > 1 ? "Your updated application was received" : "Your application was received"}
      </h2>
      {pending ? (
        <p>
          We have your answers, but this application does not count as submitted yet. Our staff must first confirm who may sign for the patient. No
          signature was accepted.
        </p>
      ) : null}
      <section className="pa-code-box" aria-labelledby="pa-reference-title">
        <h3 id="pa-reference-title">Your reference number</h3>
        <strong className="pa-code">{receipt.reference}</strong>
        <p>
          Received {received}, New York time.
          {receipt.version > 1 ? ` This is version ${receipt.version}. Your earlier version is kept unchanged.` : ""}
        </p>
        <p>Please write this number down.</p>
      </section>
      <h3>What happens next</h3>
      <p>{SETTINGS.whatHappensNext}</p>
      <p>Submitting this application does not confirm eligibility for treatment or obligate you to proceed.</p>
      <p>
        <strong>Emergency notice:</strong> {SETTINGS.emergencyNotice}
      </p>
      <h3>Need to change something?</h3>
      <p>You can correct your answers while this page is open. You will need to {pending ? "tick the acknowledgments" : "tick the acknowledgments and sign"} again.</p>
      <button type="button" className="pa-btn-outline" onClick={onCorrect}>
        Correct my application
      </button>
    </div>
  );
}
