import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/care/recovery");

export default function Page() {
  const html = loadArtifactHtml("care-recovery");
  return <ServiceSeo path="/care/recovery" html={html} />;
}
