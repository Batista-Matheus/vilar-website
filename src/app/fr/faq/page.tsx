import { FAQ } from "@/components/growth/faq";

export const metadata = {
  title: "Foire aux questions",
  description: "Découvrez l’essai gratuit de 30 jours, les tarifs de Vilar, la gestion des demandes et l’hébergement au Canada.",
  alternates: {canonical:"/fr/faq", languages:{"en-CA":"/faq","fr-CA":"/fr/faq"}},
};
export default function Page() { return <FAQ fr />; }

