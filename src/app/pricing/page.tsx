import type { Metadata } from "next";
import { PricingPage } from "@/components/pricing/pricing-page";

export const metadata: Metadata = {
  title: "Pricing & 30-Day Pilot | Vilar",
  description:
    "Interactive portfolio unit calculator, Essential / Pro / Enterprise tiers, and a 30-day free pilot with Yardi import and Canadian billing.",
};

export default function Page() {
  return <PricingPage />;
}
