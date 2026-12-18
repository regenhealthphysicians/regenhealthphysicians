"use client";

import { useEffect } from "react";

/** The live /joint funnel's GTM container (Meta pixel + funnel events). Loaded only on the new /joint page. */
export const FUNNEL_GTM_ID = "GTM-58X9MX83";

export default function FunnelGtm() {
  useEffect(() => {
    if (document.querySelector("script[data-funnel-gtm]")) return;
    const w = window as Window & { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script");
    s.async = true;
    s.dataset.funnelGtm = "true";
    s.src = `https://www.googletagmanager.com/gtm.js?id=${FUNNEL_GTM_ID}`;
    document.head.appendChild(s);
  }, []);
  return null;
}
