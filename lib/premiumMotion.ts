/** Desktop-only. ClientEnhancements skips this on mobile; phones use ScrollReveal instead. */
"use client";

type MotionOptions = { reduce: boolean; allowGsap?: boolean };

type Gsap = typeof import("gsap").gsap;
type ScrollTriggerType = typeof import("gsap/ScrollTrigger").ScrollTrigger;
type LenisCtor = typeof import("lenis").default;

const VERIFIED_STATS = new Set(["4.8", "500+"]);

export async function initPremiumMotion({ reduce, allowGsap = true }: MotionOptions): Promise<() => void> {
  const cleanups: Array<() => void> = [];
  const isMobile = window.matchMedia("(max-width: 860px)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  bindHeaderAndProgress(cleanups);
  mountScrollWash(cleanups);
  markHowItWorks();
  enhanceCards();
  enhanceLinks();
  enhanceBookButtons();
  if (finePointer && !isMobile) enhanceNavDropdowns(cleanups);

  if (reduce || !allowGsap) {
    if (reduce) document.body.classList.add("reduced-motion");
    bindSoftFades(cleanups);
    bindCountUps(cleanups, true);
    return () => cleanups.forEach((fn) => fn());
  }

  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);

  gsap.registerPlugin(ScrollTrigger);

  try {
    // Native scroll only: Lenis lerp made wheel, touch, and click-to-scroll feel delayed.
    // No image clip-path/scale reveals or parallax — those hid or cropped photos.
    // No How-it-works pin — pin-spacers left blank ivory gaps.
    pinHowItWorks(gsap, ScrollTrigger, true, cleanups);
    mountMarquee(cleanups);
    bindCountUps(cleanups, false);
    drawStrands(gsap, ScrollTrigger, cleanups);
    bindCardHovers(cleanups, finePointer && !isMobile);
    bindRevealSafety(cleanups);
    bindScrollTriggerRefresh(ScrollTrigger, { on() {}, off() {} }, cleanups);
  } catch (err) {
    console.warn("Motion setup failed; leaving content visible.", err);
    document.body.classList.add("motion-failed");
    forceRevealAll();
  }

  return () => {
    cleanups.forEach((fn) => {
      try {
        fn();
      } catch {
        /* ignore */
      }
    });
  };
}

function bindScrollTriggerRefresh(
  ScrollTrigger: ScrollTriggerType,
  lenis: { on: Function; off?: Function; raf?: Function },
  cleanups: Array<() => void>,
) {
  const refresh = () => {
    try {
      ScrollTrigger.refresh();
    } catch {
      /* ignore */
    }
  };
  requestAnimationFrame(refresh);
  const later = window.setTimeout(refresh, 400);
  const later2 = window.setTimeout(refresh, 1200);
  if (document.fonts?.ready) document.fonts.ready.then(refresh);
  const onResize = () => refresh();
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("orientationchange", onResize, { passive: true });
  const onLoad = () => refresh();
  if (document.readyState === "complete") onLoad();
  else window.addEventListener("load", onLoad, { once: true });
  document.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", refresh, { once: true });
  });
  const onScroll = () => ScrollTrigger.update();
  window.addEventListener("scroll", onScroll, { passive: true });
  const onHash = () => {
    forceRevealAllInView();
    refresh();
  };
  window.addEventListener("hashchange", onHash);
  cleanups.push(() => {
    window.clearTimeout(later);
    window.clearTimeout(later2);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("orientationchange", onResize);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("hashchange", onHash);
  });
  void lenis;
}

function forceRevealEl(el: HTMLElement) {
  el.classList.add("is-in", "motion-revealed");
  el.querySelectorAll<HTMLElement>(".motion-word").forEach((w) => {
    w.style.transform = "none";
    w.style.opacity = "1";
    w.style.visibility = "visible";
  });
  const wrap = el.classList.contains("motion-img-wrap") ? el : el.closest(".motion-img-wrap");
  if (wrap instanceof HTMLElement) {
    wrap.style.clipPath = "none";
    wrap.classList.add("motion-revealed");
    const img = wrap.querySelector("img");
    if (img instanceof HTMLElement && !img.style.transform?.includes("translate")) {
      /* keep parallax transform if any; just don't leave a closed clip */
    }
  }
  if (el.tagName === "IMG" || el instanceof HTMLImageElement) {
    const parent = el.closest(".motion-img-wrap");
    if (parent instanceof HTMLElement) parent.style.clipPath = "none";
  }
}

