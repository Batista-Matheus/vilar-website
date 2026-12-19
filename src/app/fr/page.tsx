import { HomePage } from "@/components/home/home-page";
export const metadata = {
  title: "Lya, votre employée IA en gestion locative",
  description:
    "Découvrez Lya Connect, Lya Assist, Lya Pro et Vilar OS. Essayez Lya gratuitement pendant 30 jours dans un immeuble au Canada.",
  alternates: { canonical: "/fr", languages: { "en-CA": "/", "fr-CA": "/fr", "x-default": "/" } },
};
export default function Page() {
  return <HomePage fr />;
}
