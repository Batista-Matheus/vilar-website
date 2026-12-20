import { HomePage } from "@/components/home/home-page";

export const metadata = {
  title: "Lya for rental buildings | Leasing calls and repair requests",
  description:
    "Lya answers leasing questions by phone or chat and logs repair requests. Lya Pro helps building managers schedule visits and follow up with residents.",
  alternates: { canonical: "/", languages: { "en-CA": "/", "fr-CA": "/fr", "x-default": "/" } },
};
const identity = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://www.vilar.ca/#website",
      name: "Vilar",
      alternateName: "Vilar AI",
      url: "https://www.vilar.ca/",
      publisher: { "@id": "https://www.vilar.ca/#organization" },
    },
    {
      "@type": "Organization",
      "@id": "https://www.vilar.ca/#organization",
      name: "Vilar",
      legalName: "Vilar Technologies Inc.",
      url: "https://www.vilar.ca/",
      logo: "https://www.vilar.ca/vilar-icon.png",
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(identity) }} />
      <HomePage />
    </>
  );
}
