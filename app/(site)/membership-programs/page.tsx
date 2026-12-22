import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/membership-programs");

export default function Page() {
  const html = loadArtifactHtml("memberships");
  return <ServiceSeo path="/membership-programs" html={html} />;
}
