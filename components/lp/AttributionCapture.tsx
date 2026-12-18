"use client";

import { useEffect } from "react";
import { captureAttributionTo } from "@/lib/lp/attribution";

/** Same first-landing capture as the funnel's /joint (sessionStorage + localStorage, 30 days). */
export default function AttributionCapture({ storageKey, landing }: { storageKey: string; landing: string }) {
  useEffect(() => {
    captureAttributionTo(storageKey, landing);
  }, [storageKey, landing]);
  return null;
}