function forceRevealAllInView() {
  document.querySelectorAll<HTMLElement>("section h1, section h2, .motion-img-wrap, .motion-soft-fade").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight * 1.05) forceRevealEl(el);
  });
}

function forceRevealAll() {
  document.querySelectorAll<HTMLElement>("section h1, section h2, .motion-img-wrap, .motion-word, .motion-soft-fade").forEach((el) => {
    forceRevealEl(el);
  });
}

function bindRevealSafety(cleanups: Array<() => void>) {
  const timers = new Map<Element, number>();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const el = e.target as HTMLElement;
        const prev = timers.get(el);
        if (prev) window.clearTimeout(prev);
        if (!e.isIntersecting) {
          timers.delete(el);
          return;
        }
        const t = window.setTimeout(() => forceRevealEl(el), 1500);
        timers.set(el, t);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
  );
  document.querySelectorAll<HTMLElement>("section h1, section h2, .motion-img-wrap").forEach((el) => io.observe(el));
  cleanups.push(() => {
    timers.forEach((t) => window.clearTimeout(t));
    io.disconnect();
  });
}

function stillBelowStart(el: HTMLElement, _startPct = 90) {
  const rect = el.getBoundingClientRect();
  // Hide only when the element is still fully below the fold, with a little pre-roll
  // so the reveal starts before any part of it peeks into view.
  return rect.top > window.innerHeight + 80;
}

function startLenis(
  Lenis: LenisCtor,
  gsap: Gsap,
  ScrollTrigger: ScrollTriggerType,
  isMobile: boolean,
  cleanups: Array<() => void>,
) {
  const lenis = new Lenis({
    autoRaf: false,
    duration: isMobile ? 0.9 : 1.15,
    lerp: isMobile ? 0.14 : 0.1,
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 0.92,
    anchors: false,
  });
  document.documentElement.classList.add("lenis");

  const ticker = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(ticker);
  gsap.ticker.lagSmoothing(0);
  lenis.on("scroll", ScrollTrigger.update);

  cleanups.push(() => {
    gsap.ticker.remove(ticker);
    lenis.off("scroll", ScrollTrigger.update);
    lenis.destroy();
    document.documentElement.classList.remove("lenis");
    ScrollTrigger.getAll().forEach((t) => t.kill());
    ScrollTrigger.clearScrollMemory?.();
  });
  return lenis;
}

function bindHeaderAndProgress(cleanups: Array<() => void>) {
  let ticking = false;
  const update = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const scrolled = y > 16;
      document.body.classList.toggle("is-scrolled", scrolled);
      document.querySelectorAll("[data-site-header], .site-header").forEach((h) => {
        h.classList.toggle("is-scrolled", scrolled);
      });
      const bar = document.querySelector(".read-progress") as HTMLElement | null;
      if (bar) {
        const doc = document.documentElement;
        const total = Math.max(1, doc.scrollHeight - window.innerHeight);
        const done = Math.min(1, Math.max(0, y / total));
        bar.style.transform = `scaleX(${done})`;
      }
      const washA = document.querySelector(".scroll-wash-a") as HTMLElement | null;
      const washB = document.querySelector(".scroll-wash-b") as HTMLElement | null;
      const doc = document.documentElement;
      const prog = Math.min(1, Math.max(0, y / Math.max(1, doc.scrollHeight - window.innerHeight)));
      if (washA) washA.style.opacity = String(0.08 + prog * 0.22);
      if (washB) washB.style.opacity = String(0.26 * prog);
      ticking = false;
    });
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  cleanups.push(() => window.removeEventListener("scroll", update));
}

function mountScrollWash(cleanups: Array<() => void>) {
  if (document.querySelector(".scroll-wash")) return;
  const el = document.createElement("div");
  el.className = "scroll-wash";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<div class="scroll-wash-a"></div><div class="scroll-wash-b"></div>';
  document.body.appendChild(el);
  cleanups.push(() => el.remove());
}

function markHowItWorks() {
  const kickers = Array.from(document.querySelectorAll("p")).filter(
    (p) => (p.textContent || "").trim() === "How it works" && !p.closest("footer, a"),
  );
  kickers.forEach((p) => p.closest("section")?.classList.add("scroll-story"));
}

