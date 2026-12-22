import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/treatments/peptide-therapy");

export default function Page() {
  const html = loadArtifactHtml("treatment-peptide-therapy");
  return <ServiceSeo path="/treatments/peptide-therapy" html={html} />;
}
