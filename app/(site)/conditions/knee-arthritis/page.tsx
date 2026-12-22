import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/conditions/knee-arthritis");

export default function Page() {
  const html = loadArtifactHtml("condition-knee-arthritis");
  return <ServiceSeo path="/conditions/knee-arthritis" html={html} />;
}
