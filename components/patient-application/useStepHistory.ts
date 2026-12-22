"use client";

import { useEffect, useRef } from "react";

/**
 * Lets the browser's Back and Forward buttons move between steps instead of leaving the form. The history entry holds
 * only a step number and the time this page was loaded; never answers. Entries from before a refresh are ignored,
 * because a refresh starts the form again.
 */
export function useStepHistory(onStep: (step: number) => void) {
  const show = useRef(onStep);
  useEffect(() => {
    show.current = onStep;
  }, [onStep]);
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const state = e.state as { paStep?: unknown; paLoad?: unknown } | null;
      show.current(state?.paLoad === performance.timeOrigin && typeof state.paStep === "number" ? state.paStep : 1);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
}

export function recordStep(step: number) {
  window.history.pushState({ paStep: step, paLoad: performance.timeOrigin }, "");
}
