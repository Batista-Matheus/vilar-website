import { HomePage } from "@/components/home/home-page";
export const metadata = {
  title: "Lya pour les immeubles locatifs | Location et entretien",
  description:
    "Lya répond aux questions de location par téléphone ou clavardage et consigne les demandes d’entretien. Lya Pro aide les gestionnaires à planifier les visites et à faire le suivi auprès des locataires.",
  alternates: { canonical: "/fr", languages: { "en-CA": "/", "fr-CA": "/fr", "x-default": "/" } },
};
export default function Page() {
  return <HomePage fr />;
}
