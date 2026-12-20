/** Site information architecture: one source for the header, mobile drawer and footer. */

export type NavItem = {
  href: string;
  label: string;
  description: string;
  badge?: string;
};

/** Vilar tools, grouped under the "Tools" menu, listed A→Z.  */
export const productNav: NavItem[] = (
  [
    {
      href: "/landlords#rent-ledger",
      label: "Rent & Ledger",
      description: "Track partial payments, balances and receipts in Essentials.",
    },
    {
      href: "/platform#work-orders",
      label: "Work Orders",
      description: "Assign repairs and follow progress through completion.",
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
    },
    {
      href: "/residents",
      label: "Resident App",
      description: "Requests, access, parcels and bookings for residents.",
    },
    {
      href: "/turnovers",
      label: "Unit Turnovers",
      description: "From notice to ready for move-in, with the rent at risk in view.",
    },
    {
      href: "/vendors",
      label: "Vendors & Contractors",
      description: "Insurance and WSIB checks, job links, check-in and invoice audit.",
    },
  ] satisfies NavItem[]
).sort((a, b) => a.label.localeCompare(b.label, "en", { sensitivity: "base" }));

/** Direct links for Lya and the two Vilar platforms. */
export const leadingNav: { href: string; label: string; badge?: string }[] = [
  { href: "/ask-lya", label: "Meet Lya" },
  { href: "/platform", label: "Vilar OS" },
  { href: "/landlords", label: "Vilar Essentials", badge: "New" },
];
export const solutionNav: NavItem[] = [
  {
    href: "/lya-connect",
    label: "Lya Connect",
    description: "Answer leasing and building questions by chat or phone.",
  },
  {
    href: "/lya-assist",
    label: "Lya Assist",
    description: "Open maintenance tickets and route urgent calls.",
  },
  {
    href: "/automations",
    label: "Lya Pro",
    badge: "Featured",
    description: "Schedule repairs, get approvals and follow up.",
  },
  {
    href: "/ai-triage",
    label: "AI Triage",
    description: "Calls and requests sorted into emergencies and next-day work.",
  },
  {
    href: "/ask-lya#phone-routing",
    label: "Phone & routing",
    description: "Choose who answers and try a private transfer with Lya.",
  },
];
export const primaryNav: { href: string; label: string }[] = [
  { href: "/pricing", label: "Pricing" },
];

export const isProductPath = (pathname: string) =>
  productNav.some((item) => item.href === pathname);

const frenchLabels: Record<string, string> = {
  "/landlords#rent-ledger": "Loyers et registre",
  "/platform#work-orders": "Bons de travail",
  "/ask-lya#phone-routing": "Acheminement des appels",
  "/platform": "Vilar OS",
  "/automations": "Lya Pro",
  "/ask-lya": "Découvrir Lya",
  "/pricing": "Tarifs",
  "/ai-triage": "Triage par IA",
  "/vilar-access": "Vilar Access",
  "/compliance": "Conformité en Ontario",
  "/parking-lockers": "Stationnement et casiers",
  "/finance": "Rappels de loyer",
  "/residents": "Appli des résidents",
  "/turnovers": "Remise en état",
  "/vendors": "Fournisseurs et entrepreneurs",
  "/about": "À propos",
  "/pilot": "Essai de 30 jours",
  "/pricing#licence": "Licence perpétuelle",
  "/demo": "Démo interactive",
  "/privacy": "Confidentialité",
  "/terms": "Conditions",
  "/security": "Sécurité",
  "mailto:support@vilar.ca": "Nous joindre",
};
const frenchDescriptions: Record<string, string> = {
  "/landlords#rent-ledger":
    "Suivez les paiements partiels, les soldes et les reçus dans Essentials.",
  "/platform#work-orders": "Attribuez les réparations et suivez leur avancement.",
  "/landlords": "Gérez les loyers, les travaux et les messages de 1 à 25 logements.",
  "/lya-connect": "Répondez aux questions en ligne ou par téléphone.",
  "/lya-assist": "Créez des demandes d’entretien et transférez les urgences.",
  "/automations": "Planifiez les travaux, les approbations et le suivi.",
  "/platform": "Gérez les immeubles, les modules et les rapports du parc.",
  "/ask-lya#phone-routing": "Choisissez qui répond et testez un transfert en privé avec Lya.",
  "/ai-triage": "Repérez les urgences et répartissez les demandes.",
  "/vilar-access": "Créez des accès temporaires pour les livraisons et les visites.",
  "/compliance": "Suivez les avis, les inspections et les attestations.",
  "/parking-lockers": "Trouvez une place, un casier ou une plaque.",
  "/finance": "Lya envoie des rappels et transmet les propositions au gestionnaire.",
  "/residents": "Demandes, accès, colis et réservations.",
  "/turnovers": "Préparez le logement et suivez les loyers à risque.",
  "/vendors": "Vérifiez les assurances, les visites et les factures.",
};
export function navLabel(path: string, label: string, fr: boolean) {
  return fr ? frenchLabels[path] || label : label;
}
export function navDescription(item: NavItem, fr: boolean) {
  return fr ? frenchDescriptions[item.href] : item.description;
}
