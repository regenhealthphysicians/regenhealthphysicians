import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/press");

export default function Page() {
  const html = loadArtifactHtml("press");
  return <ServiceSeo path="/press" html={html} />;
}