function enhanceCards() {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>(
      [
        '.artifact-root a[href^="/care/"]',
        ".artifact-root article",
        ".blog-card",
        ".blog-feature",
        ".seo-card",
        ".seo-related a",
        ".chronic-page .cards a",
        '.artifact-root a[href^="/learn/"]',
        '.artifact-root a[href^="/treatments/"]',
      ].join(", "),
    ),
  );
  nodes.forEach((el) => {
    if (el.closest("header, footer, nav, .hero-premium, [data-hero-premium]")) return;
    const style = el.getAttribute("style") || "";
    const looksLikeCard =
      el.classList.contains("blog-card") ||
      el.classList.contains("blog-feature") ||
      el.classList.contains("seo-card") ||
      el.tagName === "ARTICLE" ||
      /border-radius:\s*\d+px/.test(style) ||
      el.querySelector("img") !== null;
    if (!looksLikeCard && !el.getAttribute("href")?.startsWith("/care/")) return;
    if (el.matches('.artifact-root a[href^="/treatments/"]') && !/border-radius/.test(style) && !el.querySelector("img")) {
      el.classList.add("motion-row-link");
      return;
    }
    el.classList.add("motion-card");
  });

  document.querySelectorAll(".artifact-root section").forEach((sec) => {
    sec.querySelectorAll<HTMLElement>(":scope div[style*='aspect-ratio']").forEach((frame) => {
      if (frame.closest("header, footer, .hero-premium, .motion-card")) return;
      if (frame.querySelector("img")) frame.classList.add("motion-card");
    });
  });
}

function enhanceLinks() {
  document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
    if (a.closest("header, footer, nav, .hero-premium, .motion-card, .mobile-sticky-cta")) return;
    if (a.getAttribute("href") === "/book") return;
    if (a.classList.contains("motion-row-link")) return;
    const style = a.getAttribute("style") || "";
    if (/border-radius:\s*999px/.test(style) || /min-height:\s*5[0-9]px/.test(style)) return;
    if (/background:\s*rgb\(5, 6, 8\)/.test(style) && /color:\s*rgb\(255/.test(style)) return;
    if ((a.textContent || "").trim().length > 80) return;
    if (a.querySelector("img")) return;
    a.classList.add("motion-link");
  });
}

function enhanceBookButtons() {
  document.querySelectorAll<HTMLAnchorElement>('a[href="/book"], .hero-premium-btn, .mobile-sticky-cta a').forEach((a) => {
    if (a.classList.contains("hero-follow-btn")) return;
    a.classList.add("magnetic-btn");
    if (a.querySelector(".magnetic-arrow, svg")) return;
    if ((a.textContent || "").trim().length > 40) return;
    const arrow = document.createElement("span");
    arrow.className = "magnetic-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    a.appendChild(arrow);
  });
}

function enhanceNavDropdowns(cleanups: Array<() => void>) {
  const nav = document.querySelector<HTMLElement>("[data-site-header] nav");
  if (!nav || nav.dataset.motionDrop) return;
  nav.dataset.motionDrop = "1";

  const groups: Array<[string, string]> = [
    ["/#areas", "/care/"],
    ["/treatments/stem-cell-therapy", "/treatments/"],
  ];

  groups.forEach(([href, prefix]) => {
    const link = nav.querySelector<HTMLAnchorElement>(`a[href="${href}"]`);
    if (!link || link.parentElement?.classList.contains("nav-drop")) return;
    const items = uniqueLinks(prefix);
    if (items.length < 2) return;
    const wrap = document.createElement("div");
    wrap.className = "nav-drop";
    link.parentNode?.insertBefore(wrap, link);
    wrap.appendChild(link);
    const panel = document.createElement("div");
    panel.className = "nav-drop-panel";
    panel.setAttribute("role", "menu");
    items.forEach(([url, label]) => {
      const a = document.createElement("a");
      a.href = url;
      a.textContent = label;
      a.setAttribute("role", "menuitem");
      panel.appendChild(a);
    });
    wrap.appendChild(panel);
  });

  cleanups.push(() => {
    nav.querySelectorAll(".nav-drop").forEach((wrap) => {
      const link = wrap.querySelector("a");
      if (link) wrap.parentNode?.insertBefore(link, wrap);
      wrap.remove();
    });
    delete nav.dataset.motionDrop;
  });
}

