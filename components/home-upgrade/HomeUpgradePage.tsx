import ClientEnhancements from "@/components/ClientEnhancements";
import PartnersBand from "@/components/PartnersBand";
import { splitHomeUpgrade } from "@/lib/homeUpgradeSplit";
import HomeHero from "./HomeHero";
import HomeJourney from "./HomeJourney";
import HomeLiving from "./HomeLiving";
import HomePhysicianTrust from "./HomePhysicianTrust";
import "../../app/home-upgrade.css";

export default function HomeUpgradePage() {
  const { before, afterHero, afterJourney, afterPhysician, footer } = splitHomeUpgrade();
  return (
    <div className="hero-premium-page hero-premium-page-f home-upgrade">
      <div className="artifact-root" dangerouslySetInnerHTML={{ __html: before }} />
      <HomeHero />
      <div className="artifact-root" dangerouslySetInnerHTML={{ __html: afterHero }} />
      <HomeJourney />
      <HomeLiving />
      <div className="artifact-root" dangerouslySetInnerHTML={{ __html: afterJourney }} />
      <HomePhysicianTrust />
      <div className="artifact-root" dangerouslySetInnerHTML={{ __html: afterPhysician }} />
      <PartnersBand />
      <div className="artifact-root" dangerouslySetInnerHTML={{ __html: footer }} />
      <ClientEnhancements />
    </div>
  );
}
