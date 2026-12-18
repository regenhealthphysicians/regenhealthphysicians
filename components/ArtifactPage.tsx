import ClientEnhancements from "./ClientEnhancements";

export default function ArtifactPage({ html }: { html: string }) {
  return (
    <>
      <div className="artifact-root" dangerouslySetInnerHTML={{ __html: html }} />
      <ClientEnhancements />
    </>
  );
}
