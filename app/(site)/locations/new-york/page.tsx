import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import ContactForm from "@/components/ContactForm";
import { injectApplyHereBody } from "@/lib/applyHere";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/locations/new-york");

export default function Page() {
  const html = injectApplyHereBody(loadArtifactHtml("trust-visit-and-contact"));
  return (
    <>
      <ServiceSeo path="/locations/new-york" html={html} />
      <ContactForm />
    </>
  );
}
