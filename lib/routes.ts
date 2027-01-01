export type ArtifactRoute = {
  file: string;
  title: string;
  description: string;
  path: string;
};

export const ARTIFACT_ROUTES: ArtifactRoute[] = [
  { path: "/", file: "home", title: "Regen Health Physicians | Regenerative Medicine in NYC", description: "Physician-led regenerative medicine on Madison Avenue. Consultations in person or by phone, with a written plan before you commit." },
  { path: "/book", file: "book-consultation", title: "Book a Consultation | Regen Health Physicians", description: "Request a consultation with Regen Health Physicians in New York City. In person at 575 Madison Avenue or by phone." },
  { path: "/consultation-requested", file: "consultation-requested", title: "Consultation Requested | Regen Health Physicians", description: "Thank you. Your patient advocate will call within one business day to find a time for your consultation." },
  { path: "/packages", file: "packages", title: "Packages and Financing | Regen Health Physicians", description: "Physician-designed packages and financing options at Regen Health Physicians in New York City." },
  { path: "/membership-programs", file: "memberships", title: "Memberships | Regen Health Physicians", description: "Memberships that keep your physician, labs and care coordinator in one place after the first plan ends." },
  { path: "/six-month-programs", file: "six-month-programs", title: "Six-Month Programs | Regen Health Physicians", description: "Six-month physician-led programs at Regen Health Physicians in New York City." },
  { path: "/care/hair-restoration", file: "care-hair-restoration", title: "Hair Restoration | Regen Health Physicians", description: "Physician-led regenerative hair restoration for men and women in New York City." },
  { path: "/care/joints-and-pain", file: "care-joints-and-pain", title: "Joints and Pain | Regen Health Physicians", description: "Regenerative care for knee, hip, shoulder and back pain, arthritis and old sports injuries in New York City." },
  { path: "/care/longevity", file: "care-longevity", title: "Longevity and Healthy Aging | Regen Health Physicians", description: "Physician-led longevity and healthy aging care on Madison Avenue in New York City, with labs, a written plan and consultations in person or by phone." },
  { path: "/care/recovery", file: "care-recovery", title: "Recovery | Regen Health Physicians", description: "Physician-led recovery care after surgery, a procedure or a hard training block in New York City." },
  { path: "/care/sexual-health", file: "care-sexual-health", title: "Sexual Health | Regen Health Physicians", description: "Private, physician-led sexual health evaluation for men and women in New York City." },
  { path: "/care/skin-and-aesthetics", file: "care-skin-and-aesthetics", title: "Skin and Aesthetics | Regen Health Physicians", description: "Physician-led regenerative skin and aesthetic care on Madison Avenue in New York City. Consultations in person or by phone, with a written plan first." },
  { path: "/conditions/knee-arthritis", file: "condition-knee-arthritis", title: "Knee Arthritis | Regen Health Physicians", description: "Physician-led regenerative options for knee arthritis in New York City." },
  { path: "/treatments/20m-program", file: "treatment-20m-program", title: "The MUSE Combo Program | Regen Health Physicians", description: "Learn about the MUSE Combo Program at Regen Health Physicians, a physician-led practice at 575 Madison Avenue in New York City. Consultations in person or by phone." },
  { path: "/treatments/exosomes", file: "treatment-exosomes", title: "Exosomes | Regen Health Physicians", description: "What exosome therapy is, how it is used, and what to discuss with a physician in New York City." },
  { path: "/treatments/peptide-therapy", file: "treatment-peptide-therapy", title: "Peptide Therapy | Regen Health Physicians", description: "Physician-directed peptide therapy in New York City: how peptides are evaluated, sourced and monitored at Regen Health Physicians on Madison Avenue." },
  { path: "/treatments/prp", file: "treatment-prp", title: "PRP Therapy | Regen Health Physicians", description: "PRP (platelet-rich plasma), prepared with FDA-cleared devices, at Regen Health Physicians in New York City." },
  { path: "/treatments/stem-cell-therapy", file: "treatment-stem-cell-therapy", title: "Stem Cell Therapy | Regen Health Physicians", description: "An educational overview of stem cell therapy at Regen Health Physicians in New York City." },
  { path: "/physician/ajit-dhaliwal", file: "trust-physician-ajit-dhaliwal", title: "Ajit Dhaliwal, MD, MBA | Regen Health Physicians", description: "Dr. Ajit Dhaliwal, founder of Regen Health Physicians, a physician-led practice on Madison Avenue." },
  { path: "/about", file: "trust-physicians-and-team", title: "Physicians and Team | Regen Health Physicians", description: "Meet the physician-led care team at Regen Health Physicians in New York City." },
  { path: "/faq", file: "trust-faq", title: "FAQ | Regen Health Physicians", description: "Plain-language answers about regenerative care at Regen Health Physicians in New York City." },
  { path: "/reviews", file: "trust-patient-reviews", title: "Patient Reviews | Regen Health Physicians", description: "Patient reviews of Regen Health Physicians on Madison Avenue, rated 4.8 on Google. Individual results vary, and no outcome is guaranteed." },
  { path: "/locations/new-york", file: "trust-visit-and-contact", title: "Visit and Contact | Regen Health Physicians", description: "Visit Regen Health Physicians at 575 Madison Avenue, Suite 2300, New York, NY 10022, or book a phone consultation." },
  { path: "/press", file: "press", title: "In the Press | Regen Health Physicians", description: "Recent articles and commentary by Ajit Dhaliwal, MD, MBA, founder of Regen Health Physicians, on regenerative medicine evidence and what to ask before you book." },
  { path: "/evidence-and-safety", file: "trust-evidence-and-safety", title: "Evidence and Safety | Regen Health Physicians", description: "How Regen Health Physicians thinks about evidence, safety and informed consent." },
  { path: "/learn", file: "trust-learn", title: "Learn | Regen Health Physicians", description: "Educational articles to help you understand regenerative medicine options before you decide." },
  { path: "/learn/stem-cells-vs-exosomes", file: "trust-article-stem-cells-vs-exosomes", title: "Stem Cells vs. Exosomes | Regen Health Physicians", description: "What stem cells and exosomes are, how they are used, and what the research shows." },
  { path: "/policies", file: "trust-policies", title: "Policies | Regen Health Physicians", description: "Privacy, terms, Good Faith Estimate and related policies for Regen Health Physicians." },
  { path: "/privacy", file: "legal-privacy-policy", title: "Privacy Policy | Regen Health Physicians", description: "Privacy Policy previously published by Regen Health Physicians on rhpny.com." },
  { path: "/privacy-policy", file: "legal-privacy-policy", title: "Privacy Policy | Regen Health Physicians", description: "Privacy Policy previously published by Regen Health Physicians on rhpny.com." },
  { path: "/terms", file: "legal-terms-and-conditions", title: "Terms and Conditions | Regen Health Physicians", description: "Terms and Conditions previously published by Regen Health Physicians on rhpny.com." },
  { path: "/terms-and-conditions", file: "legal-terms-and-conditions", title: "Terms and Conditions | Regen Health Physicians", description: "Terms and Conditions previously published by Regen Health Physicians on rhpny.com." },
];

export const ROUTE_BY_PATH = Object.fromEntries(ARTIFACT_ROUTES.map((r) => [r.path, r]));

export function routeForSlug(slug: string[] | undefined): ArtifactRoute | undefined {
  const path = "/" + (slug?.join("/") ?? "");
  return ROUTE_BY_PATH[path === "/" ? "/" : path];
}
