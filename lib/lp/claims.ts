/**
 * Dr. Ajit Dhaliwal credential claims on the new /joint (20M MUSE) page.
 * Only items stated on regenhealthny.com are on by default. The rest come from the mockup and appear only on
 * public third-party profiles (his LinkedIn, regenmedacademy.com). Will confirmed the mockup wording ("from the team") on Dec 7 2026, so all flags are on. Set one to false to fall back to the site-sourced line.
 */
export const AJIT_CLAIM_FLAGS = {
  /** Mockup: "Hospital affiliation · Lenox Hill Hospital". LinkedIn lists Lenox Hill hospitalist Apr 2023–Mar 2024 (past). */
  lenoxHill: false,
  /** Mockup: "Former Chief Hospitalist, Adirondack Health". LinkedIn lists Hospitalist Physician (current), not Chief. */
  chiefHospitalist: false,
  /** Mockup: "MD, Royal College of Surgeons in Ireland". LinkedIn and regenmedacademy.com only. */
  rcsi: true,
  /** Mockup origin story (elbow ligament tear). LinkedIn "About" only. */
  elbowStory: true,
} as const;

type Card = { label: string; value: string };

export function ajitCredentialCards(flags: { [K in keyof typeof AJIT_CLAIM_FLAGS]: boolean } = AJIT_CLAIM_FLAGS): Card[] {
  const cards: Card[] = [];
  // Training only on this page. Check with Dr. Ajit Dhaliwal before adding other credentials.
  if (flags.chiefHospitalist) cards.push({ label: "Leadership", value: "Former Chief Hospitalist, Adirondack Health" });
  cards.push(
    flags.rcsi
      ? { label: "Training", value: "MD, Royal College of Surgeons in Ireland · MBA" }
      : { label: "Additional training", value: "MBA, Quantic School of Business and Technology" },
  );
  cards.push({ label: "Residency", value: "Internal medicine, Mount Sinai" });
  return cards;
}

/** Sourced line from /about ("A physician who was a patient first. That experience shaped how the practice works…"). */
export const SITE_STORY =
  "A physician who was a patient first. That experience shaped how the practice works: a physician evaluates every patient before treatment is planned, every plan is in writing, and patients hear plainly when another path, including surgery, is the better choice.";
export const MOCKUP_STORY =
  "After a ligament tear in his elbow, surgery and physical therapy didn't give Dr. Dhaliwal his arm back. Regenerative treatment did. That experience is why he founded RegenHealth Physicians, which he leads as CEO. Our Medical Director, Dr. Ravneet Dhaliwal, and our clinical team review and care for every patient.";

export function ajitStory(flags = AJIT_CLAIM_FLAGS): string {
  return flags.elbowStory ? MOCKUP_STORY : SITE_STORY;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function credentialsHtml(): string {
  const cards = ajitCredentialCards()
    .map(
      (c) =>
        `<div style="background: #FFFFFF; border-radius: 12px; padding: 18px"><p style="margin: 0 0 4px; font-size: 13px; color: #0F4A56; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase">${esc(c.label)}</p><p style="margin: 0; font-size: 16px; line-height: 1.45">${esc(c.value)}</p></div>`,
    )
    .join("");
  return `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px">${cards}</div>`;
}

export function storyHtml(): string {
  return `<p style="margin: 0 0 16px; font-size: 18px; line-height: 1.6; color: #3A3A3A">${esc(ajitStory())}</p>`;
}
