"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

// The qualifier panel (and its CSS) loads on demand, so it adds nothing to first paint.
const loadQualifier = () => import("@/components/ChatQualifier");
const ChatQualifier = dynamic(loadQualifier, { ssr: false });

type LeadConnectorWindow = Window & {
  leadConnector?: { chatWidget?: { openWidget?: () => void } };
};

const HIDDEN_PATHS = new Set(["/book", "/consultation-requested", "/joint", "/private-consult"]);
// NY 2 (Regen Health Physicians) chat widget.
const DEFAULT_WIDGET_ID = "6b05b41be6cd500e96b9eec9";
const AWAY_CLASS = "rhpny-chat-away-from-hero";

export default function ChatWidget() {
  // On unless explicitly switched off. Production builds do not get the
  // Preview-only env vars, so the NY 2 widget id is the built-in default.
  const enabled = process.env.NEXT_PUBLIC_ENABLE_GHL_CHAT !== "false";
  const widgetId = process.env.NEXT_PUBLIC_GHL_CHAT_WIDGET_ID || DEFAULT_WIDGET_ID;
  const pathname = usePathname() || "";
  const [opened, setOpened] = useState(false);
  const [panel, setPanel] = useState(false);
  const isHome = pathname === "/" || pathname === "";
  const [revealed, setRevealed] = useState(!isHome);
  const hidden = HIDDEN_PATHS.has(pathname) || (isHome && !revealed);

  useEffect(() => {
    const sync = () => {
      if (!isHome) {
        document.body.classList.add(AWAY_CLASS);
        setRevealed(true);
        return;
      }
      // New homepage hero (.hp-hero); older pages used .hero-premium-place.
      const heroEl = document.querySelector(".hp-hero");
      const place = heroEl || document.querySelector(".hero-premium-place");
      if (!place) {
        document.body.classList.add(AWAY_CLASS);
        setRevealed(true);
        return;
      }
      const r = place.getBoundingClientRect();
      const chatTop = window.innerHeight - 96 - 60;
      // New hero: show the bubble only once the whole hero has scrolled out of view.
      const show = heroEl
        ? r.bottom <= 0 || r.top > window.innerHeight
        : r.bottom < chatTop - 12 || r.top > window.innerHeight;
      document.body.classList.toggle(AWAY_CLASS, show);
      setRevealed(show);
    };

    sync();
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        sync();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", sync);
    // Lenis often skips window scroll events; poll the address position instead.
    const id = window.setInterval(sync, 200);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", sync);
      document.body.classList.remove(AWAY_CLASS);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isHome]);

  useEffect(() => {
    if (!opened || !widgetId) return;
    if (document.querySelector("script[data-rhpny-chat]")) return;
    const script = document.createElement("script");
    script.src = "https://widgets.leadconnectorhq.com/loader.js";
    script.async = true;
    script.dataset.resourcesUrl = "https://widgets.leadconnectorhq.com/chat-widget/loader.js";
    script.dataset.widgetId = widgetId;
    script.dataset.rhpnyChat = "true";
    document.body.appendChild(script);
    document.body.classList.add("rhpny-chat-open");
  }, [opened, widgetId]);

  // After "Chat with us now" the HighLevel widget is loaded; open it as soon as its API is ready.
  useEffect(() => {
    if (!opened) return;
    let tries = 0;
    const id = window.setInterval(() => {
      tries += 1;
      const api = (window as LeadConnectorWindow).leadConnector?.chatWidget;
      if (api && typeof api.openWidget === "function") {
        window.clearInterval(id);
        try {
          api.openWidget();
        } catch {
          /* the HighLevel bubble is still there to tap */
        }
      } else if (tries > 40) {
        window.clearInterval(id);
      }
    }, 300);
    return () => window.clearInterval(id);
  }, [opened]);

  // Warm the panel chunk shortly after load so the first tap is instant.
  useEffect(() => {
    const id = window.setTimeout(() => void loadQualifier(), 4000);
    return () => window.clearTimeout(id);
  }, []);

  const closePanel = useCallback(() => setPanel(false), []);
  const chatNow = useCallback(() => {
    setPanel(false);
    setOpened(true);
  }, []);

  if (!enabled || !widgetId || HIDDEN_PATHS.has(pathname)) return null;

  return (
    <>
      {panel ? <ChatQualifier onClose={closePanel} onChatNow={chatNow} /> : null}
      {!panel && !opened && !hidden ? (
        <button
          type="button"
          className="rhpny-chat-launcher"
          aria-label="Open chat"
          aria-haspopup="dialog"
          onPointerEnter={() => void loadQualifier()}
          onClick={() => setPanel(true)}
        >
          Chat
        </button>
      ) : null}
    </>
  );
}
