import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/care/hair-restoration");

export default function Page() {
  const html = loadArtifactHtml("care-hair-restoration");
  return <ServiceSeo path="/care/hair-restoration" html={html} />;
}
