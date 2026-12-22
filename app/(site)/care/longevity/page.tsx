import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/care/longevity");

export default function Page() {
  const html = loadArtifactHtml("care-longevity");
  return <ServiceSeo path="/care/longevity" html={html} />;
}
