"use client";

import { useEffect } from "react";


const SITE_NAV: Array<{ href: string; label: string; className?: string }> = [
  { href: "/#areas", label: "Care areas" },
  { href: "/treatments/stem-cell-therapy", label: "Treatments" },
  { href: "/packages", label: "Packages" },
  { href: "/membership-programs", label: "Memberships" },
  { href: "/about", label: "Physicians" },
  { href: "/learn", label: "Learn" },
  { href: "/partners", label: "Partners" },
  { href: "tel:+19179059661", label: "(917) 905-9661" },
  { href: "/book", label: "Book a consultation", className: "btn-pill" },
];

function ensureNavLinks(container: HTMLElement, alreadyPresentIn?: HTMLElement, excludeClosest?: string) {
  const have = new Set(
    [...(alreadyPresentIn || container).querySelectorAll("a")]
      .filter((a) => !excludeClosest || !a.closest(excludeClosest))
      .map((a) => a.getAttribute("href") || ""),
  );
  SITE_NAV.forEach(({ href, label, className }, index) => {
    if (have.has(href)) return;
    const a = document.createElement("a");
    a.href = href;
    a.textContent = label;
    if (className) a.className = className;
    const later = SITE_NAV.slice(index + 1)
      .map((item) => container.querySelector(`a[href="${item.href}"]`))
      .find((el): el is Element => Boolean(el));
    if (later) container.insertBefore(a, later);
    else container.appendChild(a);
    have.add(href);
  });
}

function uniqueNavLinks(prefix: string): Array<[string, string]> {
  const seen = new Set<string>();
  const out: Array<[string, string]> = [];
  document.querySelectorAll<HTMLAnchorElement>(`a[href^="${prefix}"]`).forEach((a) => {
    const href = a.getAttribute("href") || "";
    if (!href || href.includes("#") || seen.has(href)) return;
    const label = (a.textContent || "").replace(/\s+/g, " ").trim();
    if (!label || label.length > 48) return;
    seen.add(href);
    out.push([href, label]);
  });
  return out.slice(0, 8);
}


function isVisible(el: Element): boolean {
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return false;
  const vh = window.innerHeight;
  return r.bottom > 0 && r.top < vh;
}

function setupStickyCta(): () => void {
  const sync = () => {
    const bar = document.querySelector(".mobile-sticky-cta") as HTMLElement | null;
    const barH = bar ? bar.getBoundingClientRect().height : 56;
    const vh = window.innerHeight;
    let hide = false;

    const hero = document.querySelector(".hero-premium, [data-hero-premium]");
    if (hero) {
      if (hero.getBoundingClientRect().bottom > vh * 0.28) hide = true;
    } else if (window.scrollY < 120) {
      hide = true;
    }

    const focused = document.activeElement as HTMLElement | null;
    if (focused && /^(INPUT|TEXTAREA|SELECT)$/.test(focused.tagName)) hide = true;

    document
      .querySelectorAll(
        "footer, .site-footer, .site-newsletter, .tf-flow, .book-page, form",
      )
      .forEach((el) => {
        if (!isVisible(el)) return;
        const r = el.getBoundingClientRect();
        // Hide once the block reaches the pill's space, or a form is on screen.
        if (el.matches("form, .tf-flow, .book-page, .site-newsletter") || r.top < vh - barH - 16) {
          hide = true;
        }
      });

    document.querySelectorAll("input, textarea, select").forEach((el) => {
      if (isVisible(el)) hide = true;
    });

    document.body.classList.toggle("sticky-cta-away", hide);
    if (bar) bar.setAttribute("aria-hidden", hide ? "true" : "false");
  };
  sync();
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync);
  document.addEventListener("focusin", sync);
  document.addEventListener("focusout", sync);
  const mo = new MutationObserver(sync);
  mo.observe(document.body, { childList: true, subtree: true });
  return () => {
    mo.disconnect();
    window.removeEventListener("scroll", sync);
    window.removeEventListener("resize", sync);
    document.removeEventListener("focusin", sync);
    document.removeEventListener("focusout", sync);
    document.body.classList.remove("sticky-cta-away");
  };
}


