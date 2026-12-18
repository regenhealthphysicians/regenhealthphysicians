"use client";

import { useEffect } from "react";
import { trackLead } from "@/lib/analytics";

/** Fires the lead events on /consultation-requested, once per session (skips if the form already fired). */
export default function LeadThankYouTracking() {
  useEffect(() => {
    trackLead("book_request", { dedupe: true });
  }, []);
  return null;
}
