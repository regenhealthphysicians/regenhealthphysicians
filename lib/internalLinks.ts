export type SeoLink = { href: string; label: string };
export type Crumb = { href: string; name: string };

const jointsSeo: SeoLink[] = [
  { href: "/prp-knee-pain-nyc", label: "PRP for knee pain in NYC" },
  { href: "/stem-cell-therapy-knee-nyc", label: "Stem cell therapy for the knee" },
  { href: "/shoulder-pain-treatment-nyc", label: "Shoulder pain treatment in NYC" },
  { href: "/back-pain-regenerative-nyc", label: "Regenerative care for back pain" },
  { href: "/rotator-cuff-treatment-nyc", label: "Rotator cuff care in NYC" },
  { href: "/meniscus-tear-treatment-nyc", label: "Meniscus tear evaluation in NYC" },
];

/** Related care, treatments, SEO landings, and journal categories for each service path. */
export const RELATED_BY_PATH: Record<string, SeoLink[]> = {
  "/care/joints-and-pain": [
    { href: "/conditions/knee-arthritis", label: "Knee arthritis" },
    { href: "/treatments/prp", label: "PRP therapy" },
    { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
    { href: "/care/recovery", label: "Recovery" },
    ...jointsSeo,
    { href: "/blog/category/joints-and-pain", label: "Journal: joints and pain" },
  ],
  "/care/hair-restoration": [
    { href: "/treatments/prp", label: "PRP therapy" },
    { href: "/prp-hair-loss-nyc", label: "PRP for hair loss in NYC" },
    { href: "/care/skin-and-aesthetics", label: "Skin and aesthetics" },
    { href: "/blog/category/hair", label: "Journal: hair" },
  ],
  "/care/longevity": [
    { href: "/treatments/peptide-therapy", label: "Peptide therapy" },
    { href: "/peptide-therapy-nyc", label: "Peptide therapy in NYC" },
    { href: "/care/recovery", label: "Recovery" },
    { href: "/blog/category/longevity", label: "Journal: longevity" },
  ],
  "/care/recovery": [
    { href: "/care/joints-and-pain", label: "Joints and pain" },
    { href: "/treatments/prp", label: "PRP therapy" },
    { href: "/sports-injury-recovery-nyc", label: "Sports injury recovery in NYC" },
    { href: "/blog/category/recovery", label: "Journal: recovery" },
  ],
  "/care/sexual-health": [
    { href: "/treatments/peptide-therapy", label: "Peptide therapy" },
    { href: "/blog/category/sexual-health", label: "Journal: sexual health" },
    { href: "/faq", label: "FAQ" },
  ],
  "/care/skin-and-aesthetics": [
    { href: "/treatments/prp", label: "PRP therapy" },
    { href: "/treatments/exosomes", label: "Exosomes" },
    { href: "/care/hair-restoration", label: "Hair restoration" },
    { href: "/blog/category/skin", label: "Journal: skin" },
  ],
  "/conditions/knee-arthritis": [
    { href: "/care/joints-and-pain", label: "Joints and pain" },
    { href: "/treatments/prp", label: "PRP therapy" },
    { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
    { href: "/prp-knee-pain-nyc", label: "PRP for knee pain in NYC" },
    { href: "/stem-cell-therapy-knee-nyc", label: "Stem cell therapy for the knee" },
    { href: "/meniscus-tear-treatment-nyc", label: "Meniscus tear evaluation in NYC" },
    { href: "/blog/category/joints-and-pain", label: "Journal: joints and pain" },
  ],
  "/treatments/stem-cell-therapy": [
    { href: "/treatments/20m-program", label: "The MUSE Combo Program" },
    { href: "/treatments/exosomes", label: "Exosomes" },
    { href: "/learn/stem-cells-vs-exosomes", label: "Stem cells vs. exosomes" },
    { href: "/care/joints-and-pain", label: "Joints and pain" },
    { href: "/stem-cell-therapy-knee-nyc", label: "Stem cell therapy for the knee" },
    { href: "/evidence-and-safety", label: "Evidence and safety" },
    { href: "/blog/category/stem-cells", label: "Journal: stem cells" },
  ],
  "/treatments/prp": [
    { href: "/care/joints-and-pain", label: "Joints and pain" },
    { href: "/care/hair-restoration", label: "Hair restoration" },
    { href: "/care/recovery", label: "Recovery" },
    { href: "/prp-knee-pain-nyc", label: "PRP for knee pain in NYC" },
    { href: "/prp-hair-loss-nyc", label: "PRP for hair loss in NYC" },
    { href: "/blog/category/joints-and-pain", label: "Journal: joints and pain" },
  ],
  "/treatments/exosomes": [
    { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
    { href: "/learn/stem-cells-vs-exosomes", label: "Stem cells vs. exosomes" },
    { href: "/exosome-therapy-nyc", label: "Exosome therapy in NYC" },
    { href: "/evidence-and-safety", label: "Evidence and safety" },
    { href: "/blog/category/stem-cells", label: "Journal: stem cells" },
  ],
  "/treatments/peptide-therapy": [
    { href: "/care/longevity", label: "Longevity" },
    { href: "/care/recovery", label: "Recovery" },
    { href: "/peptide-therapy-nyc", label: "Peptide therapy in NYC" },
    { href: "/blog/category/peptides", label: "Journal: peptides" },
  ],
  "/treatments/20m-program": [
    { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
    { href: "/packages", label: "Packages and financing" },
    { href: "/six-month-programs", label: "Six-month programs" },
    { href: "/stem-cell-therapy-knee-nyc", label: "Stem cell therapy for the knee" },
    { href: "/evidence-and-safety", label: "Evidence and safety" },
  ],
  "/learn": [
    { href: "/learn/stem-cells-vs-exosomes", label: "Stem cells vs. exosomes" },
    { href: "/blog", label: "Journal" },
    { href: "/evidence-and-safety", label: "Evidence and safety" },
    { href: "/faq", label: "FAQ" },
  ],
  "/learn/stem-cells-vs-exosomes": [
    { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
    { href: "/treatments/exosomes", label: "Exosomes" },
    { href: "/exosome-therapy-nyc", label: "Exosome therapy in NYC" },
    { href: "/evidence-and-safety", label: "Evidence and safety" },
    { href: "/blog/category/stem-cells", label: "Journal: stem cells" },
  ],
  "/evidence-and-safety": [
    { href: "/faq", label: "FAQ" },
    { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
    { href: "/treatments/exosomes", label: "Exosomes" },
    { href: "/learn/stem-cells-vs-exosomes", label: "Stem cells vs. exosomes" },
  ],
  "/packages": [
    { href: "/six-month-programs", label: "Six-month programs" },
    { href: "/treatments/20m-program", label: "The MUSE Combo Program" },
    { href: "/membership-programs", label: "Memberships" },
    { href: "/book", label: "Book a consultation" },
  ],
  "/membership-programs": [
    { href: "/packages", label: "Packages and financing" },
    { href: "/six-month-programs", label: "Six-month programs" },
    { href: "/book", label: "Book a consultation" },
  ],
  "/six-month-programs": [
    { href: "/treatments/20m-program", label: "The MUSE Combo Program" },
    { href: "/packages", label: "Packages and financing" },
    { href: "/membership-programs", label: "Memberships" },
  ],
  "/about": [
    { href: "/physician/ajit-dhaliwal", label: "Ajit Dhaliwal, MD, MBA" },
    { href: "/locations/new-york", label: "Visit and contact" },
    { href: "/reviews", label: "Patient reviews" },
    { href: "/evidence-and-safety", label: "Evidence and safety" },
  ],
  "/physician/ajit-dhaliwal": [
    { href: "/about", label: "Physicians and team" },
    { href: "/locations/new-york", label: "Visit and contact" },
    { href: "/book", label: "Book a consultation" },
  ],
  "/locations/new-york": [
    { href: "/book", label: "Book a consultation" },
    { href: "/about", label: "Physicians and team" },
    { href: "/faq", label: "FAQ" },
  ],
  "/faq": [
    { href: "/book", label: "Book a consultation" },
    { href: "/evidence-and-safety", label: "Evidence and safety" },
    { href: "/locations/new-york", label: "Visit and contact" },
    { href: "/blog", label: "Journal" },
  ],
  "/reviews": [
    { href: "/about", label: "Physicians and team" },
    { href: "/book", label: "Book a consultation" },
    { href: "/locations/new-york", label: "Visit and contact" },
  ],
  "/chronic-disease": [
    { href: "/care/joints-and-pain", label: "Joints and pain" },
    { href: "/care/recovery", label: "Recovery" },
    { href: "/care/longevity", label: "Longevity" },
    { href: "/evidence-and-safety", label: "Evidence and safety" },
  ],
  "/book": [
    { href: "/locations/new-york", label: "Visit and contact" },
    { href: "/faq", label: "FAQ" },
    { href: "/care/joints-and-pain", label: "Joints and pain" },
  ],
  "/policies": [
    { href: "/privacy-policy", label: "Privacy policy" },
    { href: "/terms-and-conditions", label: "Terms and conditions" },
  ],
  "/privacy-policy": [
    { href: "/policies", label: "Policies" },
    { href: "/terms-and-conditions", label: "Terms and conditions" },
  ],
  "/terms-and-conditions": [
    { href: "/policies", label: "Policies" },
    { href: "/privacy-policy", label: "Privacy policy" },
  ],
};

export const CATEGORY_RELATED: Record<string, SeoLink[]> = {
  "joints-and-pain": [
    { href: "/care/joints-and-pain", label: "Joints and pain" },
    { href: "/conditions/knee-arthritis", label: "Knee arthritis" },
    { href: "/treatments/prp", label: "PRP therapy" },
    { href: "/prp-knee-pain-nyc", label: "PRP for knee pain in NYC" },
    { href: "/stem-cell-therapy-knee-nyc", label: "Stem cell therapy for the knee" },
  ],
  recovery: [
    { href: "/care/recovery", label: "Recovery" },
    { href: "/sports-injury-recovery-nyc", label: "Sports injury recovery in NYC" },
    { href: "/treatments/prp", label: "PRP therapy" },
  ],
  longevity: [
    { href: "/care/longevity", label: "Longevity" },
    { href: "/treatments/peptide-therapy", label: "Peptide therapy" },
    { href: "/peptide-therapy-nyc", label: "Peptide therapy in NYC" },
  ],
  hair: [
    { href: "/care/hair-restoration", label: "Hair restoration" },
    { href: "/prp-hair-loss-nyc", label: "PRP for hair loss in NYC" },
    { href: "/treatments/prp", label: "PRP therapy" },
  ],
  skin: [
    { href: "/care/skin-and-aesthetics", label: "Skin and aesthetics" },
    { href: "/treatments/exosomes", label: "Exosomes" },
  ],
  "sexual-health": [{ href: "/care/sexual-health", label: "Sexual health" }],
  peptides: [
    { href: "/treatments/peptide-therapy", label: "Peptide therapy" },
    { href: "/peptide-therapy-nyc", label: "Peptide therapy in NYC" },
    { href: "/care/longevity", label: "Longevity" },
  ],
  "stem-cells": [
    { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
    { href: "/treatments/exosomes", label: "Exosomes" },
    { href: "/learn/stem-cells-vs-exosomes", label: "Stem cells vs. exosomes" },
    { href: "/stem-cell-therapy-knee-nyc", label: "Stem cell therapy for the knee" },
  ],
};

export const KEY_FACTS: Record<string, { heading?: string; facts: string[] }> = {
  "/care/joints-and-pain": {
    facts: [
      "A physician reviews your history and imaging when they exist, then discusses whether a regenerative plan, supportive care, or a referral is the right next step.",
      "Options that may be discussed include PRP or other physician-directed regenerative care.",
      "Those uses are not FDA-approved. Individual results vary, and no outcome is guaranteed.",
      "You leave with a written plan, including risks and costs, before you commit.",
    ],
  },
  "/care/hair-restoration": {
    facts: [
      "Physician-led evaluation of hair thinning and hair loss for men and women in New York City.",
      "PRP for the scalp, when discussed, is prepared from your own blood with an FDA-cleared device. That use is not FDA-approved.",
      "Not every pattern of hair loss is a candidate for a regenerative plan.",
      "A written plan comes before you commit. Results vary, and no outcome is guaranteed.",
    ],
  },
  "/care/longevity": {
    facts: [
      "Longevity care here starts with labs and a physician review, not a pre-set protocol.",
      "Peptide therapy, when used, is prescribed only after an evaluation and monitored over time.",
      "This page is educational and is not medical advice.",
      "Consultations are in person on Madison Avenue or by phone.",
    ],
  },
  "/care/recovery": {
    facts: [
      "Physician-led recovery care after a sports injury, a hard training block, or a procedure.",
      "The clinic coordinates with your surgeon and does not change a post-operative protocol without their input.",
      "Regenerative options such as PRP may be discussed when they are appropriate. Those uses are not FDA-approved.",
      "A written plan comes before you commit.",
    ],
  },
  "/care/sexual-health": {
    facts: [
      "Private, physician-led sexual health evaluation for men and women in New York City.",
      "Visits are protected health information under HIPAA.",
      "Consultations can be in person or by phone.",
      "A written plan comes before you commit. Individual results vary, and no outcome is guaranteed.",
    ],
  },
  "/care/skin-and-aesthetics": {
    facts: [
      "Physician-led regenerative aesthetic care in New York City.",
      "Exosome products are not approved by the FDA to treat any condition.",
      "Your clinician explains what to expect, including typical downtime, before a session.",
      "A written plan comes before you commit.",
    ],
  },
  "/conditions/knee-arthritis": {
    facts: [
      "A physician reviews your imaging and history and tells you honestly whether regenerative care is reasonable to consider — including when replacement is the better path.",
      "Stem cell therapy is not FDA-approved for osteoarthritis.",
      "PRP, when discussed, is prepared with an FDA-cleared device; its use for knee pain is not FDA-approved.",
      "Individual results vary, and no outcome is guaranteed. A written plan comes before you commit.",
    ],
  },
  "/treatments/stem-cell-therapy": {
    facts: [
      "Stem cell therapy at this clinic is planned by a physician after an evaluation, not offered as a walk-in shot.",
      "Stem cell, MUSE cell and exosome products are not approved by the FDA to treat any condition.",
      "A written plan, including risks and costs, comes before you commit.",
      "Consultations are in person at 575 Madison Avenue, Suite 2300, or by phone.",
    ],
  },
  "/treatments/prp": {
    facts: [
      "PRP is prepared from your own blood the same day, using FDA-cleared devices.",
      "Its use for the purposes described on this site is not FDA-approved.",
      "They may be discussed as part of joint, hair, skin, or recovery plans after a physician evaluation.",
      "A written plan comes before you commit. Individual results vary, and no outcome is guaranteed.",
    ],
  },
  "/treatments/exosomes": {
    facts: [
      "No exosome product is approved by the FDA to treat any condition.",
      "The FDA has warned the public about unapproved exosome products after reports of serious adverse events.",
      "Exosomes are discussed only after a physician evaluation, and only when the physician decides the topic belongs in your care.",
      "A written plan comes before you commit. Individual results vary, and no outcome is guaranteed.",
    ],
  },
  "/treatments/peptide-therapy": {
    facts: [
      "Peptides, when used, are prescribed by a physician after an evaluation and monitored over time.",
      "They are dispensed by a licensed pharmacy. Research-grade or “not for human use” products are not used.",
      "Specific peptides are discussed at the consultation rather than listed here.",
      "This page is educational and is not medical advice. Individual results vary, and no outcome is guaranteed.",
    ],
  },
  "/treatments/20m-program": {
    facts: [
      "The MUSE Combo Program is a physician-directed plan that includes pre-treatment labs, a written plan, an outpatient infusion, and follow-ups at 1, 3, and 6 months.",
      "Stem cell products used in a plan of this kind are not approved by the FDA to treat any condition.",
      "Financing is offered by third-party lenders, subject to credit approval; terms vary.",
      "A consultation comes first. There is no obligation to proceed.",
    ],
  },
  "/chronic-disease": {
    facts: [
      "Autoimmune, neurologic, and chronic inflammatory concerns are reviewed case by case.",
      "There is no standard protocol published on this page, because the right plan depends on the person in front of the physician.",
      "A written plan comes before you commit.",
    ],
  },
  "/learn/stem-cells-vs-exosomes": {
    facts: [
      "Stem cells are living cells. Exosomes are vesicles cells release; they do not contain living cells.",
      "Neither stem cell nor exosome products are approved by the FDA to treat any condition.",
      "This article is educational and is not medical advice.",
    ],
  },
};

export const PAGE_FAQS: Record<string, { question: string; answer: string }[]> = {
  "/faq": [
    {
      question: "Do I need a referral?",
      answer:
        "No. You can book directly. If you have recent imaging or labs, bring them; if not, your physician will tell you what’s needed.",
    },
    {
      question: "Can I do my consultation by video?",
      answer: "Consultations are in person at 575 Madison Avenue or by phone.",
    },
    {
      question: "What happens at a consultation?",
      answer:
        "Your patient advocate learns your history and goals, a physician reviews what fits, and you leave with clear next steps. There’s no obligation to book treatment.",
    },
    {
      question: "Can I have a consultation remotely and will that be enough to get a treatment plan?",
      answer:
        "Yes, we offer both in-person and phone consultations. A remote consultation can produce a preliminary written plan, though some therapies may require in-person evaluation or imaging before finalizing recommendations.",
    },
    {
      question: "What regenerative treatments do you offer at Regen Health Physicians?",
      answer:
        "We provide physician-led regenerative medicine services including stem cell therapy, platelet rich plasma (PRP), exosome therapy, peptide therapy, The MUSE Combo Program, hair restoration, skin and aesthetic treatments, sexual health evaluation, and joint care and recovery programs. Treatment recommendations are individualized and tied to your specific goals and clinical evaluation.",
    },
    {
      question: "Are stem cell treatments FDA-approved?",
      answer:
        "No. Stem cell, MUSE cell and exosome products are not FDA-approved to treat any condition. Your physician will explain the evidence, risks and alternatives before you decide.",
    },
    {
      question: "Where do the cells come from?",
      answer: "Umbilical cord tissue donated after healthy, consented births, processed by our partner laboratory.",
    },
    {
      question: "Is there downtime?",
      answer:
        "Most IV infusions and injections are outpatient, and most patients go home the same day. Your physician will tell you what to expect for your plan.",
    },
    {
      question: "How do I prepare for a treatment and what is the recovery like?",
      answer:
        "Preparation and recovery depend on the specific therapy. Your written treatment plan will include pre-procedure instructions, anticipated recovery timeline, activity limitations, and follow-up visits so you know what to expect for your procedure.",
    },
    {
      question: "Are your procedures supervised by physicians and who will I see during care?",
      answer:
        "Yes, all care is physician-led and coordinated by a single care team from your first visit through follow-up. The team handles medical oversight and patient advocacy so you have consistent communication and a single point of contact.",
    },
    {
      question: "How do you coordinate care if I need follow-up or additional services?",
      answer:
        "Your dedicated care team coordinates all follow-up visits and any additional services, serving as patient advocates to schedule appointments and communicate with referring providers. This ensures continuity from initial assessment through recovery and any long-term follow-up.",
    },
    {
      question: "Do you take insurance?",
      answer:
        "Treatment isn’t billed to insurance. You may be able to use HSA or FSA funds; check with your plan administrator.",
    },
    {
      question: "Is financing available?",
      answer: "Yes, through Cherry, Advance Care Card and My Medical Funding, subject to credit approval. Terms vary.",
    },
    {
      question: "What is a Good Faith Estimate?",
      answer:
        "If you pay for care yourself, you have the right to a written estimate of expected charges before scheduled services.",
    },
    {
      question: "Is my information private?",
      answer:
        "Yes. Your health information is protected under HIPAA. Our Notice of Privacy Practices explains how we use and protect it.",
    },
    {
      question: "Will you text me?",
      answer: "Only if you opt in. You can reply STOP at any time.",
    },
  ],
  "/treatments/stem-cell-therapy": [
    {
      question: "How is this different from other stem cell clinics?",
      answer:
        "A physician evaluates you and writes the plan, everything is in writing, and we tell you what the evidence does and doesn’t support, including when we think you shouldn’t proceed.",
    },
    {
      question: "Are stem cell treatments FDA-approved?",
      answer: "No. Stem cell, MUSE cell and exosome products are not FDA-approved to treat any condition.",
    },
  ],
  "/treatments/prp": [
    {
      question: "How many PRP sessions will I need?",
      answer:
        "It depends on the area. Joint series are commonly two to three sessions; hair plans use a loading series, then maintenance. Your physician sets the plan.",
    },
  ],
  "/treatments/exosomes": [
    {
      question: "Stem cells vs. exosomes: what’s the difference?",
      answer:
        "Stem cells are living cells. Exosomes are vesicles cells release; they don’t contain living cells. Both are being researched, and neither is FDA-approved to treat any condition.",
    },
  ],
  "/treatments/peptide-therapy": [
    {
      question: "Which peptides do you prescribe?",
      answer:
        "Only those your physician judges appropriate and a licensed pharmacy can lawfully dispense. Because federal status is changing, we discuss specific peptides at your consultation rather than listing them here.",
    },
    {
      question: "Do you sell peptides without a consultation?",
      answer:
        "No. Peptides, when used, are prescribed by a physician after an evaluation and monitored over time. A consultation is the first step.",
    },
  ],
  "/treatments/20m-program": [
    {
      question: "What’s included in the program?",
      answer:
        "Pre-treatment labs, your physician evaluation and written plan, the outpatient infusion and follow-ups at 1, 3 and 6 months. Financing is available through third-party lenders, subject to approval.",
    },
  ],
  "/care/joints-and-pain": [
    {
      question: "Is it too late if I’ve been told I need a replacement?",
      answer:
        "Not necessarily. Many people hear “eventually” long before surgery is the only option. A physician reviews your imaging and tells you honestly, including when replacement is the better path.",
    },
  ],
  "/care/hair-restoration": [
    {
      question: "How long until I see results?",
      answer:
        "Hair grows slowly. Most plans review standardized photos at 90 and 180 days. Results vary, and we’ll tell you honestly what we see.",
    },
  ],
  "/care/longevity": [
    {
      question: "What labs do you run?",
      answer: "A physician-selected panel based on your history and goals. Results are reviewed with you in plain language.",
    },
  ],
  "/care/recovery": [
    {
      question: "I had surgery elsewhere. Can I still join?",
      answer:
        "Yes. We coordinate with your surgeon and never change a post-operative protocol without their input.",
    },
  ],
  "/care/sexual-health": [
    {
      question: "Is my visit confidential?",
      answer:
        "Yes. Your visit is protected health information under HIPAA, and we don’t discuss it with anyone without your permission.",
    },
  ],
  "/care/skin-and-aesthetics": [
    {
      question: "Is there downtime?",
      answer:
        "Usually a day or two of redness after microneedling. Your clinician will tell you what to expect before each session.",
    },
  ],
  "/conditions/knee-arthritis": [
    {
      question: "My orthopedist said I’ll need a knee replacement eventually. Is it too late?",
      answer:
        "Not necessarily. Many people hear “eventually” long before surgery is the only option. A physician reviews your imaging and tells you honestly, including when replacement is the better path.",
    },
  ],
  "/membership-programs": [
    {
      question: "Is membership insurance?",
      answer:
        "No. Membership is not insurance and does not replace health coverage. It covers the services listed for your tier; procedures are priced separately.",
    },
  ],
  "/packages": [
    {
      question: "How much does treatment cost?",
      answer:
        "It depends on the package your physician recommends. Your patient advocate walks you through costs and financing at your consultation, and everything is confirmed in writing before you commit.",
    },
  ],
};

const CRUMB_LABELS: Record<string, string> = {
  "/": "Home",
  "/care": "Care areas",
  "/treatments": "Treatments",
  "/conditions": "Conditions",
  "/learn": "Learn",
  "/blog": "Journal",
  "/blog/category": "Journal",
  "/physician": "Physicians",
  "/locations": "Locations",
};

export function crumbsFor(path: string, leafName?: string): Crumb[] {
  const crumbs: Crumb[] = [{ href: "/", name: "Home" }];
  if (path === "/") return crumbs;
  const parts = path.split("/").filter(Boolean);
  let acc = "";
  parts.forEach((part, i) => {
    acc += `/${part}`;
    const isLast = i === parts.length - 1;
    if (acc === "/care") {
      crumbs.push({ href: "/#areas", name: "Care areas" });
      return;
    }
    if (acc === "/treatments") {
      crumbs.push({ href: "/treatments/stem-cell-therapy", name: "Treatments" });
      return;
    }
    if (acc === "/conditions") {
      crumbs.push({ href: "/care/joints-and-pain", name: "Conditions" });
      return;
    }
    if (acc === "/physician") {
      crumbs.push({ href: "/about", name: "Physicians" });
      return;
    }
    if (acc === "/locations") {
      crumbs.push({ href: "/locations/new-york", name: "Locations" });
      return;
    }
    if (acc === "/blog/category") return;
    const name = isLast && leafName ? leafName : CRUMB_LABELS[acc] || titleFromSlug(part);
    crumbs.push({ href: acc, name });
  });
  return crumbs;
}

function titleFromSlug(slug: string): string {
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bPrp\b/g, "PRP")
    .replace(/\bNyc\b/g, "NYC")
    .replace(/\bFaq\b/g, "FAQ");
}

export function serviceNameFor(path: string): string | null {
  const map: Record<string, string> = {
    "/treatments/stem-cell-therapy": "Stem cell therapy",
    "/treatments/prp": "PRP therapy",
    "/treatments/exosomes": "Exosome therapy",
    "/treatments/peptide-therapy": "Peptide therapy",
    "/treatments/20m-program": "The MUSE Combo Program",
    "/care/joints-and-pain": "Joints and pain care",
    "/care/hair-restoration": "Hair restoration",
    "/care/longevity": "Longevity and healthy aging",
    "/care/recovery": "Recovery care",
    "/care/sexual-health": "Sexual health evaluation",
    "/care/skin-and-aesthetics": "Skin and aesthetics",
    "/conditions/knee-arthritis": "Knee arthritis evaluation",
  };
  return map[path] || null;
}

export const PROCEDURE_PATHS = new Set([
  "/treatments/stem-cell-therapy",
  "/treatments/prp",
  "/treatments/exosomes",
  "/treatments/20m-program",
  "/conditions/knee-arthritis",
]);
