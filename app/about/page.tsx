import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/about");

export default function Page() {
  const html = loadArtifactHtml("trust-physicians-and-team");
  return <ServiceSeo path="/about" html={html} />;
}
