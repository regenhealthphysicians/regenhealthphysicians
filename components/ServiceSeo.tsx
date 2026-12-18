import ArtifactPage from "./ArtifactPage";
import JsonLd from "./JsonLd";
import { injectSeoBlocks } from "@/lib/injectSeo";
import { ROUTE_BY_PATH } from "@/lib/routes";
import {
  PAGE_FAQS,
  PROCEDURE_PATHS,
  crumbsFor,
  serviceNameFor,
} from "@/lib/internalLinks";
import {
  breadcrumbList,
  faqPage,
  medicalProcedureSchema,
  physicianSchema,
  serviceSchema,
  webPageSchema,
  PHYSICIAN_ID,
  type WebPageKind,
} from "@/lib/schema";

export default function ServiceSeo({
  path,
  html,
}: {
  path: string;
  html: string;
}) {
  const route = ROUTE_BY_PATH[path];
  const title = route?.title.replace(/\s+\|.*$/, "") || path;
  const description = route?.description || "";
  const crumbs = crumbsFor(path, title);
  const kind: WebPageKind =
    path === "/about" ? "AboutPage"
    : path === "/locations/new-york" ? "ContactPage"
    : path === "/physician/ajit-dhaliwal" ? "ProfilePage"
    : /^\/(care|treatments|conditions)\//.test(path) || path === "/chronic-disease" ? "MedicalWebPage"
    : "WebPage";
  const schemas: object[] = [
    webPageSchema({
      name: route?.title || title,
      description,
      url: path,
      kind,
      mainEntityId: path === "/physician/ajit-dhaliwal" ? PHYSICIAN_ID : undefined,
    }),
    breadcrumbList(crumbs),
  ];
  const faqs = PAGE_FAQS[path];
  const faq = faqs ? faqPage(faqs) : null;
  if (faq) schemas.push(faq);
  const serviceName = serviceNameFor(path);
  if (serviceName) {
    schemas.push(serviceSchema({ name: serviceName, description, url: path }));
    if (PROCEDURE_PATHS.has(path)) {
      schemas.push(medicalProcedureSchema({ name: serviceName, description, url: path }));
    }
  }
  if (path === "/physician/ajit-dhaliwal") schemas.push(physicianSchema());

  return (
    <>
      <JsonLd data={schemas} />
      <ArtifactPage html={injectSeoBlocks(html, path, title)} />
    </>
  );
}
