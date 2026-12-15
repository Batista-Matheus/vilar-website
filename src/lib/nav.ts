/** Site information architecture: one source for the header, mobile drawer and footer. */

export type NavItem = {
  href: string;
  label: string;
  description: string;
  badge?: string;
};

/** Product tools, grouped under the "Product" menu, listed A→Z. Keep an even count so both columns line up. */
export const productNav: NavItem[] = ([
  {
    href: "/ai-triage",
    label: "AI Triage",
    description: "Calls and requests sorted into emergencies and next-day work.",
    badge: "New",
  },
  {
    href: "/vilar-access",
    label: "Vilar Access",
    description: "Courier PINs, guest passes and tour access at the front door.",
  },
  {
    href: "/compliance",
    label: "Ontario Compliance",
    description: "Fire Code, TSSA, RTA notices and the vendor gate.",
  },
  {
    href: "/parking-lockers",
    label: "Parking & Lockers",
    description: "Every stall and locker on the floor plan, plus plate lookup.",
    badge: "New",
  },
  {
    href: "/finance",
    label: "Rent & Ledger",
    description: "Rent roll, payments and arrears — with or without an ERP.",
  },
  {
    href: "/residents",
    label: "Resident App",
    description: "Requests, access, parcels and bookings for residents.",
  },
  {
    href: "/turnovers",
    label: "Turnovers",
    description: "From notice to ready for move-in, with the rent at risk in view.",
    badge: "New",
  },
  {
    href: "/vendors",
    label: "Vendors & Contractors",
    description: "Insurance and WSIB checks, job links, check-in and invoice audit.",
    badge: "New",
  },
] satisfies NavItem[]).sort((a, b) =>
  a.label.localeCompare(b.label, "en", { sensitivity: "base" }),
);

/** Top-level link shown before the Product menu. */
export const leadingNav: { href: string; label: string }[] = [
  { href: "/platform", label: "Platform" },
];

/** Top-level links shown after the Product menu. */
export const primaryNav: { href: string; label: string }[] = [
  { href: "/automations", label: "Automations" },
  { href: "/ask-lya", label: "Ask Lya" },
  { href: "/pricing", label: "Pricing" },
  { href: "/compare", label: "Compare" },
];

export const isProductPath = (pathname: string) =>
  productNav.some((item) => item.href === pathname);

const frenchLabels:Record<string,string>={
 "/platform":"Plateforme", "/automations":"Automatisation", "/ask-lya":"Parler à Lya",
 "/pricing":"Tarifs", "/compare":"Comparer", "/ai-triage":"Triage par IA", "/vilar-access":"Vilar Access",
 "/compliance":"Conformité en Ontario", "/parking-lockers":"Stationnement et casiers",
 "/finance":"Loyers et registre", "/residents":"Appli des résidents", "/turnovers":"Remise en état",
 "/vendors":"Fournisseurs et entrepreneurs", "/about":"À propos", "/pilot":"Essai de 60 jours",
 "/pricing/#licence":"Licence perpétuelle", "/demo":"Démo interactive", "/privacy":"Confidentialité",
 "/terms":"Conditions", "/security":"Sécurité", "mailto:support@vilar.ca":"Nous joindre"
};
const frenchDescriptions:Record<string,string>={
 "/ai-triage":"Repérez les urgences et répartissez les demandes.",
 "/vilar-access":"Créez des accès temporaires pour les livraisons et les visites.",
 "/compliance":"Suivez les avis, les inspections et les attestations.",
 "/parking-lockers":"Trouvez une place, un casier ou une plaque.",
 "/finance":"Suivez les paiements et les arriérés, avec ou sans ERP.",
 "/residents":"Demandes, accès, colis et réservations.",
 "/turnovers":"Préparez le logement et suivez les loyers à risque.",
 "/vendors":"Vérifiez les assurances, les visites et les factures."
};
export function navLabel(path:string,label:string,fr:boolean){
 return fr ? frenchLabels[path]||label : label;
}
export function navDescription(item:NavItem,fr:boolean){
 return fr ? frenchDescriptions[item.href] : item.description;
}
