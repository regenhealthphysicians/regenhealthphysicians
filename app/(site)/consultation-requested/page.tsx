import type { Metadata } from "next";
import ArtifactPage from "@/components/ArtifactPage";
import LeadThankYouTracking from "@/components/LeadThankYouTracking";
import { loadArtifactHtml } from "@/lib/pages";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/consultation-requested");

export default function Page() {
  const html = loadArtifactHtml("consultation-requested");
  return (
    <div className="consultation-requested-page">
      <ArtifactPage html={html} />
      <LeadThankYouTracking />
    </div>
  );
}
