import { ProductComparison } from "@/components/pricing/product-comparison";
import { lyaStartingPrice } from "@/lib/rates";
export const metadata = {
  title: "Tarifs et licences · Lya Connect, Lya Assist, Lya Pro & Vilar OS",
  description: lyaStartingPrice(true),
  alternates: {
    canonical: "/fr/pricing",
    languages: { "fr-CA": "/fr/pricing", "en-CA": "/pricing" },
  },
};
export default function Page() {
  return <ProductComparison fr />;
}
