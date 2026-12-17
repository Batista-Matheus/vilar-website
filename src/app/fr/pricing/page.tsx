import { ProductComparison } from "@/components/pricing/product-comparison";
export const metadata = {
  title: "Tarifs et licences · Lya, Lya Pro & Vilar OS",
  description:
    "Comparez les abonnements à partir de 1,49 $ CA par logement par mois et les licences perpétuelles.",
  alternates: {
    canonical: "/fr/pricing",
    languages: { "fr-CA": "/fr/pricing", "en-CA": "/pricing" },
  },
};
export default function Page() {
  return <ProductComparison fr />;
}
