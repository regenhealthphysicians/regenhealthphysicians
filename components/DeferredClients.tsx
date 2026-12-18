"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Mount below-the-fold client islands after the hero has had a chance to become LCP. */
export default function DeferredClients({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const start = () => {
      if (!cancelled) setReady(true);
    };
    const idle = (cb: () => void) => {
      const ric = (window as Window & { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
      if (typeof ric === "function") ric(cb, { timeout: 2500 });
      else window.setTimeout(cb, 1);
    };
    const onReady = () => idle(start);
    if (document.readyState === "complete") onReady();
    else window.addEventListener("load", onReady, { once: true });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) return null;
  return <>{children}</>;
}
