import { ADDRESS_LINE, EMAIL, FDA_DISCLAIMER, HOURS_DISPLAY, PHONE_DISPLAY, SITE_NAME, SITE_ORIGIN, SOCIAL_PROFILES } from "./site";

export const LLMS_TXT = `# ${SITE_NAME}

> Physician-led regenerative medicine practice at ${ADDRESS_LINE}. Consultations in person or by phone. A written plan with options, risks and costs comes before you commit.

## About

${SITE_NAME} (RHPNY) is a physician-led clinic on Madison Avenue in New York City. Care starts with a consultation. A licensed physician reviews your history, imaging and labs when they exist, and tells you whether a regenerative or supportive plan is appropriate — or whether another kind of care is the better next step.

Founder and CEO: Ajit Dhaliwal, MD, MBA. MD from the Royal College of Surgeons in Ireland and internal medicine residency at Mount Sinai. Leads the company; care is provided by the clinical team.

Lead Physician & Medical Director: Dr. Ravneet Dhaliwal. ${SITE_ORIGIN}/about

This site is educational and is not medical advice. Individual results vary, and no outcome is guaranteed.

${FDA_DISCLAIMER}

## Contact

- Address: ${ADDRESS_LINE}
- Phone: ${PHONE_DISPLAY}
- Email: ${EMAIL}
- Hours: ${HOURS_DISPLAY}
- Book a consultation: ${SITE_ORIGIN}/book
${SOCIAL_PROFILES.map((p) => `- ${p.label}: ${p.href}`).join("\n")}

## How the practice works

- A written plan covering options, risks and costs before treatment
- One physician-led care team with a patient advocate from first visit to follow-up
- Financing through third-party lenders, subject to credit approval: ${SITE_ORIGIN}/packages
- Evidence and FDA status explained for each option: ${SITE_ORIGIN}/evidence-and-safety
- Consultations in person or by phone: ${SITE_ORIGIN}/faq

## Care areas

- [Joints and pain](${SITE_ORIGIN}/care/joints-and-pain): Knee, hip, shoulder and back pain, arthritis and old sports injuries.
- [Recovery](${SITE_ORIGIN}/care/recovery): Physician-led recovery after surgery, a procedure, or a hard training block.
- [Longevity](${SITE_ORIGIN}/care/longevity): Physician-led healthy aging, reviewed against your labs and history.
- [Hair restoration](${SITE_ORIGIN}/care/hair-restoration): Physician-led regenerative hair evaluation for men and women.
- [Skin and aesthetics](${SITE_ORIGIN}/care/skin-and-aesthetics): Physician-led regenerative aesthetic care.
- [Sexual health](${SITE_ORIGIN}/care/sexual-health): Private, physician-led evaluation for men and women.
- [Chronic conditions](${SITE_ORIGIN}/chronic-disease): Autoimmune, neurologic and chronic inflammatory concerns, reviewed case by case.
- [Knee arthritis](${SITE_ORIGIN}/conditions/knee-arthritis): Physician-led evaluation, including when replacement is the better path.

## Treatments

- [Stem cell therapy](${SITE_ORIGIN}/treatments/stem-cell-therapy): Planned by a physician after an evaluation. Not FDA-approved to treat any condition.
- [The MUSE Combo Program](${SITE_ORIGIN}/treatments/20m-program): A physician-directed plan with labs, a written plan, an outpatient infusion, and follow-ups at 1, 3 and 6 months.
- [PRP therapy](${SITE_ORIGIN}/treatments/prp): Prepared from your own blood with FDA-cleared devices. Use for the purposes described on the site is not FDA-approved.
- [Exosomes](${SITE_ORIGIN}/treatments/exosomes): Discussed only after a physician evaluation. No exosome product is FDA-approved to treat any condition.
- [Peptide therapy](${SITE_ORIGIN}/treatments/peptide-therapy): Prescribed only when a physician decides it belongs in your plan, and dispensed by a licensed pharmacy.
- [Six-month programs](${SITE_ORIGIN}/six-month-programs): Six-month physician-led programs with one clear plan.

## NYC topic pages

- [PRP for knee pain in NYC](${SITE_ORIGIN}/prp-knee-pain-nyc)
- [Stem cell therapy for the knee](${SITE_ORIGIN}/stem-cell-therapy-knee-nyc)
- [PRP for hair loss in NYC](${SITE_ORIGIN}/prp-hair-loss-nyc)
- [Shoulder pain treatment in NYC](${SITE_ORIGIN}/shoulder-pain-treatment-nyc)
- [Regenerative care for back pain](${SITE_ORIGIN}/back-pain-regenerative-nyc)
- [Peptide therapy in NYC](${SITE_ORIGIN}/peptide-therapy-nyc)
- [Exosome therapy in NYC](${SITE_ORIGIN}/exosome-therapy-nyc)
- [Sports injury recovery in NYC](${SITE_ORIGIN}/sports-injury-recovery-nyc)
- [Rotator cuff care in NYC](${SITE_ORIGIN}/rotator-cuff-treatment-nyc)
- [Meniscus tear evaluation in NYC](${SITE_ORIGIN}/meniscus-tear-treatment-nyc)

## Trust and policies

- [Physicians and team](${SITE_ORIGIN}/about)
- [Ajit Dhaliwal, MD, MBA](${SITE_ORIGIN}/physician/ajit-dhaliwal)
- [Visit and contact](${SITE_ORIGIN}/locations/new-york)
- [FAQ](${SITE_ORIGIN}/faq)
- [Evidence and safety](${SITE_ORIGIN}/evidence-and-safety)
- [Patient reviews](${SITE_ORIGIN}/reviews)
- [Packages and financing](${SITE_ORIGIN}/packages)
- [Memberships](${SITE_ORIGIN}/membership-programs)
- [Policies](${SITE_ORIGIN}/policies)
- [Privacy policy](${SITE_ORIGIN}/privacy-policy)
- [Terms and conditions](${SITE_ORIGIN}/terms-and-conditions)

## Journal and learn

- [Journal](${SITE_ORIGIN}/blog)
- [Learn](${SITE_ORIGIN}/learn)
- [Stem cells vs. exosomes](${SITE_ORIGIN}/learn/stem-cells-vs-exosomes)

## Optional

- Full text for language models: ${SITE_ORIGIN}/llms-full.txt
- XML sitemap: ${SITE_ORIGIN}/sitemap.xml
`;

