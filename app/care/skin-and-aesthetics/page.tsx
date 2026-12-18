import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/care/skin-and-aesthetics");

export default function Page() {
  const html = loadArtifactHtml("care-skin-and-aesthetics");
  return <ServiceSeo path="/care/skin-and-aesthetics" html={html} />;
}
