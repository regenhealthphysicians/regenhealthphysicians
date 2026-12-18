import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/terms-and-conditions");

export default function Page() {
  const html = loadArtifactHtml("legal-terms-and-conditions");
  return <ServiceSeo path="/terms-and-conditions" html={html} />;
}
