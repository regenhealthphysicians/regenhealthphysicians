"use client";

import { useEffect } from "react";

/**
 * Desktop parallax and (on phones) Ken Burns start after the hero has painted.
 * The hero markup itself is a server component so the LCP image is not hydrated.
 */
export default function PremiumHeroMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-hero-premium]");
    if (!root) return;

    const img = root.querySelector<HTMLImageElement>("[data-hero-lcp]");
    const kb = root.querySelector<HTMLElement>("[data-hero-kb]");
    const startKenBurns = () => {
      if (!kb) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      requestAnimationFrame(() => requestAnimationFrame(() => kb.classList.add("hero-kb-ready")));
    };
    if (img) {
      if (img.complete) startKenBurns();
      else img.addEventListener("load", startKenBurns, { once: true });
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || window.matchMedia("(pointer: coarse)").matches) {
      return () => img?.removeEventListener("load", startKenBurns);
    }

    const parallax = root.querySelector<HTMLElement>("[data-hero-parallax]");
    const strands = root.querySelector<HTMLElement>("[data-hero-strands]");
    const mesh = root.querySelector<HTMLElement>("[data-hero-mesh]");
    const pin = root.querySelector<HTMLElement>("[data-hero-pin]");
    if (!parallax) return;

    let frame = 0;
    let tx = 0;
    let ty = 0;
    const onMove = (e: MouseEvent) => {
      const r = root.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        parallax.style.transform = `translate3d(${tx * -12}px, ${ty * -8}px, 0)`;
        if (strands) strands.style.transform = `translate3d(${tx * 16}px, ${ty * 10}px, 0)`;
        if (mesh) mesh.style.transform = `translate3d(${tx * 8}px, ${ty * 6}px, 0)`;
        if (pin) pin.style.transform = `translate3d(${tx * 10}px, ${ty * 6}px, 0)`;
        frame = 0;
      });
    };
    root.addEventListener("mousemove", onMove);
    return () => {
      root.removeEventListener("mousemove", onMove);
      img?.removeEventListener("load", startKenBurns);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
