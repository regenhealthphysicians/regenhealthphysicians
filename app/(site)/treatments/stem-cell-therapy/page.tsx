import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/treatments/stem-cell-therapy");

export default function Page() {
  const html = loadArtifactHtml("treatment-stem-cell-therapy");
  return <ServiceSeo path="/treatments/stem-cell-therapy" html={html} />;
}
