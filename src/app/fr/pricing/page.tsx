import { ProductComparison } from "@/components/pricing/product-comparison";
import { essentialsBase } from "@/components/essentials/model";
export const metadata = {
  title: "Tarifs et licences · Lya AI, Vilar OS et Vilar Essentials",
  description: `Comparez Lya AI et Vilar OS pour vos immeubles ou estimez Vilar Essentials pour 1 à 25 logements dès ${essentialsBase.fr} CA par mois.`,
  alternates: {
    canonical: "/fr/pricing",
    languages: { "fr-CA": "/fr/pricing", "en-CA": "/pricing" },
  },
};
export default function Page() {
  return <ProductComparison fr />;
}