function uniqueLinks(prefix: string): Array<[string, string]> {
  const seen = new Set<string>();
  const out: Array<[string, string]> = [];
  document.querySelectorAll<HTMLAnchorElement>(`a[href^="${prefix}"]`).forEach((a) => {
    const href = a.getAttribute("href") || "";
    if (!href || href.includes("#") || seen.has(href)) return;
    if (a.closest("footer") && out.length > 0) {
      /* still include footer links if we have few */
    }
    const label = (a.textContent || "").replace(/\s+/g, " ").trim();
    if (!label || label.length > 48) return;
    seen.add(href);
    out.push([href, label]);
  });
  return out.slice(0, 8);
}

function bindSoftFades(cleanups: Array<() => void>) {
  const els = collectFadeTargets();
  els.forEach((el) => el.classList.add("motion-soft-fade"));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));
  const failSafe = window.setTimeout(() => {
    els.forEach((el) => el.classList.add("is-in"));
  }, 4000);
  cleanups.push(() => {
    window.clearTimeout(failSafe);
    io.disconnect();
  });
}

function collectFadeTargets(): HTMLElement[] {
  const skips = (el: Element) =>
    Boolean(el.closest("header, footer, .util-bar, .mobile-sticky-cta, [data-hero-premium], .hero-premium"));
  const list: HTMLElement[] = [];
  document.querySelectorAll<HTMLElement>("section h2, section h3, .motion-card, .blog-card, .seo-card").forEach((el) => {
    if (!skips(el)) list.push(el);
  });
  document.querySelectorAll<HTMLElement>(".artifact-root section img, .blog-page img, .seo-page img").forEach((el) => {
    if (!skips(el) && !el.closest(".motion-img-wrap")) list.push(el);
  });
  return list;
}

function splitHeadlines(gsap: Gsap, ScrollTrigger: ScrollTriggerType, cleanups: Array<() => void>) {
  const headlines = Array.from(document.querySelectorAll<HTMLElement>("section h1, section h2")).filter(
    (h) => !h.closest("header, footer, [data-hero-premium], .hero-premium, .nav-drop"),
  );
  headlines.forEach((h) => {
    if (h.dataset.motionSplit) return;
    h.dataset.motionSplit = "1";
    splitTextNodes(h);
    const words = Array.from(h.querySelectorAll<HTMLElement>(".motion-word"));
    if (!words.length) return;
    // Content stays visible until a trigger is registered and the headline is still below the fold.
    const play = () => {
      gsap.to(words, { yPercent: 0, duration: 0.8, ease: "power3.out", stagger: 0.055, overwrite: true });
      h.dataset.motionIn = "1";
    };
    const st = ScrollTrigger.create({
      trigger: h,
      start: "top bottom+=80",
      once: true,
      onEnter: play,
    });
    if (stillBelowStart(h, 90)) {
      gsap.set(words, { yPercent: 110 });
    } else {
      gsap.set(words, { yPercent: 0 });
      h.dataset.motionIn = "1";
    }
    cleanups.push(() => st.kill());
  });
}

function splitTextNodes(root: HTMLElement) {
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || "";
      if (!text.trim()) return;
      const frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
          return;
        }
        const mask = document.createElement("span");
        mask.className = "motion-word-mask";
        const word = document.createElement("span");
        word.className = "motion-word";
        word.textContent = part;
        mask.appendChild(word);
        frag.appendChild(mask);
      });
      node.parentNode?.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      if ((node as HTMLElement).closest("button, a, script, style")) return;
      Array.from(node.childNodes).forEach(walk);
    }
  };
  Array.from(root.childNodes).forEach(walk);
}

