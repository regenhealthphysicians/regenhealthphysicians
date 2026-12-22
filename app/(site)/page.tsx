import type { Metadata } from "next";
import HomeUpgradePage from "@/components/home-upgrade/HomeUpgradePage";
import { routeMetadata } from "@/lib/metadata";

export const metadata: Metadata = routeMetadata("/");

export default function Page() {
  return <HomeUpgradePage />;
}
