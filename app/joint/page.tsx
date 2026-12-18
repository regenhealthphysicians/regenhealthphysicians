import type { Metadata } from "next";
import MuseForm from "@/components/lp/MuseForm";
import FunnelGtm from "@/components/lp/FunnelGtm";
import AttributionCapture from "@/components/lp/AttributionCapture";
import { MUSE_HEROLEFT, MUSE_REST, MUSE_TOPBAR } from "@/lib/lp/museHtml";
import { credentialsHtml, storyHtml } from "@/lib/lp/claims";
import { ATTRIBUTION_STORAGE_KEY } from "@/lib/lp/attribution";
import "./muse.css";

// Same robots and canonical as the funnel's /joint layout (noindex, nofollow; canonical /joint).
export const metadata: Metadata = {
  title: { absolute: "20M MUSE stem cell program for joint arthritis — RegenHealth Physicians" },
  description:
    "There's another option for knee, hip and shoulder arthritis pain. The 20M MUSE stem cell program is a physician-led, outpatient treatment planned around your joint. Stem cell therapy is not FDA-approved for osteoarthritis.",
  alternates: { canonical: "/joint" },
  robots: { index: false, follow: false },
};

export default function JointPage() {
  const rest = MUSE_REST.replace("<!--CREDS-->", credentialsHtml()).replace("<!--STORY-->", storyHtml());
  return (
    <div className="muse-lp" data-lp="muse">
      <FunnelGtm />
      <AttributionCapture storageKey={ATTRIBUTION_STORAGE_KEY} landing="/joint" />
      <div dangerouslySetInnerHTML={{ __html: MUSE_TOPBAR }} />
      <section className="hero" style={{ background: "#0B0B0B", color: "#F6F3EE", padding: "48px 0 72px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-start" }}>
          <div style={{ flex: "6 1 420px", minWidth: 0 }} dangerouslySetInnerHTML={{ __html: MUSE_HEROLEFT.replace(/^<div[^>]*>/, "").replace(/<\/div>\s*$/, "") }} />
          <MuseForm />
        </div>
      </section>
      <div dangerouslySetInnerHTML={{ __html: rest }} />
    </div>
  );
}
