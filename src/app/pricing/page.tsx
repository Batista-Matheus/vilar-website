import type { Metadata } from "next";
import { PricingPage } from "@/components/pricing/pricing-page";

export const metadata: Metadata = {
  alternates: {canonical:"/pricing"},
  title: "Subscriptions & Perpetual Licence",
  description:
    "Explore Vilar plans from CAD $1.95/unit/month or build by module. Professional Plus includes AI Phone Triage and Vilar Access intercom. Compare Permanent, Permanent Plus and Self-Hosting. Try it free for 60 days. Building minimums apply.",
};

export default function Page() {
  return <PricingPage />;
}
