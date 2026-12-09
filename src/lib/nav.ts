/** Site information architecture: one source for the header, mobile drawer and footer. */

export type NavItem = {
  href: string;
  label: string;
  description: string;
  badge?: string;
};

/** Product modules, grouped under the "Product" menu, listed A→Z. */
export const productNav: NavItem[] = ([
  {
    href: "/platform",
    label: "Platform",
    description: "Head Office, Manager OS and the Resident App on one record.",
  },
  {
    href: "/finance",
    label: "Rent & Ledger",
    description: "Rent roll, payments and arrears — with or without an ERP.",
  },
  {
    href: "/openlobby",
    label: "OpenLobby Access",
    description: "Courier PINs, guest passes and tour access at the front door.",
    badge: "New",
  },
  {
    href: "/automations",
    label: "Automations",
    description: "Triage, turnovers and notices that run on their own.",
  },
  {
    href: "/compliance",
    label: "Ontario Compliance",
    description: "Fire Code, TSSA, RTA notices and the vendor gate.",
  },
  {
    href: "/residents",
    label: "Resident App",
    description: "Requests, access, parcels and bookings for residents.",
  },
] satisfies NavItem[]).sort((a, b) =>
  a.label.localeCompare(b.label, "en", { sensitivity: "base" }),
);

/** Top-level links shown next to the Product menu. */
export const primaryNav: { href: string; label: string }[] = [
  { href: "/ask-lya", label: "Ask Lya" },
  { href: "/pricing", label: "Pricing" },
];

export const isProductPath = (pathname: string) =>
  productNav.some((item) => item.href === pathname);
