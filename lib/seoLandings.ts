export type SeoFaq = { question: string; answer: string };

export type SeoLanding = {
  slug: string;
  title: string;
  h1: string;
  description: string;
  kicker: string;
  overview: string[];
  approachHeading: string;
  approach: string[];
  process: string[];
  faqs: SeoFaq[];
  careLinks: { href: string; label: string }[];
  keywords: string[];
};

const consultFaq: SeoFaq[] = [
  {
    question: "How do I know if this is right for me?",
    answer:
      "A physician reviews your history, imaging and labs when they exist, and tells you whether a regenerative plan is appropriate — or whether another kind of care is the better next step. You leave with a written plan before you commit.",
  },
  {
    question: "Are these treatments FDA-approved?",
    answer:
      "Stem cell, MUSE cell and exosome products are not approved by the FDA to treat any condition. PRP is prepared with FDA-cleared devices, but its use for the purposes described here is not FDA-approved. Your physician will explain what that means for you.",
  },
  {
    question: "Can I do the consultation by phone?",
    answer:
      "Yes. Consultations are in person at 575 Madison Avenue, Suite 2300, or by phone. Call (917) 905-9661, Monday–Friday 10 AM–8 PM.",
  },
];

const process = [
  "Book a consultation, in person on Madison Avenue or by phone. There is no obligation.",
  "A physician reviews your history, imaging and labs when they exist, and discusses whether a regenerative or supportive plan is appropriate.",
  "You leave with a written plan that covers options, risks and costs before you decide to proceed.",
];

