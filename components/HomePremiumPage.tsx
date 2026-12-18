import ClientEnhancements from "@/components/ClientEnhancements";
import PremiumHero from "@/components/PremiumHero";
import TrustStatsBand from "@/components/TrustStatsBand";
import PartnersBand from "@/components/PartnersBand";
import { splitHomeHtml, type PremiumKey } from "@/lib/heroVariants";

export default function HomePremiumPage({ variant }: { variant: PremiumKey }) {
  const { before, after } = splitHomeHtml();
  return (
    <div className={`hero-premium-page hero-premium-page-${variant}`}>
      <div className="artifact-root" dangerouslySetInnerHTML={{ __html: before }} />
      <PremiumHero variant={variant} />
      <TrustStatsBand />
      <div className="artifact-root home-below" dangerouslySetInnerHTML={{ __html: after }} />
      <PartnersBand />
      <ClientEnhancements />
    </div>
  );
}
