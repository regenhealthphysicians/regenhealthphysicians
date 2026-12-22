import type { Metadata } from "next";
import PrivateConsultForm, { PC_ATTRIBUTION_KEY } from "@/components/lp/PrivateConsultForm";
import AttributionCapture from "@/components/lp/AttributionCapture";
import { ADS_A, ADS_BOOKLEFT, ADS_FOOTER } from "@/lib/lp/adsHtml";
import "./pconsult.css";

// Paid landing page: noindex, and kept out of the sitemap (ALWAYS_NOINDEX in lib/site.ts).
export const metadata: Metadata = {
  title: { absolute: "Private physician consultation on Madison Avenue | Regen Health Physicians" },
  description:
    "An unhurried, physician-led evaluation of knee, hip, shoulder or back pain at 575 Madison Avenue or by phone, with a written plan before you decide anything.",
  alternates: { canonical: "/private-consult" },
  robots: { index: false, follow: false },
};

export default function PrivateConsultPage() {
  return (
    <div className="pc-lp" data-lp="private-consult">
      <AttributionCapture storageKey={PC_ATTRIBUTION_KEY} landing="/private-consult" />
      <div dangerouslySetInnerHTML={{ __html: ADS_A }} style={{ display: "contents" }} />
      <section className="band book" id="book" aria-labelledby="h-book">
        <div className="wrap book-g">
          <div dangerouslySetInnerHTML={{ __html: ADS_BOOKLEFT.replace(/^<div>/, "").replace(/<\/div>\s*$/, "") }} />
          <div>
            <PrivateConsultForm />
          </div>
        </div>
      </section>
      <div dangerouslySetInnerHTML={{ __html: ADS_FOOTER }} style={{ display: "contents" }} />
    </div>
  );
}
