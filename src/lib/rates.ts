// CAD cents per building. Preserve the original tier indices for saved estimates.
export const connectUnits = 100;
const chatPerUnit = 5, minutesPerUnit = 1.5;
export const channels = [
  { id: "chat", en: "Chat only", fr: "Clavardage", cents: 6700, rate: 20 },
  { id: "voice", en: "Voice only", fr: "Téléphone", cents: 9700, rate: 30 },
  { id: "both", en: "Chat + Voice", fr: "Clavardage + voix", cents: 11700, rate: 40 },
] as const;
export type Channel = (typeof channels)[number]["id"];
export function connectSaving(units: number, annual = false) {
  return bill(units, 3, 0, annual, "chat") + bill(units, 3, 0, annual, "voice")
    - bill(units, 3, 0, annual, "both");
}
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
    perUnit: { minutes: 1.5, sms: 12 },
    features: "Add maintenance intake, urgent handoffs and two-way updates to Chat + Voice.",
    fr: "Ajoutez les demandes d’entretien, le transfert des urgences et le suivi aux deux canaux de Connect.",
  },
  {
    name: "Lya Pro",
    path: "/automations",
    rate: 350,
    min: 29700,
    included: 100,
    perUnit: { minutes: 2.5, sms: 15 },
    features:
      "Get everything in Assist, plus the Resident App, vendor scheduling, approvals and repair follow-up.",
    fr: "Tout Assist, avec l’appli des résidents, la coordination des fournisseurs, les approbations et le suivi des travaux.",
  },
  {
    name: "Vilar OS",
    path: "/platform",
    rate: 500,
    min: 39700,
    included: 100,
    perUnit: { minutes: 3.5, sms: 18 },
    features:
      "Bring Lya Pro, all four building modules and Head Office reporting together across your portfolio.",
    fr: "Réunissez Lya Pro, les quatre modules et les rapports du siège social pour tout le parc.",
  },
  {
    name: "Lya Connect",
    path: "/lya-connect",
    rate: channels[0].rate,
    min: channels[0].cents,
    included: connectUnits,
    perUnit: null,
    features:
      "Answer leasing and resident questions on your website, by phone or both. Offer tours and requested callbacks.",
    fr: "Répondez aux questions des candidats et des locataires en ligne ou par téléphone. Proposez des visites et des rappels sur demande.",
  },
] as const;
export const planOrder = [3, 0, 1, 2] as const;
export const overageCents = { minutes: 20, sms: 6, chats: 4 } as const;
export type Usage = Record<keyof typeof overageCents, number>;
// A null channel is unavailable. Only Connect meters website conversations.
export function monthlyUsage(units: number, tier: number, channel: Channel = "chat") {
  if (!eligible(units, tier)) throw new RangeError("Unit count outside plan coverage");
  const { included, perUnit } = tiers[tier];
  const covered = Math.max(included, units);
  if (!perUnit) {
    return {
      minutes: channel === "chat" ? null : covered * minutesPerUnit,
      sms: null,
      chats: channel === "voice" ? null : covered * chatPerUnit,
    };
  }
  return {
    minutes: perUnit.minutes * covered,
    sms: perUnit.sms * covered,
    chats: "unlimited" as const,
  };
}
export type Allowances = ReturnType<typeof monthlyUsage>;
export function monthlyOverages(limits: Allowances, usage: Usage) {
  const charge = (key: keyof Usage) => {
    const limit = limits[key];
    if (typeof limit !== "number") return 0;
    return Math.round(Math.max(0, usage[key] - limit) * overageCents[key]);
  };
  const minutes = charge("minutes"),
    sms = charge("sms"),
    chats = charge("chats");
  return { minutes, sms, chats, total: minutes + sms + chats };
}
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
  const plan = tiers[tier];
  const option = tier === 3 ? connectOption(channel) : null;
  const monthly = (option?.cents ?? plan.min)
    + Math.max(0, units - plan.included) * (option?.rate ?? plan.rate)
    + (option ? 0 : units * extraPerUnit);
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
function amount(cents: number, fr: boolean) {
  const n = (cents / 100).toFixed(2);
  return fr ? n.replace(".", ",") + " $" : "$" + n;
}

export function allowance(i: number, fr = false, annual = false, channel?: Channel) {
  const plan = tiers[i];
  if (i === 3 && !channel) {
    return fr
      ? `Les ${connectUnits} premiers logements sont inclus. Le tarif supplémentaire dépend des canaux choisis.`
      : `First ${connectUnits} units included. The rate per extra unit depends on your channels.`;
  }
  const rate = i === 3 && channel ? connectOption(channel).rate : plan.rate;
  const add = amount(rate * (annual ? subscriptionMonths : 1), fr);
  return fr
    ? `${plan.included} logements inclus, puis ${add} par logement de plus par ${annual ? "an" : "mois"}.`
    : `${plan.included} units included, then ${add} per extra unit per ${annual ? "year" : "month"}.`;
}

export function connectGrowth(channel: Channel, fr = false) {
  const extra = [
    channel !== "voice" && (fr ? `${chatPerUnit} conversations` : `${chatPerUnit} chats`),
    channel !== "chat" && (fr ? `${String(minutesPerUnit).replace(".", ",")} min` : `${minutesPerUnit} minutes`),
  ].filter(Boolean).join(fr ? " et " : " and ");
  return fr
    ? `Chaque logement au-delà de ${connectUnits} ajoute ${extra} par mois.`
    : `Each unit over ${connectUnits} adds ${extra} per month.`;
}
export function connectUsage(units: number, channel: Channel, fr = false) {
  const { chats, minutes } = monthlyUsage(units, 3, channel);
  const fmt = (value: number) => value.toLocaleString(fr ? "fr-CA" : "en-CA");
  return [
    typeof chats === "number" && fmt(chats) + (fr ? " conversations" : " chats"),
    minutes !== null && fmt(minutes) + " min",
  ].filter(Boolean).join(" + ") + (fr ? " / mois" : " / month");
}

export function lyaStartingPrice(fr = false) {
  const list = channels.map(c => {
    const base = c.cents / 100;
    return (fr ? c.fr + " " + base + " $" : c.en + " $" + base) + " (+" + amount(c.rate, fr) + ")";
  }).join(", ");
  return fr
    ? `Lya Connect par mois en $ CA pour les ${connectUnits} premiers logements, avec le supplément par logement entre parenthèses. ${list}.`
    : `Monthly Lya Connect prices in CAD for the first ${connectUnits} units, with the rate per extra unit in parentheses. ${list}.`;
}
export function billingTerms(fr = false) {
  return fr
    ? "Connect, Assist, Pro et OS incluent les 100 premiers logements par immeuble. Chaque logement supplémentaire augmente le prix et les volumes mensuels selon le forfait. Les options de Pro s’appliquent à tous les logements. Payez 10 mois pour 12 en paiement annuel, options comprises."
    : "Connect, Assist, Pro and OS include the first 100 units per building. Each extra unit increases the price and monthly allowances for your plan. Pro add-ons apply to every unit. Prepay for 12 months at the price of 10, including add-ons.";
}
