import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/treatments/prp");

export default function Page() {
  const html = loadArtifactHtml("treatment-prp");
  return <ServiceSeo path="/treatments/prp" html={html} />;
}
