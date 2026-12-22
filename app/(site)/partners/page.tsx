import type { Metadata } from "next";
import ClientEnhancements from "@/components/ClientEnhancements";
import PartnersForm from "@/components/PartnersForm";
import { extractArtifactFooter, extractArtifactHeader, loadArtifactHtml } from "@/lib/pages";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "For Partners | Regen Health Physicians",
  description:
    "For wellness and sports clinics that want to offer regenerative medicine with a physician-led plan. Contact Regen Health Physicians in New York City.",
  path: "/partners",
});

export default function PartnersPage() {
  const home = loadArtifactHtml("home");
  const header = extractArtifactHeader(home);
  const footer = extractArtifactFooter(home);
  return (
    <div className="partners-page">
      {header ? (
        <div className="artifact-root book-header-root" dangerouslySetInnerHTML={{ __html: header }} />
      ) : null}
      <main className="partners-main">
        <div className="partners-main-inner">
          <p className="partners-kicker">For partners</p>
          <h1>
            For wellness and sports clinics.
          </h1>
          <p className="partners-lead">
            Regen Health Physicians works with clinics that want to bring regenerative medicine
            therapies to their clients, with a physician involved from the first conversation
            through follow-up. Tell us about your practice and we will be in touch.
          </p>
          <PartnersForm />
        </div>
      </main>
      {footer ? (
        <div className="artifact-root" dangerouslySetInnerHTML={{ __html: footer }} />
      ) : null}
      <ClientEnhancements />
    </div>
  );
}