function revealImages(gsap: Gsap, ScrollTrigger: ScrollTriggerType, cleanups: Array<() => void>) {
  const imgs = Array.from(
    document.querySelectorAll<HTMLImageElement>(".artifact-root img, .blog-page img, .seo-page img, .chronic-page img"),
  );
  imgs.forEach((img) => {
    if (img.closest("header, footer, [data-hero-premium], .hero-premium, .motion-img-wrap")) return;
    const w = img.naturalWidth || img.width;
    if (img.complete && w && w < 80) return;
    const wrap = document.createElement("span");
    wrap.className = "motion-img-wrap";
    img.parentNode?.insertBefore(wrap, img);
    wrap.appendChild(img);
    const play = () => {
      gsap.to(wrap, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "power3.out", overwrite: "auto" });
      gsap.to(img, { scale: 1.12, duration: 1.2, ease: "power2.out", overwrite: "auto" });
      wrap.classList.add("motion-revealed");
    };
    const st = ScrollTrigger.create({
      trigger: wrap,
      start: "top bottom+=80",
      once: true,
      onEnter: play,
    });
    if (stillBelowStart(wrap, 90)) {
      gsap.set(wrap, { clipPath: "inset(16% 16% 16% 16%)" });
      gsap.set(img, { scale: 1.14 });
    } else {
      gsap.set(wrap, { clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(img, { scale: 1.12 });
      wrap.classList.add("motion-revealed");
    }
    if (!img.complete) {
      img.addEventListener(
        "load",
        () => {
          ScrollTrigger.refresh();
        },
        { once: true },
      );
    }
    cleanups.push(() => {
      st.kill();
      if (wrap.parentNode) wrap.parentNode.insertBefore(img, wrap);
      wrap.remove();
    });
  });
}

function parallaxImages(
  gsap: Gsap,
  ScrollTrigger: ScrollTriggerType,
  isMobile: boolean,
  cleanups: Array<() => void>,
) {
  const amt = isMobile ? 6 : 10;
  document.querySelectorAll<HTMLElement>(".motion-img-wrap img, .artifact-root section img").forEach((img) => {
    if (img.closest("header, footer, [data-hero-premium], .hero-premium")) return;
    const tween = gsap.fromTo(
      img,
      { yPercent: -amt * 0.15 },
      {
        yPercent: amt,
        ease: "none",
        scrollTrigger: {
          trigger: img.closest(".motion-img-wrap") || img,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      },
    );
    cleanups.push(() => tween.kill());
  });
}

function pinHowItWorks(
  gsap: Gsap,
  ScrollTrigger: ScrollTriggerType,
  isMobile: boolean,
  cleanups: Array<() => void>,
) {
  const section = document.querySelector<HTMLElement>("section.scroll-story");
  if (!section) return;
  const steps = Array.from(section.querySelectorAll<HTMLElement>("ol > li"));
  if (steps.length < 2) return;
  steps[0].classList.add("is-active");

  const setActive = (index: number) => {
    steps.forEach((s, i) => s.classList.toggle("is-active", i <= index));
    section.style.setProperty("--story-progress", String((index + 1) / steps.length));
  };

  if (isMobile) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const i = steps.indexOf(e.target as HTMLElement);
          if (i >= 0) setActive(i);
        });
      },
      { threshold: 0.55 },
    );
    steps.forEach((s) => io.observe(s));
    cleanups.push(() => io.disconnect());
    return;
  }

  // Fill the viewport while pinned so the pin-spacer is not a run of empty ivory.
  section.classList.add("scroll-story-pin");
  const st = ScrollTrigger.create({
    trigger: section,
    start: "top 88px",
    end: () => `+=${Math.round(window.innerHeight * 0.85)}`,
    pin: true,
    pinSpacing: true,
    scrub: 0.4,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const i = Math.min(steps.length - 1, Math.floor(self.progress * steps.length + 0.001));
      setActive(i);
    },
  });
  cleanups.push(() => {
    st.kill();
    section.classList.remove("scroll-story-pin");
  });
}

function mountMarquee(cleanups: Array<() => void>) {
  if (document.querySelector(".motion-marquee")) return;
  const labels = uniqueLinks("/care/")
    .concat(uniqueLinks("/treatments/"))
    .map(([, label]) => label)
    .filter(Boolean);
  if (labels.length < 3) return;
  const host =
    document.querySelector("#areas")?.closest("section") ||
    document.querySelector(".artifact-root section");
  if (!host) return;
  const row = document.createElement("div");
  row.className = "motion-marquee";
  row.setAttribute("aria-hidden", "true");
  const track = document.createElement("div");
  track.className = "motion-marquee-track";
  const text = labels.join("   ·   ") + "   ·   ";
  track.innerHTML = `<span>${text}</span><span>${text}</span>`;
  row.appendChild(track);
  host.appendChild(row);
  cleanups.push(() => row.remove());
}

function bindCountUps(cleanups: Array<() => void>, instant: boolean) {
  const targets: HTMLElement[] = [];

  document.querySelectorAll("strong").forEach((n) => {
    const t = (n.textContent || "").trim();
    if (/^4\.8\b/.test(t)) {
      n.dataset.count = "4.8";
      targets.push(n as HTMLElement);
    } else if (t === "500+") {
      n.dataset.count = "500+";
      targets.push(n as HTMLElement);
    }
  });


  const run = (el: HTMLElement) => {
    if (el.dataset.counted) return;
    el.dataset.counted = "1";
    if (instant) return;
    animateStat(el);
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        run(e.target as HTMLElement);
        io.unobserve(e.target);
      });
    },
    { threshold: 0.5 },
  );
  targets.forEach((t) => io.observe(t));
  cleanups.push(() => io.disconnect());
  void VERIFIED_STATS;
}

