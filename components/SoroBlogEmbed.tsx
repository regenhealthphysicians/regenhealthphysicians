import Script from "next/script";

// Soro blog embed (Will, Dec 9 2026). Soro auto-publishes articles into #soro-blog.
// Loaded with next/script afterInteractive, per Will's request. Articles open as /articles?post=<slug>.
export const SORO_EMBED_SRC = "https://app.trysoro.com/api/embed/2b1aa6a4-f411-48a5-9f14-824f00aae846";
export const SORO_API_BASE = SORO_EMBED_SRC;

export default function SoroBlogEmbed() {
  return (
    <>
      <div id="soro-blog" />
      <Script src={SORO_EMBED_SRC} strategy="afterInteractive" />
    </>
  );
}
