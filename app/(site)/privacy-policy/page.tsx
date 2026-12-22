import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/privacy-policy");

export default function Page() {
  const html = loadArtifactHtml("legal-privacy-policy");
  return <ServiceSeo path="/privacy-policy" html={html} />;
}
