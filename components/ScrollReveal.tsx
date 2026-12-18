"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Lightweight scroll-reveal: one IntersectionObserver, CSS-only transitions.
 * - Only elements that start BELOW the fold are hidden, so above-the-fold content (and LCP) never waits.
 * - Nothing is hidden unless this script runs, so no-JS and reduced-motion visitors see everything.
 * - Never touches forms, iframes, inputs or booking embeds, and is skipped on funnel/booking routes.
 */
const SKIP_PATHS = /^\/(book|consultation-requested|joint|memberships|sms-|20m-|consult|private-consult|qr|hero-)/;
const FORM_SEL = "form, iframe, input, select, textarea, [data-booking], [data-no-reveal]";
const MAX_ITEMS = 140;
const DURATION = 640;

type Item = { el: HTMLElement; idx: number };

export default function ScrollReveal() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    if (SKIP_PATHS.test(pathname)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const root = document.documentElement;
    root.classList.add("js-reveal");
    const timers: number[] = [];
    let io: IntersectionObserver | undefined;
    let cancelled = false;

    // ---- header shadow / shrink on scroll (works on every page type) ----
    let ticking = false;
    const syncHeader = () => {
      ticking = false;
      const scrolled = (window.scrollY || 0) > 16;
      document.querySelectorAll("[data-site-header], .site-header").forEach((h) => h.classList.toggle("is-scrolled", scrolled));
    };
    const onScrollHeader = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(syncHeader);
    };
    window.addEventListener("scroll", onScrollHeader, { passive: true });
    syncHeader();

    const vh = () => window.innerHeight || document.documentElement.clientHeight;

    const usable = (el: HTMLElement): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "HEADER" || tag === "NAV" || tag === "FOOTER") return false;
      if (el.closest("header, footer, nav, form, details:not([open])")) return false;
      if (el.matches(FORM_SEL) || el.querySelector(FORM_SEL)) return false;
      if (el.style.transform || el.hasAttribute("data-motion-skip")) return false;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.position === "absolute" || cs.position === "fixed" || cs.position === "sticky") return false;
      const r = el.getBoundingClientRect();
      return r.height > 8 && r.width > 8;
    };

    const isCardGroup = (el: HTMLElement): boolean => {
      const cs = getComputedStyle(el);
      if (cs.display !== "grid" && cs.display !== "flex" && cs.display !== "inline-grid") return false;
      const kids = Array.from(el.children).filter((c): c is HTMLElement => c instanceof HTMLElement && usable(c));
      if (kids.length < 2) return false;
      if (cs.display === "flex" && cs.flexDirection.startsWith("column") ) return false;
      // Rows of small buttons/chips are not card groups.
      const tall = kids.filter((k) => k.getBoundingClientRect().height >= 72).length;
      return tall >= 2;
    };

    const collect = (container: HTMLElement, depth: number, out: Item[]) => {
      const kids = Array.from(container.children).filter((c): c is HTMLElement => c instanceof HTMLElement && usable(c));
      if (kids.length === 1 && depth < 3 && !isCardGroup(kids[0])) {
        const only = kids[0];
        const cs = getComputedStyle(only);
        // Pure wrapper (block/flex column holding more structure): look inside.
        if (only.children.length > 1 && cs.display !== "inline" && only.querySelector("h1, h2, h3, p, a, article, figure, li, div")) {
          collect(only, depth + 1, out);
          return;
        }
      }
      kids.forEach((k) => {
        if (depth < 4 && isCardGroup(k)) {
          Array.from(k.children)
            .filter((c): c is HTMLElement => c instanceof HTMLElement && usable(c))
            .forEach((c, i) => out.push({ el: c, idx: i }));
        } else {
          out.push({ el: k, idx: 0 });
        }
      });
    };

    const finish = (el: HTMLElement) => {
      el.classList.remove("rv", "rv-in");
      el.style.removeProperty("--rv-d");
    };

    const reveal = (el: HTMLElement, immediate = false) => {
      if (!el.classList.contains("rv") || el.classList.contains("rv-in")) return;
      if (immediate) el.style.setProperty("--rv-d", "0ms");
      el.classList.add("rv-in");
      io?.unobserve(el);
      const delay = parseFloat(el.style.getPropertyValue("--rv-d")) || 0;
      timers.push(window.setTimeout(() => finish(el), DURATION + delay + 120));
    };

    const mark = () => {
      if (cancelled) return;
      if (!("IntersectionObserver" in window)) return;
      const items: Item[] = [];
      const sections = Array.from(document.querySelectorAll<HTMLElement>("main section, .artifact-root section, .blog-page section, section"))
        .filter((s, i, a) => a.indexOf(s) === i)
        .filter((s) => !s.closest("header, footer, nav, form, .hero-premium, [data-hero-premium]") && !s.matches(".site-newsletter, [data-hero-premium], .hero-premium"));
      sections.forEach((s) => collect(s, 0, items));

      // Long-form articles: headings, figures, quotes and tables only (never body paragraphs).
      document.querySelectorAll<HTMLElement>(".prose > h2, .prose > h3, .prose > figure, .prose > blockquote, .bp-table, .bp-byline, .bp-related, article > h2").forEach((el) => {
        if (usable(el)) items.push({ el, idx: 0 });
      });

      document.querySelectorAll<HTMLElement>(".bp-grid > *, .bp-lead > *").forEach((el, i) => {
        if (usable(el)) items.push({ el, idx: i });
      });

      const h = vh();
      let n = 0;
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            const el = e.target as HTMLElement;
            if (e.isIntersecting) reveal(el);
            else if (e.boundingClientRect.top < 0) reveal(el, true); // already scrolled past
          });
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0 },
      );
      const seen = new Set<HTMLElement>();
      for (const { el, idx } of items) {
        if (n >= MAX_ITEMS) break;
        if (seen.has(el) || el.classList.contains("rv")) continue;
        // Skip anything nested inside an already-marked ancestor (avoid double fades).
        let nested = false;
        for (let p = el.parentElement; p; p = p.parentElement) if (seen.has(p)) { nested = true; break; }
        if (nested) continue;
        const top = el.getBoundingClientRect().top;
        if (top < h * 0.94) continue; // in or above the first screen: leave alone
        seen.add(el);
        el.classList.add("rv");
        el.style.setProperty("--rv-d", `${(idx % 4) * 90}ms`);
        io.observe(el);
        n++;
      }
    };

    // Safety net: anything still hidden while inside the viewport (jump links, zoom, odd IO timing) is shown.
    let sweepQueued = false;
    const sweep = () => {
      sweepQueued = false;
      const h = vh();
      document.querySelectorAll<HTMLElement>(".rv:not(.rv-in)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < h * 0.98) reveal(el, r.bottom < 0);
      });
    };
    const onScrollSweep = () => {
      if (sweepQueued) return;
      sweepQueued = true;
      window.setTimeout(sweep, 180);
    };
    window.addEventListener("scroll", onScrollSweep, { passive: true });
    window.addEventListener("hashchange", onScrollSweep);
    const showAll = () => document.querySelectorAll<HTMLElement>(".rv").forEach((el) => finish(el));
    window.addEventListener("beforeprint", showAll);
    const onReduce = () => { if (reduce.matches) showAll(); };
    reduce.addEventListener("change", onReduce);

    // Hero: very slow settle-in on photo heroes that clip their image (transform only; starts at scale 1 so nothing jumps).
    const heroImgs = document.querySelectorAll<HTMLElement>("header + section img, .hero-premium-quiet ~ * img");
    heroImgs.forEach((img) => {
      const p = img.parentElement;
      if (!p || img.closest(".hero-premium")) return;
      const o = getComputedStyle(p).overflow;
      if (o === "hidden" || o === "clip") img.classList.add("hero-zoom");
    });

    // Wait for hydration and the other enhancement scripts to settle before marking.
    const start = () => {
      if (cancelled) return;
      requestAnimationFrame(() => requestAnimationFrame(mark));
    };
    if (document.readyState === "complete") timers.push(window.setTimeout(start, 120));
    else window.addEventListener("load", () => timers.push(window.setTimeout(start, 120)), { once: true });

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
      io?.disconnect();
      window.removeEventListener("scroll", onScrollHeader);
      window.removeEventListener("scroll", onScrollSweep);
      window.removeEventListener("hashchange", onScrollSweep);
      window.removeEventListener("beforeprint", showAll);
      reduce.removeEventListener("change", onReduce);
      showAll();
      root.classList.remove("js-reveal");
    };
  }, [pathname]);

  return null;
}
