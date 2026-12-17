import { Compare } from "@/components/growth/compare";

export const metadata = {
  title: "Compare Lya and Vilar OS",
  description: "Compare AI reception, maintenance coordination and building access control across eight providers and Vilar. Check intercom requirements and plan options.",
  alternates: {
    canonical: "/compare",
    languages: { "en-CA": "/compare", "fr-CA": "/fr/compare" },
  },
};

export default function Page() {
  return <Compare />;
}
