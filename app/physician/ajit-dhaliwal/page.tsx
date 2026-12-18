import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/physician/ajit-dhaliwal");

export default function Page() {
  const html = loadArtifactHtml("trust-physician-ajit-dhaliwal");
  return <ServiceSeo path="/physician/ajit-dhaliwal" html={html} />;
}
