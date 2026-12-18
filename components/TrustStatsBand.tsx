"use client";

import { useEffect, useRef } from "react";

export default function TrustStatsBand() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ready = () => root.classList.add("is-ready");
    if (reduce) {
      ready();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          ready();
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(root);
    const timer = window.setTimeout(ready, 1200);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section ref={rootRef} className="trust-band" aria-label="Practice facts">
      <div className="trust-grid">
        <article className="trust-card">
          <p className="trust-stat trust-stat-gold">
            4.8
            <span className="trust-stars" aria-label="4.8 out of 5 stars">
              ★★★★★
            </span>
          </p>
          <p className="trust-stat-line">on Google</p>
          <p className="trust-copy">from patients who&apos;ve been in</p>
        </article>
        <article className="trust-card">
          <p className="trust-stat">500+</p>
          <p className="trust-stat-line">New Yorkers</p>
          <p className="trust-copy">already helped</p>
        </article>
        <article className="trust-card">
          <p className="trust-stat trust-stat-word">A physician on your case</p>
          <p className="trust-copy">from first visit to follow‑up</p>
        </article>
        <article className="trust-card">
          <p className="trust-stat trust-stat-word">A clear written plan</p>
          <p className="trust-copy">before you spend a dollar</p>
        </article>
      </div>
    </section>
  );
}
