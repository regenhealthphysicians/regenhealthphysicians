import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/policies");

export default function Page() {
  const html = loadArtifactHtml("trust-policies");
  return <ServiceSeo path="/policies" html={html} />;
}
