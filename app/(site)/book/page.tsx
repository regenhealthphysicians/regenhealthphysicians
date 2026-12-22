import type { Metadata } from "next";
import BookConsultation from "@/components/BookConsultation";
import ClientEnhancements from "@/components/ClientEnhancements";
import { extractArtifactHeader, loadArtifactHtml } from "@/lib/pages";
import { PATIENT_APPLICATION_PATH, isPatientApplicationEnabled } from "@/lib/patient-application/flag";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/book");

export default function Page() {
  const header = extractArtifactHeader(loadArtifactHtml("book-consultation"));
  return (
    <>
      {header ? <div className="artifact-root book-header-root" dangerouslySetInnerHTML={{ __html: header }} /> : null}
      <BookConsultation applyHref={isPatientApplicationEnabled() ? PATIENT_APPLICATION_PATH : undefined} />
      <ClientEnhancements />
    </>
  );
}
