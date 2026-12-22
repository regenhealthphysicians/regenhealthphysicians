import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/reviews");

export default function Page() {
  const html = loadArtifactHtml("trust-patient-reviews");
  return <ServiceSeo path="/reviews" html={html} />;
}