function ensureFooterPartnerLink() {
  document.querySelectorAll("footer").forEach((footer) => {
    if (footer.querySelector('a[href="/partners"]')) return;
    const practice = [...footer.querySelectorAll("h2, p")].find(
      (h) => (h.textContent || "").replace(/\s+/g, " ").trim() === "Practice",
    );
    const list = practice?.parentElement?.querySelector("ul");
    if (!list) return;
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "/partners";
    a.textContent = "For partners";
    li.appendChild(a);
    list.appendChild(li);
  });
}

function setupSiteNav(): () => void {
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  const cleanups: Array<() => void> = [];
  if (!header) return () => {};

  let btn = header.querySelector<HTMLElement>("[data-mobile-toggle]");
  if (!btn) {
    btn = document.createElement("button");
    btn.setAttribute("type", "button");
    btn.className = "mobile-menu-btn";
    btn.setAttribute("data-mobile-toggle", "true");
    btn.setAttribute("aria-label", "Open menu");
    btn.textContent = "Menu";
    const row = header.querySelector("div") || header;
    row.appendChild(btn);
  }

  let drawer =
    header.querySelector<HTMLElement>(".mobile-drawer") ||
    document.querySelector<HTMLElement>(".mobile-drawer");
  if (!drawer) {
    drawer = document.createElement("nav");
    drawer.className = "mobile-drawer";
    drawer.setAttribute("aria-label", "Menu");
    const add = (href: string, label: string, className?: string) => {
      const a = document.createElement("a");
      a.href = href;
      a.textContent = label;
      if (className) a.className = className;
      drawer!.appendChild(a);
    };
    const nav = header.querySelector("nav");
    if (nav) {
      nav.querySelectorAll("a").forEach((a) => {
        const href = a.getAttribute("href") || "";
        const label = (a.textContent || "").replace(/\s+/g, " ").trim();
        if (href && label) add(href, label);
      });
    }
    const tel = header.querySelector<HTMLAnchorElement>('a[href^="tel:"]');
    if (tel) {
      add(tel.getAttribute("href") || "tel:+19179059661", (tel.textContent || "").replace(/\s+/g, " ").trim() || "(917) 905-9661");
    }
    add("/book", "Book a consultation", "btn-pill");
    const apply = header.querySelector<HTMLAnchorElement>("a[data-apply-here]");
    if (apply) add(apply.getAttribute("href") || "", "Apply Here", "apply-here apply-here-drawer");
    header.appendChild(drawer);
  }
  drawer.id = drawer.id || "mobile-drawer";
  const grouped = header.hasAttribute("data-grouped-nav");
  document.documentElement.setAttribute("data-nav-enh", "1");
  if (!grouped) ensureNavLinks(drawer);
  const desktopNav = header.querySelector<HTMLElement>("nav:not(.mobile-drawer)");
  if (desktopNav && !grouped) ensureNavLinks(desktopNav, header, ".mobile-drawer");
  btn.setAttribute("aria-controls", drawer.id);

  if (!header.querySelector("nav:not(.mobile-drawer)")) {
    const fallback = document.createElement("nav");
    fallback.className = "site-nav-fallback";
    fallback.setAttribute("aria-label", "Primary");
    ensureNavLinks(fallback);
    const row = header.querySelector("div") || header;
    if (btn.parentElement === row) row.insertBefore(fallback, btn);
    else row.appendChild(fallback);
  }

  const sync = () => {
    const open = document.body.classList.contains("nav-open");
    btn!.setAttribute("aria-expanded", open ? "true" : "false");
    btn!.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  sync();
  const obs = new MutationObserver(sync);
  obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  cleanups.push(() => obs.disconnect());

  const onDocPointer = (e: Event) => {
    if (!document.body.classList.contains("nav-open")) return;
    const t = e.target as HTMLElement | null;
    if (t?.closest("[data-mobile-toggle], .mobile-drawer, [data-site-header]")) return;
    document.body.classList.remove("nav-open");
  };
  document.addEventListener("pointerdown", onDocPointer);
  cleanups.push(() => document.removeEventListener("pointerdown", onDocPointer));

  const nav = header.querySelector<HTMLElement>("nav");
  if (nav && !nav.dataset.dropReady) {
    nav.dataset.dropReady = "1";
    nav.dataset.motionDrop = "1";
    const groups: Array<[string, string]> = [
      ["/#areas", "/care/"],
      ["/treatments/stem-cell-therapy", "/treatments/"],
    ];
    groups.forEach(([href, prefix]) => {
      const link = nav.querySelector<HTMLAnchorElement>(`a[href="${href}"]`);
      if (!link || link.parentElement?.classList.contains("nav-drop")) return;
      const items = uniqueNavLinks(prefix);
      if (items.length < 2) return;
      const wrap = document.createElement("div");
      wrap.className = "nav-drop";
      link.parentNode?.insertBefore(wrap, link);
      wrap.appendChild(link);
      link.setAttribute("aria-haspopup", "true");
      link.setAttribute("aria-expanded", "false");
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
      const setOpen = (open: boolean) => {
        wrap.classList.toggle("is-open", open);
        link.setAttribute("aria-expanded", open ? "true" : "false");
      };
      wrap.addEventListener("pointerenter", () => {
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setOpen(true);
      });
      wrap.addEventListener("pointerleave", () => setOpen(false));
      link.addEventListener("click", (ev) => {
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
        ev.preventDefault();
        const willOpen = !wrap.classList.contains("is-open");
        nav.querySelectorAll(".nav-drop").forEach((el) => el.classList.remove("is-open"));
        setOpen(willOpen);
      });
    });
    const onAway = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest(".nav-drop")) return;
      nav.querySelectorAll(".nav-drop").forEach((el) => {
        el.classList.remove("is-open");
        el.querySelector("a")?.setAttribute("aria-expanded", "false");
      });
    };
    document.addEventListener("pointerdown", onAway);
    cleanups.push(() => document.removeEventListener("pointerdown", onAway));
  }

  return () => cleanups.forEach((fn) => fn());
}


