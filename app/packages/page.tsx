import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/packages");

export default function Page() {
  const html = loadArtifactHtml("packages");
  return <ServiceSeo path="/packages" html={html} />;
}
