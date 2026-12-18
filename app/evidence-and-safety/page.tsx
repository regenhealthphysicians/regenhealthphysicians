import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/evidence-and-safety");

export default function Page() {
  const html = loadArtifactHtml("trust-evidence-and-safety");
  return <ServiceSeo path="/evidence-and-safety" html={html} />;
}
