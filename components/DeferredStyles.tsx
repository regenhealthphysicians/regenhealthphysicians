"use client";

import { useEffect } from "react";

/** Load the full stylesheet after first paint so it does not block the hero LCP. */
export default function DeferredStyles() {
  useEffect(() => {
    void import("../app/globals.css");
    void import("../app/motion.css");
    void import("../app/reveal.css");
    void import("../app/mobile-polish.css");
  }, []);
  return null;
}
