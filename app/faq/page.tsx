import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/faq");

export default function Page() {
  const html = loadArtifactHtml("trust-faq");
  return <ServiceSeo path="/faq" html={html} />;
}
