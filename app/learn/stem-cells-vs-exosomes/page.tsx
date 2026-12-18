import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/learn/stem-cells-vs-exosomes");

export default function Page() {
  const html = loadArtifactHtml("trust-article-stem-cells-vs-exosomes");
  return <ServiceSeo path="/learn/stem-cells-vs-exosomes" html={html} />;
}
