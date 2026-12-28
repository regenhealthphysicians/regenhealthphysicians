"use client";

import { useEffect } from "react";
import { loadGtm } from "@/components/Tracking";

/** /joint loads the sitewide GTM container straight away instead of waiting for the deferred sitewide loader. */
export default function FunnelGtm() {
  useEffect(() => {
    loadGtm();
  }, []);
  return null;
}
