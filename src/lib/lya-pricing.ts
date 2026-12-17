import { tiers, extras } from "./rates";

// The sales guide, product pages and quotes use the same CAD cents as billing estimates.
export const monthlyCents = tiers.map(({rate}) => rate);
const slugs = ["turnovers", "compliance", "vilar-access", "parking-lockers"] as const;
export const moduleRates = extras.map(([en, cents, fr], index) => ({
  slug: slugs[index], en, topic: en, cents, fr,
}));

export function cad(cents: number, fr = false) {
  const value = (cents / 100).toLocaleString(fr ? "fr-CA" : "en-CA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return fr ? value + " $ CA" : "CAD $" + value;
}
export function estimate(product: number, units = 1, fr = false) {
  return cad(monthlyCents[product] * units, fr);
}
export function subscription(plan: number, selected: string[]) {
  const extras = moduleRates.filter(
    (m) => plan === 1 && selected.includes(m.slug),
  );
  const extraCents = extras.reduce((n, m) => n + m.cents, 0);
  return { extras, extraCents, rate: monthlyCents[plan] + extraCents };
}
export function availability(cents: number, fr = false) {
  return fr
    ? "Lya Pro + " +
        cad(cents, true) +
        " par logement par mois · Inclus avec Vilar OS"
    : "Lya Pro + " + cad(cents) + " per unit per month · Included in Vilar OS";
}
