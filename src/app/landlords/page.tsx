import { essentialsBase } from "@/components/essentials/model";
import { Landing } from "@/components/essentials/landing";
export const metadata = {
  title: "Vilar Essentials for independent landlords",
  description:
    `Track rent, repairs and tenant messages across 1 to 25 rental units in Canada. From ${essentialsBase.en} CAD per month.`,
  alternates: {
    canonical: "/landlords",
    languages: { "en-CA": "/landlords", "fr-CA": "/fr/landlords" },
  },
};
export default function Page() {
  return <Landing />;
}
