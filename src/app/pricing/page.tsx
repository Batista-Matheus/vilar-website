import type { Metadata } from "next";
import { PricingPage } from "@/components/pricing/pricing-page";

export const metadata: Metadata = {
  title: "Pricing & 30-Day Pilot | Vilar",
  description:
    "CAD pricing for Canadian multifamily: AI Operations from $5.45/unit, Enterprise + Voice from $6.95, and Portfolio from $3.95 — with interactive ROI estimate and a 30-day pilot.",
};

export default function Page() {
  return <PricingPage />;
}
