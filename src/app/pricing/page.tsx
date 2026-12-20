import { ProductComparison } from "@/components/pricing/product-comparison";
import { essentialsBase } from "@/components/essentials/model";
export const metadata = {
  title: "Pricing & licences · Lya AI, Vilar OS & Vilar Essentials",
  description: `Compare Lya AI and Vilar OS plans for buildings, or estimate Vilar Essentials for 1–25 rental units from ${essentialsBase.en} CAD a month.`,
  alternates: {
    canonical: "/pricing",
    languages: { "fr-CA": "/fr/pricing", "en-CA": "/pricing" },
  },
};
export default function Page() {
  return <ProductComparison />;
}