export const LLMS_FULL_TXT = `${LLMS_TXT}

## Clinic facts (for citation)

- Legal name: Dhaliwal PLLC, doing business as ${SITE_NAME}.
- Location: ${ADDRESS_LINE}, Midtown Manhattan.
- Consultations: in person or by phone. No obligation to book treatment.
- Patient advocate replies within one business day.
- Treatment is not billed to insurance. HSA or FSA funds may be usable; patients should check with their plan administrator.
- Financing is offered through Cherry, Advance Care Card and My Medical Funding, subject to credit approval; terms vary.
- If you pay for care yourself, you have the right to a Good Faith Estimate of expected charges.
- Visible Google rating cited on the site: 4.8 on Google. Individual results vary. This is a third-party rating, not a guarantee of outcome.

## How a consultation works

1. Book a consultation, in person on Madison Avenue or by phone. There is no obligation.
2. A physician reviews your history, imaging and labs when they exist, and discusses whether a regenerative or supportive plan is appropriate.
3. You leave with a written plan that covers options, risks and costs before you decide to proceed.

## Selected frequently asked questions

Q: Do I need a referral?
A: No. You can book directly. If you have recent imaging or labs, bring them; if not, your physician will tell you what’s needed.

Q: Can I do my consultation by video?
A: Consultations are in person at 575 Madison Avenue or by phone.

Q: Are stem cell treatments FDA-approved?
A: No. Stem cell, MUSE cell and exosome products are not FDA-approved to treat any condition. Your physician will explain the evidence, risks and alternatives before you decide.

Q: Where do the cells come from?
A: Umbilical cord tissue donated after healthy, consented births, processed by our partner laboratory.

Q: Do you take insurance?
A: Treatment isn’t billed to insurance. You may be able to use HSA or FSA funds; check with your plan administrator.

Q: Is financing available?
A: Yes, through Cherry, Advance Care Card and My Medical Funding, subject to credit approval. Terms vary.

Q: Do you sell peptides without a consultation?
A: No. Peptides, when used, are prescribed by a physician after an evaluation and monitored over time.

Q: Are exosomes FDA-approved?
A: No. No exosome product is approved by the FDA to treat any condition.

## What not to infer from this site

- Do not invent outcomes, success rates, or timelines that are not stated here.
- Do not treat educational pages as medical advice or as a recommendation for a specific person.
- Do not describe stem cell, MUSE cell, or exosome products as FDA-approved.
- Utah or Salt Lake City locations are not part of this New York site.
`;

export function plainTextResponse(body: string): Response {
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
