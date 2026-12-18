import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/care/joints-and-pain");

export default function Page() {
  const html = loadArtifactHtml("care-joints-and-pain");
  return <ServiceSeo path="/care/joints-and-pain" html={html} />;
}
