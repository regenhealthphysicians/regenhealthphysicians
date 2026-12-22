import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/treatments/exosomes");

export default function Page() {
  const html = loadArtifactHtml("treatment-exosomes");
  return <ServiceSeo path="/treatments/exosomes" html={html} />;
}
