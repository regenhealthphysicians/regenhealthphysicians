"use client";

import { useEffect } from "react";

/** Keyboard and pointer behavior for the grouped header dropdowns, plus the mobile toggle on pages that don't mount ClientEnhancements. */
export default function HeaderNav() {
  useEffect(() => {
    const items = () => Array.from(document.querySelectorAll<HTMLElement>("[data-hn-item]"));
    const trigger = (it: HTMLElement) => it.querySelector<HTMLButtonElement>(".hn-trigger")!;
    const links = (it: HTMLElement) => Array.from(it.querySelectorAll<HTMLAnchorElement>(".hn-panel a"));

    const setOpen = (it: HTMLElement, open: boolean) => {
      it.setAttribute("data-open", open ? "true" : "false");
      if (!open) it.removeAttribute("data-pinned");
      trigger(it).setAttribute("aria-expanded", open ? "true" : "false");
    };
    const closeAll = (except?: HTMLElement) => items().forEach((it) => it !== except && setOpen(it, false));

    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      const trig = t?.closest<HTMLElement>(".hn-trigger");
      if (trig) {
        const it = trig.closest<HTMLElement>("[data-hn-item]")!;
        // A panel opened by hover is not "pinned" yet: the first click pins it open; a click on a pinned panel closes it.
        const pinned = it.getAttribute("data-pinned") === "true";
        const open = !(it.getAttribute("data-open") === "true" && pinned);
        closeAll(it);
        setOpen(it, open);
        if (open) it.setAttribute("data-pinned", "true");
        return;
      }
      if (!t?.closest("[data-hn-item]")) closeAll();
      else if (t.closest(".hn-panel a")) closeAll();
      // Mobile toggle for pages without ClientEnhancements.
      if (!document.documentElement.hasAttribute("data-nav-enh") && t?.closest("[data-mobile-toggle]")) {
        e.preventDefault();
        document.body.classList.toggle("nav-open");
      }
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const it = t?.closest<HTMLElement>("[data-hn-item]") || null;
      if (e.key === "Escape") {
        if (it) {
          const wasOpen = it.getAttribute("data-open") === "true";
          closeAll();
          if (wasOpen) trigger(it).focus();
        }
        if (!document.documentElement.hasAttribute("data-nav-enh")) document.body.classList.remove("nav-open");
        return;
      }
      if (!it) return;
      const isTrigger = !!t?.classList.contains("hn-trigger");
      const list = links(it);
      if (isTrigger && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        closeAll(it);
        setOpen(it, true);
        (e.key === "ArrowDown" ? list[0] : list[list.length - 1])?.focus();
      } else if (!isTrigger && t instanceof HTMLAnchorElement) {
        const i = list.indexOf(t);
        if (e.key === "ArrowDown") { e.preventDefault(); list[(i + 1) % list.length]?.focus(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); list[(i - 1 + list.length) % list.length]?.focus(); }
        else if (e.key === "Home") { e.preventDefault(); list[0]?.focus(); }
        else if (e.key === "End") { e.preventDefault(); list[list.length - 1]?.focus(); }
      }
      if (isTrigger && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const all = items();
        const n = all[(all.indexOf(it) + (e.key === "ArrowRight" ? 1 : all.length - 1)) % all.length];
        const wasOpen = it.getAttribute("data-open") === "true";
        e.preventDefault();
        closeAll();
        trigger(n).focus();
        if (wasOpen) setOpen(n, true);
      }
    };

    const onFocusOut = (e: FocusEvent) => {
      const it = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-hn-item]");
      const next = e.relatedTarget as Node | null;
      if (it && next && !it.contains(next)) setOpen(it, false);
    };

    const hover = (it: HTMLElement) => {
      let timer: number | undefined;
      const enter = () => {
        if (!window.matchMedia("(hover: hover)").matches) return;
        window.clearTimeout(timer);
        closeAll(it);
        if (it.getAttribute("data-open") !== "true") setOpen(it, true);
      };
      const leave = () => {
        if (it.getAttribute("data-pinned") === "true") return;
        if (!window.matchMedia("(hover: hover)").matches) return;
        timer = window.setTimeout(() => setOpen(it, false), 160);
      };
      it.addEventListener("mouseenter", enter);
      it.addEventListener("mouseleave", leave);
      return () => {
        it.removeEventListener("mouseenter", enter);
        it.removeEventListener("mouseleave", leave);
      };
    };
    const offs = items().map(hover);

    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      offs.forEach((f) => f());
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);
  return null;
}
