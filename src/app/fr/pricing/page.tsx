import { ProductComparison } from "@/components/pricing/product-comparison";
export const metadata = {
  title: "Tarifs et licences · Lya, Lya Pro & Vilar OS",
  description:
    "Comparez les abonnements à partir de 1,79 $ CA par logement par mois (minimum de 49 $ par immeuble) et les licences perpétuelles.",
  alternates: {
    canonical: "/fr/pricing",
    languages: { "fr-CA": "/fr/pricing", "en-CA": "/pricing" },
  },
};
export default function Page() {
  return <ProductComparison fr />;
}