export default function ClientEnhancements() {
  useEffect(() => {
    let cancelled = false;
    let stopNav: (() => void) | undefined;
    let stopSticky: (() => void) | undefined;
    let stopMotion: (() => void) | undefined;
    let onToggle: ((e: Event) => void) | undefined;
    let onKey: ((e: KeyboardEvent) => void) | undefined;
    let reduceMq: MediaQueryList | undefined;
    let syncReduce: (() => void) | undefined;

    const boot = () => {
    if (cancelled) return;
    stopNav = setupSiteNav();
    ensureFooterPartnerLink();
    stopSticky = setupStickyCta();

    function closeMenu() {
      document.body.classList.remove("nav-open");
    }

    onToggle = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("[data-mobile-toggle]")) {
        e.preventDefault();
        document.body.classList.toggle("nav-open");
        return;
      }
      const faqBtn = t?.closest?.("[data-faq-toggle], [data-faq-item] > button, [data-faq-item] > h3") as HTMLElement | null;
      if (faqBtn) {
        const item = faqBtn.closest("[data-faq-item]") as HTMLElement | null;
        if (item) {
          e.preventDefault();
          const open = item.getAttribute("data-open") === "true";
          item.setAttribute("data-open", open ? "false" : "true");
          const panel =
            (item.querySelector("[data-faq-panel]") as HTMLElement | null) ||
            (item.nextElementSibling as HTMLElement | null);
          if (panel) {
            panel.hidden = open;
            panel.style.display = open ? "none" : "block";
          }
        }
        return;
      }
    };

    document.querySelectorAll("[data-faq-toggle]").forEach((btn) => {
      const item = (btn as HTMLElement).closest("article, section, div");
      if (!item) return;
      item.setAttribute("data-faq-item", "true");
      item.setAttribute("data-open", "false");
    });

    document.querySelectorAll("h3").forEach((h3) => {
      const text = (h3.textContent || "").trim();
      if (!text.endsWith("?")) return;
      if (h3.closest("footer, nav, header")) return;
      const panel = h3.nextElementSibling;
      if (!(panel instanceof HTMLElement)) return;
      if (!/^P|DIV|UL|OL$/i.test(panel.tagName)) return;
      const wrap = h3.parentElement;
      if (!wrap) return;
      wrap.setAttribute("data-faq-item", "true");
      wrap.setAttribute("data-open", "false");
      h3.setAttribute("data-faq-toggle", "true");
      h3.setAttribute("role", "button");
      h3.setAttribute("tabindex", "0");
      panel.setAttribute("data-faq-panel", "true");
      panel.hidden = true;
      panel.style.display = "none";
    });

    document.addEventListener("click", onToggle);
    onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
      const t = e.target as HTMLElement | null;
      if ((e.key === "Enter" || e.key === " ") && t?.hasAttribute("data-faq-toggle") && t.tagName === "H3") {
        e.preventDefault();
        t.click();
      }
    };
    document.addEventListener("keydown", onKey);
    document.querySelectorAll("[data-site-header] a").forEach((a) => a.addEventListener("click", closeMenu));

    const foot = document.querySelector("footer");
    if (foot && !foot.querySelector("[data-guides-nav]") && !(foot.textContent || "").includes("NYC care guides")) {
      const box = document.createElement("div");
      box.setAttribute("data-guides-nav", "true");
      box.className = "guides-nav";
      box.innerHTML =
        "<p>NYC care guides</p><ul>" +
        [
          ["/prp-knee-pain-nyc", "PRP for knee pain"],
          ["/prp-hair-loss-nyc", "PRP for hair loss"],
          ["/peptide-therapy-nyc", "Peptide therapy"],
          ["/exosome-therapy-nyc", "Exosome therapy"],
          ["/sports-injury-recovery-nyc", "Sports injury recovery"],
          ["/blog", "The journal"],
        ]
          .map(([href, label]) => `<li><a href="${href}">${label}</a></li>`)
          .join("") +
        "</ul>";
      const cols = foot.querySelector("div[style*='grid'], .footer-cols");
      (cols || foot.querySelector(".wrap") || foot).appendChild(box);
    }

    reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    syncReduce = () => {
      document.body.classList.toggle("reduced-motion", !!reduceMq?.matches);
    };
    syncReduce();
    reduceMq!.addEventListener("change", syncReduce!);

    const startMotion = () => {
      if (cancelled) return;
      const allowGsap = !window.matchMedia("(max-width: 860px), (pointer: coarse)").matches;
      import("@/lib/premiumMotion").then(({ initPremiumMotion }) => {
        if (cancelled) return;
        return initPremiumMotion({ reduce: reduceMq!.matches, allowGsap }).then((stop) => {
          if (cancelled) {
            stop();
            return;
          }
          stopMotion = stop;
        });
      });
    };
    const scheduleMotion = () => {
      const start = () => {
        if (cancelled) return;
        startMotion();
      };
      const idle = (cb: () => void) => {
        const ric = (window as Window & { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
        if (typeof ric === "function") ric(cb, { timeout: 4000 });
        else window.setTimeout(cb, 2500);
      };
      idle(start);
    };
    if (document.readyState === "complete") scheduleMotion();
    else window.addEventListener("load", scheduleMotion, { once: true });
    };

    const idle = (cb: () => void) => {
      const ric = (window as Window & { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
      if (typeof ric === "function") ric(cb, { timeout: 2500 });
      else window.setTimeout(cb, 1);
    };
    if (document.readyState === "complete") idle(boot);
    else window.addEventListener("load", () => idle(boot), { once: true });

    return () => {
      cancelled = true;
      stopMotion?.();
      stopNav?.();
      stopSticky?.();
      if (onToggle) document.removeEventListener("click", onToggle);
      if (onKey) document.removeEventListener("keydown", onKey);
      if (reduceMq && syncReduce) reduceMq.removeEventListener("change", syncReduce);
    };
  }, []);

  return (
    <>
      <div className="read-progress" aria-hidden="true" />
      <nav className="mobile-sticky-cta" aria-label="Call or book a consultation">
        <a className="sticky-cta-call" href="tel:+19179059661">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.2 4.8h2.2l1 3-1.7 1.2a11.4 11.4 0 0 0 5.1 5.1l1.2-1.7 3 1v2.2c0 .8-.6 1.6-1.5 1.7-7.2.9-13.3-5.2-12.4-12.4.1-.9.9-1.5 1.7-1.5z"
            />
          </svg>
          Call
        </a>
        <a className="sticky-cta-book" href="/book">
          Book a consultation
        </a>
      </nav>
    </>
  );
}
