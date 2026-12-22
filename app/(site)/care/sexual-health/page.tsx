import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/care/sexual-health");

export default function Page() {
  const html = loadArtifactHtml("care-sexual-health");
  return <ServiceSeo path="/care/sexual-health" html={html} />;
}
