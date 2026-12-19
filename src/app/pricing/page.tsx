import { ProductComparison } from "@/components/pricing/product-comparison";
import { lyaStartingPrice } from "@/lib/rates";
export const metadata = {
  title: "Pricing & licences · Lya Connect, Lya Assist, Lya Pro & Vilar OS",
  description: lyaStartingPrice(),
  alternates: {
    canonical: "/pricing",
    languages: { "fr-CA": "/fr/pricing", "en-CA": "/pricing" },
  },
};
export default function Page() {
  return <ProductComparison />;
}