function wrapFirstNumber(el: HTMLElement, num: string) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walk.nextNode())) {
    const text = node.textContent || "";
    const idx = text.indexOf(num);
    if (idx < 0) continue;
    const before = text.slice(0, idx);
    const after = text.slice(idx + num.length);
    const frag = document.createDocumentFragment();
    if (before) frag.appendChild(document.createTextNode(before));
    const span = document.createElement("span");
    span.dataset.count = num;
    span.textContent = num;
    frag.appendChild(span);
    if (after) frag.appendChild(document.createTextNode(after));
    node.parentNode?.replaceChild(frag, node);
    break;
  }
}

function animateStat(el: HTMLElement) {
  const raw = el.dataset.count || "";
  if (raw === "4.8") {
    let i = 0;
    const t = window.setInterval(() => {
      i += 1;
      const v = Math.min(48, i);
      el.textContent = (el.textContent || "").replace(/^[\d.]+/, (v / 10).toFixed(1));
      if (v >= 48) window.clearInterval(t);
    }, 22);
    return;
  }
  const target = raw.startsWith("500") ? 500 : 37;
  const suffix = raw.endsWith("+") ? "+" : "";
  const start = performance.now();
  const dur = 1100;
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    const n = Math.round(target * eased);
    el.textContent = `${n}${suffix}`;
    if (p < 1) requestAnimationFrame(tick);
  };
  el.textContent = `0${suffix}`;
  requestAnimationFrame(tick);
}

function drawStrands(gsap: Gsap, ScrollTrigger: ScrollTriggerType, cleanups: Array<() => void>) {
  const paths = Array.from(
    document.querySelectorAll<SVGPathElement>(
      "[data-hero-strands] path, [data-hero-premium] svg path, section svg path[stroke]",
    ),
  );
  paths.forEach((p, i) => {
    let len = 0;
    try {
      len = p.getTotalLength();
    } catch {
      return;
    }
    if (!len || len < 8) return;
    p.style.strokeDasharray = String(len);
    p.style.strokeDashoffset = String(len);
    const trigger = p.closest("svg, section, [data-hero-premium]") as HTMLElement | null;
    const tween = gsap.to(p, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: {
        trigger: trigger || p,
        start: i < 8 ? "top 80%" : "top 90%",
        end: "bottom 20%",
        scrub: 0.5,
      },
    });
    cleanups.push(() => tween.kill());
  });
}

function bindCardHovers(cleanups: Array<() => void>, desktop: boolean) {
  if (!desktop) return;
  const cards = Array.from(document.querySelectorAll<HTMLElement>(".motion-card"));
  const onMove = (e: PointerEvent) => {
    const card = e.currentTarget as HTMLElement;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(1, r.width);
    const py = (e.clientY - r.top) / Math.max(1, r.height);
    const rx = (py - 0.5) * -7;
    const ry = (px - 0.5) * 9;
    card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-10px)`;
    card.style.setProperty("--glow-x", `${(px * 100).toFixed(1)}%`);
    card.style.setProperty("--glow-y", `${(py * 100).toFixed(1)}%`);
  };
  const onLeave = (e: PointerEvent) => {
    const card = e.currentTarget as HTMLElement;
    card.style.transform = "";
  };
  cards.forEach((card) => {
    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
  });
  cleanups.push(() => {
    cards.forEach((card) => {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
      card.style.transform = "";
    });
  });
}

function bindMagneticButtons(cleanups: Array<() => void>) {
  const btns = Array.from(document.querySelectorAll<HTMLElement>(".magnetic-btn"));
  const onMove = (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    el.style.transform = `translate3d(${(x * 0.28).toFixed(1)}px, ${(y * 0.32).toFixed(1)}px, 0)`;
  };
  const onLeave = (e: PointerEvent) => {
    (e.currentTarget as HTMLElement).style.transform = "";
  };
  btns.forEach((btn) => {
    btn.addEventListener("pointermove", onMove);
    btn.addEventListener("pointerleave", onLeave);
  });
  cleanups.push(() => {
    btns.forEach((btn) => {
      btn.removeEventListener("pointermove", onMove);
      btn.removeEventListener("pointerleave", onLeave);
      btn.style.transform = "";
    });
  });
}
