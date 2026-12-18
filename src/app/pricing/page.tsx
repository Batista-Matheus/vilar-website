import { ProductComparison } from "@/components/pricing/product-comparison";
export const metadata = {
  title: "Pricing & licences · Lya, Lya Pro & Vilar OS",
  description:
    "Compare Lya, Lya Pro and Vilar OS from CAD $1.79 per unit per month ($49 minimum per building). Compare monthly and annual costs and explore perpetual licensing.",
  alternates: {
    canonical: "/pricing",
    languages: { "fr-CA": "/fr/pricing", "en-CA": "/pricing" },
  },
};
export default function Page() {
  return <ProductComparison />;
}
