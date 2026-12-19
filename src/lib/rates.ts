// CAD cents per building. Preserve the original tier indices for saved estimates.
export const channels = [
  { id: "chat", en: "Chat only", fr: "Clavardage", cents: 7700 },
  { id: "voice", en: "Voice only", fr: "Téléphone", cents: 9700 },
  { id: "both", en: "Chat + Voice", fr: "Clavardage + voix", cents: 13700 },
] as const;
export type Channel = (typeof channels)[number]["id"];
export const connectSaving = channels[0].cents + channels[1].cents - channels[2].cents;
export function connectOption(id: Channel) {
  return channels.find((c) => c.id === id)!;
}
export const tiers = [
  {
    name: "Lya Assist",
    path: "/lya-assist",
    rate: 200,
    min: 24700,
    included: 100,
    features: "Add maintenance intake, urgent handoffs and two-way updates to Chat + Voice.",
    fr: "Ajoutez les demandes d’entretien, le transfert des urgences et le suivi aux deux canaux de Connect.",
  },
  {
    name: "Lya Pro",
    path: "/automations",
    rate: 350,
    min: 32700,
    included: 100,
    features:
      "Get everything in Assist, plus the Resident App, vendor scheduling, approvals and repair follow-up.",
    fr: "Tout Assist, avec l’appli des résidents, la coordination des fournisseurs, les approbations et le suivi des travaux.",
  },
  {
    name: "Vilar OS",
    path: "/platform",
    rate: 500,
    min: 44700,
    included: 100,
    features:
      "Bring Lya Pro, all four building modules and Head Office reporting together across your portfolio.",
    fr: "Réunissez Lya Pro, les quatre modules et les rapports du siège social pour tout le parc.",
  },
  {
    name: "Lya Connect",
    path: "/lya-connect",
    rate: 0,
    min: channels[0].cents,
    included: 0,
    features:
      "Answer leasing and resident questions on your website, by phone or both. Offer tours and requested callbacks.",
    fr: "Répondez aux questions des candidats et des locataires en ligne ou par téléphone. Proposez des visites et des rappels sur demande.",
  },
] as const;
export const planOrder = [3, 0, 1, 2] as const;
export const extras = [
  ["Turnovers", 85, "Remise en état"],
  ["Compliance", 60, "Conformité"],
  ["Vilar Access", 105, "Vilar Access"],
  ["Parking & Lockers", 45, "Stationnement et casiers"],
] as const;
export const enterprise = tiers.length;
export const money = (amount: number) =>
  amount.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
export const subscriptionMonths = 10;
export function eligible(units: number, tier: number) {
  const plan = tiers[tier];
  return !!plan && Number.isSafeInteger(units) && units > 0;
}
export function bill(
  units: number,
  tier: number,
  extraPerUnit = 0,
  annual = false,
  channel: Channel = "chat",
) {
  if (!eligible(units, tier)) throw new RangeError("Unit count outside plan coverage");
  const { min, rate, included } = tiers[tier];
  const monthly =
    tier === 3
      ? connectOption(channel).cents
      : min + Math.max(0, units - included) * rate + units * extraPerUnit;
  return monthly * (annual ? subscriptionMonths : 1);
}
export const total = (units: number, tier: number, annual = false, channel: Channel = "chat") =>
  bill(units, tier, 0, annual, channel) / 100;
export function modular(units: number, picks: number[], annual = false) {
  const cents = extras.reduce(
    (sum, [, rate], index) => sum + (picks.includes(index) ? rate : 0),
    0,
  );
  return bill(units, 1, cents, annual) / 100;
}
export function allowance(i: number, fr = false, annual = false) {
  if (i === 3)
    return fr
      ? "Prix fixe par immeuble selon le canal. Volumes précisés au devis."
      : "Flat rate per building by channel. Usage limits confirmed in your quote.";
  const { included, rate } = tiers[i];
  const add = ((rate * (annual ? subscriptionMonths : 1)) / 100).toFixed(2);
  return fr
    ? included +
        " logements inclus, puis " +
        add.replace(".", ",") +
        " $ par logement de plus par " +
        (annual ? "an" : "mois") +
        "."
    : included +
        " units included, then $" +
        add +
        " per extra unit per " +
        (annual ? "year" : "month") +
        ".";
}
export function lyaStartingPrice(fr = false) {
  const [chat, voice, both] = channels.map((c) => c.cents / 100);
  return fr
    ? "Lya Connect par immeuble par mois en dollars canadiens. Clavardage à " +
        chat +
        " $, téléphone à " +
        voice +
        " $ ou les deux à " +
        both +
        " $."
    : "Lya Connect per building per month in CAD. Website chat is $" +
        chat +
        ", voice is $" +
        voice +
        " or get both for $" +
        both +
        ".";
}
export function billingTerms(fr = false) {
  return fr
    ? "Connect est facturé par canal et par immeuble. Les autres forfaits incluent 100 logements par immeuble. Les options de Pro s’appliquent à tous les logements. Payez 10 mois pour 12 en paiement annuel, options comprises."
    : "Connect is priced by channel per building. Other plans include 100 units per building. Pro add-ons apply to every unit. Prepay for 12 months at the price of 10, including add-ons.";
}
