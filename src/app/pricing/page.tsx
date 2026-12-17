import type { Metadata } from "next";
import { PricingPage } from "@/components/pricing/pricing-page";

export const metadata: Metadata = {
  alternates: {canonical:"/pricing"},
  title: "Subscriptions & Perpetual Licence",
  description:
    "Compare Lya, Lya Pro and Vilar OS from CAD $1.49 per unit per month. Estimate Permanent, Permanent Pro and Self-Hosting costs for one building. Try a 30-day pilot.",
};

export default function Page() {
  return <PricingPage />;
}
