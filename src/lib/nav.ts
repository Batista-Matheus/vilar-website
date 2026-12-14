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
    href: "/openlobby",
    label: "OpenLobby Access",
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
