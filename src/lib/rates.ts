// Per-unit rates in CAD cents, minimums in CAD per building.
export const extras = [
  ["Turnovers & AI inspections", 75],
  ["Parking & lockers", 45],
  ["Ontario compliance & vendors", 60],
  ["Automations & insights", 65],
  ["Finance, ledger & ERP sync", 90],
  ["AI Phone Triage & OpenLobby", 145],
] as const;
export const tiers = [
  {
    name: "Core",
    rate: 195,
    min: 299,
    features:
      "Work orders, team inbox, resident app, translation, amenities and Lya chat.",
  },
  {
    name: "Essential",
    rate: 295,
    min: 399,
    features:
      "Everything in Core, plus unit turnovers, AI photo inspections, parking and lockers.",
  },
  {
    name: "Professional",
    rate: 395,
    min: 499,
    features:
      "Everything in Essential, plus Ontario compliance, vendor checks, automations and insights.",
  },
  {
    name: "Professional Plus",
    rate: 425,
    min: 499,
    features:
      "Everything in Professional, plus AI Phone Triage and the OpenLobby smart intercom.",
  },
  {
    name: "Complete",
    rate: 495,
    min: 649,
    features:
      "Everything in Professional Plus, including AI Phone Triage and OpenLobby, plus finance, ledger and ERP sync.",
  },
  {
    name: "Enterprise",
    rate: 695,
    min: 650,
    features:
      "Everything in Complete, plus custom integrations, portfolio controls and dedicated support.",
  },
] as const;
export const regular = (i: number) => [0, 0, 0, 445, 545, 0][i] || 0;
export const complete = tiers.findIndex((t) => t.name === "Complete");
export const enterprise = tiers.findIndex((t) => t.name === "Enterprise");
const included: number[][] = [
  [],
  [0, 1],
  [0, 1, 2, 3],
  [0, 1, 2, 3, 5],
  [0, 1, 2, 3, 4, 5],
];
export const matchingPlan = (picks: number[]) =>
  included.findIndex((modules) => picks.every((i) => modules.includes(i)));
export const money = (n: number) =>
  n.toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 2,
  });
export function total(units: number, tier: number, standard = false) {
  const { rate, min } = tiers[tier];
  return (
    Math.max(
      min * 100,
      (standard && regular(tier) ? regular(tier) : rate) * units,
    ) / 100
  );
}
export function modular(units: number, picks: number[]) {
  return (
    (Math.max(tiers[0].min * 100, tiers[0].rate * units) +
      units *
        extras.reduce(
          (sum, [, c], i) => sum + (picks.includes(i) ? c : 0),
          0,
        )) /
    100
  );
}
