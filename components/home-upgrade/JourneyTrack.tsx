"use client";

import { useEffect, useRef } from "react";

/** Home-only: highlight steps as they enter view. No sticky pin, no tall runway. */
export default function JourneyTrack({
  children,
  steps = 4,
}: {
  children: React.ReactNode;
  steps?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>(".hp-j-step"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const set = (n: number) => {
      const count = Math.max(0, Math.min(steps, n));
      el.style.setProperty("--p", steps ? (count / steps).toFixed(4) : "1");
      el.dataset.step = String(Math.max(1, count));
    };
    if (reduce) {
      set(steps);
      el.dataset.static = "true";
      items.forEach((item) => item.classList.add("is-in"));
      return;
    }
    const seen = new Set<number>();
    const mark = (item: HTMLElement) => {
      const i = Number(item.dataset.i || 0);
      if (i) seen.add(i);
      item.classList.add("is-in");
    };
    items.forEach((item) => {
      const r = item.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9 && r.bottom > 0) mark(item);
    });
    set(seen.size);
    el.classList.add("hp-j-enhance");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) mark(entry.target as HTMLElement);
        }
        set(seen.size);
      },
      { threshold: 0.35, rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((item) => io.observe(item));
    return () => io.disconnect();
  }, [steps]);

  return (
    <div ref={ref} className="hp-j-track" style={{ ["--p" as string]: 1 }} data-step={String(steps)}>
      {children}
    </div>
  );
}