export const SEO_LANDINGS: SeoLanding[] = [
  {
    slug: "prp-knee-pain-nyc",
    title: "PRP for Knee Pain in NYC | Regen Health Physicians",
    h1: "PRP for knee pain, reviewed in New York City.",
    description:
      "Learn how physician-led PRP may be considered for knee pain in NYC. Consultation first, with a written plan before you commit.",
    kicker: "Joints and pain",
    overview: [
      "Knee pain from arthritis, an old sports injury or everyday wear is one of the reasons people come to Regen Health Physicians in New York City. Platelet-rich plasma (PRP) is one option a physician may discuss after reviewing your history and imaging.",
      "PRP is prepared from your own blood with an FDA-cleared device. Its use for knee pain is not FDA-approved. A consultation is the place to ask whether it belongs in a plan for you. Individual results vary, and no outcome is guaranteed.",
    ],
    approachHeading: "How we approach PRP for the knee",
    approach: [
      "Care starts with an evaluation, not a packaged protocol. If PRP is appropriate, it is prepared from your blood and used as part of a physician-directed plan.",
      "Some people are also considering other regenerative options, physical therapy or orthopedic referral. Your written plan will say what is on the table and what is not.",
    ],
    process,
    faqs: [
      {
        question: "What is PRP?",
        answer:
          "PRP is a concentrate of platelets prepared from a sample of your own blood. It is prepared with an FDA-cleared device. Its use for knee pain is not FDA-approved.",
      },
      ...consultFaq,
    ],
    careLinks: [
      { href: "/care/joints-and-pain", label: "Joints and pain" },
      { href: "/conditions/knee-arthritis", label: "Knee arthritis" },
      { href: "/treatments/prp", label: "PRP therapy" },
    ],
    keywords: ["prp", "knee", "meniscus", "osteoarthritis"],
  },
  {
    slug: "stem-cell-therapy-knee-nyc",
    title: "Stem Cell Therapy for Knee Pain in NYC | Regen Health Physicians",
    h1: "Stem cell therapy for knee concerns in New York City.",
    description:
      "An educational overview of physician-led stem cell therapy for knee concerns in NYC. A written plan comes before you commit.",
    kicker: "Joints and pain",
    overview: [
      "People researching stem cell therapy for a painful or worn knee often want a clear, physician-led explanation first. At Regen Health Physicians in New York City, a licensed physician decides whether any regenerative plan is appropriate for you.",
      "Stem cell products are not approved by the FDA to treat any condition, including knee arthritis or injury. Information on this page is educational and is not medical advice. Individual results vary, and no outcome is guaranteed.",
    ],
    approachHeading: "How a physician thinks about the knee",
    approach: [
      "The visit starts with your history, your imaging and labs when they exist, and a conversation about what you are hoping to do again. The physician may discuss regenerative options, supportive care, or a referral.",
      "If a stem cell or related plan is considered, you will hear what product is being discussed, why, and what is not known. That belongs in a written plan, with risks and costs, before you decide.",
    ],
    process,
    faqs: [
      {
        question: "Is stem cell therapy approved for knee arthritis?",
        answer:
          "No. Stem cell, MUSE cell and exosome products are not approved by the FDA to treat any condition, including knee arthritis. A physician will explain the current evidence and whether a consult is even the right next step.",
      },
      ...consultFaq,
    ],
    careLinks: [
      { href: "/care/joints-and-pain", label: "Joints and pain" },
      { href: "/conditions/knee-arthritis", label: "Knee arthritis" },
      { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
    ],
    keywords: ["stem cell", "knee", "muse", "arthritis"],
  },
  {
    slug: "prp-hair-loss-nyc",
    title: "PRP for Hair Loss in NYC | Regen Health Physicians",
    h1: "PRP for hair loss, evaluated in New York City.",
    description:
      "Physician-led PRP for hair thinning and hair loss in NYC. Learn what a consultation covers before you decide.",
    kicker: "Hair restoration",
    overview: [
      "Hair thinning is common, and PRP is one of the options people ask about at Regen Health Physicians in New York City. A physician looks at the pattern of loss, your history and, when useful, labs, before recommending a plan.",
      "PRP for the scalp is prepared from your own blood with an FDA-cleared device. That use is not FDA-approved. Results vary, and no outcome is guaranteed. A written plan comes before you commit.",
    ],
    approachHeading: "A measured approach to hair",
    approach: [
      "Not every pattern of hair loss is a candidate for PRP. The consultation is where that is sorted out, including whether another kind of care or a combination plan is more appropriate.",
      "If PRP is part of a plan, you will hear how it is prepared, how visits are typically spaced, and what is reasonable to expect — and what is not.",
    ],
    process,
    faqs: [
      {
        question: "Who is PRP for hair discussed with?",
        answer:
          "Adults with thinning hair who want a physician-led evaluation. It is not right for every pattern of loss. Your physician will say so clearly if another path is better.",
      },
      ...consultFaq,
    ],
    careLinks: [
      { href: "/care/hair-restoration", label: "Hair restoration" },
      { href: "/treatments/prp", label: "PRP therapy" },
    ],
    keywords: ["prp", "hair", "alopecia", "scalp"],
  },
  {
    slug: "shoulder-pain-treatment-nyc",
    title: "Shoulder Pain Treatment in NYC | Regen Health Physicians",
    h1: "Shoulder pain, evaluated by a physician in New York City.",
    description:
      "Physician-led regenerative options for shoulder pain in NYC, including rotator cuff and overuse injuries. Consultation first.",
    kicker: "Joints and pain",
    overview: [
      "Shoulder pain from overuse, a rotator cuff injury or stiffness can linger. At Regen Health Physicians in New York City, a physician reviews your history and imaging when it exists, and discusses whether a regenerative plan, supportive care or a referral is the right next step.",
      "Options that may be discussed include PRP or other physician-directed regenerative care. These uses are not FDA-approved. Individual results vary, and no outcome is guaranteed.",
    ],
    approachHeading: "How we look at the shoulder",
    approach: [
      "The goal of the visit is a clear picture: what is driving the pain, what has already been tried, and whether a regenerative approach is reasonable to consider.",
      "If a procedure is appropriate, it is planned in writing, with risks and costs, before you decide. If it is not, you will hear that too.",
    ],
    process,
    faqs: consultFaq,
    careLinks: [
      { href: "/care/joints-and-pain", label: "Joints and pain" },
      { href: "/treatments/prp", label: "PRP therapy" },
      { href: "/care/recovery", label: "Recovery" },
    ],
    keywords: ["shoulder", "rotator", "frozen shoulder", "prp"],
  },
  {
    slug: "back-pain-regenerative-nyc",
    title: "Regenerative Care for Back Pain in NYC | Regen Health Physicians",
    h1: "Back pain, reviewed case by case in New York City.",
    description:
      "Physician-led evaluation for back pain in NYC. Learn how regenerative options may be discussed after a proper consult.",
    kicker: "Joints and pain",
    overview: [
      "Back pain has many causes, and not all of them belong in a regenerative plan. Regen Health Physicians in New York City starts with a physician evaluation of your history and imaging when it exists.",
      "Some people are exploring PRP or other regenerative options after they have already tried conservative care. Those uses are not FDA-approved. A written plan comes before you commit. Individual results vary, and no outcome is guaranteed.",
    ],
    approachHeading: "A careful look at back pain",
    approach: [
      "The physician’s first job is to understand the source of your pain and whether a regenerative approach is even on the table — or whether you need a different kind of specialist.",
      "If a plan is offered, it will be in writing, with options, risks and costs. Nothing proceeds without that conversation.",
    ],
    process,
    faqs: consultFaq,
    careLinks: [
      { href: "/care/joints-and-pain", label: "Joints and pain" },
      { href: "/treatments/prp", label: "PRP therapy" },
      { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
    ],
    keywords: ["back pain", "spine", "disc", "prp"],
  },
  {
    slug: "peptide-therapy-nyc",
    title: "Peptide Therapy in NYC | Regen Health Physicians",
    h1: "Physician-directed peptide therapy in New York City.",
    description:
      "Learn how peptide therapy is evaluated at Regen Health Physicians in NYC. Prescribed only when a physician decides it belongs in your plan.",
    kicker: "Treatments",
    overview: [
      "Peptide therapy is one of the tools a physician may consider at Regen Health Physicians in New York City. It is not a menu you pick from online. A licensed physician decides whether any peptide is appropriate, and when it is, it is prescribed and monitored.",
      "This page is educational and is not medical advice. We do not list compounded peptides here. Individual results vary, and no outcome is guaranteed.",
    ],
    approachHeading: "How peptides are handled here",
    approach: [
      "The consultation looks at your history, your goals and your labs when they exist. If a peptide might fit, it is prescribed by your physician, dispensed by a licensed pharmacy, and followed with labs and visits as the plan requires.",
      "Research-grade or “not for human use” products are not used. If a peptide is not right for you, the plan will say so.",
    ],
    process,
    faqs: [
      {
        question: "Do you sell peptides without a consultation?",
        answer:
          "No. Peptides, when used, are prescribed by a physician after an evaluation and monitored over time. A consultation is the first step.",
      },
      ...consultFaq,
    ],
    careLinks: [
      { href: "/treatments/peptide-therapy", label: "Peptide therapy" },
      { href: "/care/longevity", label: "Longevity" },
      { href: "/care/recovery", label: "Recovery" },
    ],
    keywords: ["peptide", "peptides"],
  },
  {
    slug: "exosome-therapy-nyc",
    title: "Exosome Therapy in NYC | Regen Health Physicians",
    h1: "Exosome therapy, explained before you decide.",
    description:
      "An educational overview of exosome therapy at Regen Health Physicians in NYC. No exosome product is FDA-approved to treat any condition.",
    kicker: "Treatments",
    overview: [
      "Exosomes are discussed at Regen Health Physicians in New York City only after a physician evaluation. No exosome product is approved by the FDA to treat any condition, and the FDA has warned the public about unapproved exosome products after reports of serious adverse events.",
      "This page is educational and is not medical advice. Individual results vary, and no outcome is guaranteed. A written plan comes before you commit.",
    ],
    approachHeading: "How we talk about exosomes",
    approach: [
      "The first conversation is about whether this topic even belongs in your care, given the current evidence and your history. If it is discussed, it is discussed plainly: what is known, what is not, and what the FDA’s position means for you.",
      "Exosomes are not a walk-in service. They are considered, when they are considered at all, as part of a physician-directed plan.",
    ],
    process,
    faqs: [
      {
        question: "Are exosomes FDA-approved?",
        answer:
          "No. No exosome product is approved by the FDA to treat any condition. Your physician will explain that clearly if the topic comes up in a consultation.",
      },
      ...consultFaq,
    ],
    careLinks: [
      { href: "/treatments/exosomes", label: "Exosomes" },
      { href: "/treatments/stem-cell-therapy", label: "Stem cell therapy" },
      { href: "/learn/stem-cells-vs-exosomes", label: "Stem cells vs. exosomes" },
      { href: "/evidence-and-safety", label: "Evidence and safety" },
    ],
    keywords: ["exosome", "exosomes"],
  },
  {
    slug: "sports-injury-recovery-nyc",
    title: "Sports Injury Recovery in NYC | Regen Health Physicians",
    h1: "Recovery after a sports injury, led by a physician in NYC.",
    description:
      "Physician-led recovery care in New York City after a sports injury, a hard training block or a procedure. Consultation first.",
    kicker: "Recovery",
    overview: [
      "A sports injury, a hard training block or the weeks after a procedure can leave you looking for a measured next step. Regen Health Physicians in New York City offers physician-led recovery care, with a written plan before you commit.",
      "Regenerative options such as PRP may be discussed when they are appropriate. Those uses are not FDA-approved. Individual results vary, and no outcome is guaranteed.",
    ],
    approachHeading: "Recovery, planned around you",
    approach: [
      "The visit looks at the injury or the training load, what you have already tried, and what you are trying to return to. The physician may recommend regenerative care, supportive recovery, or a different specialist.",
      "Nothing is sold as a shortcut back to sport. If a plan is offered, you will see it in writing, including risks and costs.",
    ],
    process,
    faqs: consultFaq,
    careLinks: [
      { href: "/care/recovery", label: "Recovery" },
      { href: "/care/joints-and-pain", label: "Joints and pain" },
      { href: "/treatments/prp", label: "PRP therapy" },
    ],
    keywords: ["sports", "recovery", "athlete", "injury"],
  },
  {
    slug: "rotator-cuff-treatment-nyc",
    title: "Rotator Cuff Care in NYC | Regen Health Physicians",
    h1: "Rotator cuff concerns, evaluated in New York City.",
    description:
      "Physician-led evaluation for rotator cuff pain and injury in NYC. Learn what a consultation covers before you decide on next steps.",
    kicker: "Joints and pain",
    overview: [
      "Rotator cuff pain can come from a tear, tendon irritation or years of use. At Regen Health Physicians in New York City, a physician reviews your history and imaging when it exists, and discusses whether a regenerative plan is reasonable — or whether orthopedic or physical-therapy-led care is the better next step.",
      "PRP and other regenerative options are sometimes discussed. Those uses are not FDA-approved. Individual results vary, and no outcome is guaranteed.",
    ],
    approachHeading: "A clear look at the rotator cuff",
    approach: [
      "The consultation is designed to sort options, not to push a procedure. If regenerative care is on the table, you will hear why, and what it would and would not be expected to do.",
      "If surgery or another specialist is the more appropriate path, that will be part of the written plan as well.",
    ],
    process,
    faqs: consultFaq,
    careLinks: [
      { href: "/care/joints-and-pain", label: "Joints and pain" },
      { href: "/treatments/prp", label: "PRP therapy" },
      { href: "/care/recovery", label: "Recovery" },
    ],
    keywords: ["rotator", "shoulder", "cuff"],
  },
  {
    slug: "meniscus-tear-treatment-nyc",
    title: "Meniscus Tear Evaluation in NYC | Regen Health Physicians",
    h1: "Meniscus tear concerns, reviewed in New York City.",
    description:
      "Physician-led evaluation for meniscus tear concerns in NYC. Learn how regenerative options may be discussed after a proper consult.",
    kicker: "Joints and pain",
    overview: [
      "A meniscus tear can follow a sport, a twist or gradual wear. People come to Regen Health Physicians in New York City to ask whether a regenerative approach has a role, or whether another kind of care is the better next step.",
      "PRP and other physician-directed options may be discussed after a review of your history and imaging. Those uses are not FDA-approved. Individual results vary, and no outcome is guaranteed. You leave with a written plan before you commit.",
    ],
    approachHeading: "How we evaluate the meniscus",
    approach: [
      "Not every meniscus tear is managed the same way. The physician looks at the type of tear, your symptoms and what has already been tried, then discusses options in plain language.",
      "If a regenerative plan is not appropriate, you will hear that clearly, including when a surgical or orthopedic opinion is the more responsible next step.",
    ],
    process,
    faqs: consultFaq,
    careLinks: [
      { href: "/care/joints-and-pain", label: "Joints and pain" },
      { href: "/conditions/knee-arthritis", label: "Knee arthritis" },
      { href: "/treatments/prp", label: "PRP therapy" },
    ],
    keywords: ["meniscus", "knee", "prp"],
  },
];

export const SEO_BY_SLUG = Object.fromEntries(SEO_LANDINGS.map((p) => [p.slug, p]));

export function allSeoSlugs(): string[] {
  return SEO_LANDINGS.map((p) => p.slug);
}
