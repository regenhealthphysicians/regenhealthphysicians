"use client";

import { useEffect, useState } from "react";
import { MAIN_SITE_BOOKING } from "@/lib/booking";
import { QUIZ_CALENDAR_PARAMS, QUIZ_COMBINED_PARAM, QUIZ_FIELD_IDS } from "@/lib/questionnaire";

const INBOUND_TRACKING_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "fbclid",
  "wbraid",
  "gbraid",
  "msclkid",
] as const;

function sourcePath(): string {
  if (typeof window === "undefined") return "/book";
  const from = new URLSearchParams(window.location.search).get("from");
  if (from) return from.slice(0, 120);
  const ref = document.referrer;
  if (ref) {
    try {
      const url = new URL(ref);
      if (url.origin === window.location.origin) return url.pathname.slice(0, 120);
    } catch {
      /* ignore */
    }
  }
  return "/book";
}

function buildWidgetSrc(quiz?: Record<string, string | boolean>): string {
  const params = new URLSearchParams();
  params.set("timezone", MAIN_SITE_BOOKING.timezone);
  params.set("utm_source", "main-website");
  params.set("utm_medium", "organic");
  params.set("utm_campaign", "main-website-consultation-regenhealth");
  params.set("utm_content", sourcePath());

  if (typeof window !== "undefined") {
    const inbound = new URLSearchParams(window.location.search);
    for (const key of INBOUND_TRACKING_KEYS) {
      const value = inbound.get(key)?.trim();
      if (value) params.set(key, value.slice(0, 180));
    }
    const gclid = inbound.get("gclid")?.trim();
    if (gclid) params.set("google_click_id", gclid.slice(0, 180));
  }

  if (quiz) {
    const parts: string[] = [];
    for (const key of QUIZ_FIELD_IDS) {
      const value = quiz[key];
      if (typeof value === "string" && value.trim()) {
        const trimmed = value.trim().slice(0, 180);
        params.set(QUIZ_CALENDAR_PARAMS[key], trimmed);
        parts.push(`${key}:${trimmed}`);
      }
    }
    if (parts.length) {
      params.set(QUIZ_COMBINED_PARAM, parts.join(" | ").slice(0, 800));
    }
  }

  return `${MAIN_SITE_BOOKING.widgetUrl}?${params.toString()}`;
}

export default function BookingWidget({ quiz }: { quiz?: Record<string, string | boolean> } = {}) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    setSrc(buildWidgetSrc(quiz));

    if (!document.querySelector("script[data-rhpny-booking]")) {
      const script = document.createElement("script");
      script.src = "https://link.msgsndr.com/js/form_embed.js";
      script.async = true;
      script.dataset.rhpnyBooking = "true";
      document.body.appendChild(script);
    }
  }, [quiz]);

  return (
    <div className="book-widget">
      {src ? (
        <iframe
          src={src}
          id={`${MAIN_SITE_BOOKING.widgetSlug}-widget`}
          title="Choose a consultation time"
          style={{ width: "100%", border: "none", minHeight: 740, overflow: "hidden" }}
          scrolling="no"
        />
      ) : (
        <p className="book-lead">Loading available times…</p>
      )}
    </div>
  );
}
