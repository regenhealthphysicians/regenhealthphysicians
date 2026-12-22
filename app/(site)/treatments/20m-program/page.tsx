import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/treatments/20m-program");

export default function Page() {
  const html = loadArtifactHtml("treatment-20m-program");
  return <ServiceSeo path="/treatments/20m-program" html={html} />;
}
