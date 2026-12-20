import { essentialsBase } from "@/components/essentials/model";
import { Landing } from "@/components/essentials/landing";
export const metadata = {
  title: "Vilar Essentials pour propriétaires indépendants",
  description:
    `Suivez les loyers, les travaux et les messages de 1 à 25 logements dès ${essentialsBase.fr} CA par mois.`,
  alternates: {
    canonical: "/fr/landlords",
    languages: { "en-CA": "/landlords", "fr-CA": "/fr/landlords" },
  },
};
export default function Page() {
  return <Landing fr />;
}
