import type { Metadata } from "next";
import Link from "next/link";
import { BlogHeader, BlogFooter } from "@/components/BlogChrome";
import ClientEnhancements from "@/components/ClientEnhancements";
import { Crumbs, KeyFacts, RelatedServices } from "@/components/Crumbs";
import { pageMetadata } from "@/lib/metadata";
import JsonLd from "@/components/JsonLd";
import { breadcrumbList, serviceSchema, webPageSchema } from "@/lib/schema";
import { KEY_FACTS, RELATED_BY_PATH } from "@/lib/internalLinks";

export const metadata: Metadata = pageMetadata({
  title: "Chronic Conditions | Regen Health Physicians",
  description:
    "Autoimmune, neurologic and chronic inflammatory concerns are reviewed case by case at Regen Health Physicians in New York City.",
  path: "/chronic-disease",
});

export default function ChronicDisease() {
  return (
    <div className="blog-page">
      <JsonLd
        data={[
          webPageSchema({
            name: "Chronic Conditions | Regen Health Physicians",
            description:
              "Autoimmune, neurologic and chronic inflammatory concerns are reviewed case by case at Regen Health Physicians in New York City.",
            url: "/chronic-disease",
          }),
          breadcrumbList([
            { href: "/", name: "Home" },
            { href: "/chronic-disease", name: "Chronic conditions" },
          ]),
          serviceSchema({
            name: "Chronic condition evaluation",
            description:
              "Autoimmune, neurologic and chronic inflammatory concerns are reviewed case by case at Regen Health Physicians in New York City.",
            url: "/chronic-disease",
          }),
        ]}
      />
      <BlogHeader />
      <main className="chronic-page">
        <Crumbs items={[{ href: "/", name: "Home" }, { href: "/chronic-disease", name: "Chronic conditions" }]} />
        <p className="blog-kicker">Care</p>
        <h1>Chronic conditions, reviewed case by case.</h1>
        <p>
          Autoimmune, neurologic and chronic inflammatory concerns are reviewed case by case. A physician looks at
          your history, your imaging and labs when they exist, and whether a regenerative or supportive plan is
          appropriate for you — or whether another kind of care is the better next step.
        </p>
        <p>
          There is no standard protocol published here, because the right plan depends on the person in front of the
          physician. Start with a consultation. You leave with a written plan before you commit.
        </p>
        <KeyFacts facts={KEY_FACTS["/chronic-disease"].facts} />
        <p>
          <Link href="/book" className="btn-pill" style={{ background: "#050608", color: "#fff" }}>
            Book a consultation
          </Link>
        </p>
        <div className="cards">
          <Link href="/care/joints-and-pain">
            <strong>Joints and pain</strong>
            <p>Knee, hip, shoulder and back pain, arthritis and old sports injuries.</p>
          </Link>
          <Link href="/care/recovery">
            <strong>Recovery</strong>
            <p>Care after surgery, a procedure or a hard training block.</p>
          </Link>
          <Link href="/care/longevity">
            <strong>Longevity</strong>
            <p>Physician-led healthy aging, reviewed against your labs and history.</p>
          </Link>
          <Link href="/evidence-and-safety">
            <strong>Evidence and safety</strong>
            <p>How we think about evidence, safety and informed consent.</p>
          </Link>
        </div>
        <RelatedServices links={RELATED_BY_PATH["/chronic-disease"] || []} />
      </main>
      <BlogFooter />
      <ClientEnhancements />
    </div>
  );
}
