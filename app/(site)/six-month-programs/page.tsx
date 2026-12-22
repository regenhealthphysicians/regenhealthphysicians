import type { Metadata } from "next";
import ServiceSeo from "@/components/ServiceSeo";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/six-month-programs");

export default function Page() {
  const html = loadArtifactHtml("six-month-programs");
  return <ServiceSeo path="/six-month-programs" html={html} />;
}
