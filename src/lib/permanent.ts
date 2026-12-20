import { bill, subscriptionMonths } from "./rates";

// New managed estimates follow the OS price for the same building, in CAD cents.
export const licence = { months: 14, servicePercent: 55 } as const;
export const selfHosted = { standard: 11995, floor: 1199500 };
export const serviceMonths = subscriptionMonths;
export function estimate(units: number, plan: "permanent" | "self", count: 1 | 3 | 6, annual = false) {
  const base = bill(units, 2);
  const self = plan === "self";
  const upfront = self ? Math.max(selfHosted.floor, units * selfHosted.standard) : base * licence.months;
  const payment = Math.floor(upfront / count);
  const last = upfront - payment * (count - 1);
  const monthly = self ? 0 : Math.round((base * licence.servicePercent) / 100);
  const yearly = monthly * serviceMonths;
  return {
    upfront,
    payment,
    last,
    monthly,
    yearly,
    fiveYears: upfront + 4 * (annual ? yearly : 12 * monthly),
  };
}

export function selfOptions(units: number, upfront: number) {
  return {
    support: 29900,
    lya: 50 * units,
    voice: 30 * units,
    updates: Math.round(upfront / 10),
  };
}

// The first year is included. Migration and the first annual update fee fall
// in month 13. Report the first month with sustained savings, even at renewals.
export function compareHosting(
  upfront: number,
  subscription: number,
  hosting: number,
  migration: number,
  monthlyExtras = 0,
  annualExtras = 0,
) {
  const expense = hosting + monthlyExtras;
  const fiveYears = upfront + migration + 48 * expense + 4 * annualExtras;
  const gain = subscription - expense;
  const yearGain = 12 * gain - annualExtras;
  // All self-hosted licence prices exceed 12 months of Vilar OS.
  const gap = upfront + migration - 12 * subscription;
  if (yearGain <= 0) return { fiveYears, breakEven: null };
  // Find the last year that starts at or above the subscription cost.
  const years = Math.max(0, Math.floor((gap + annualExtras - gain) / yearGain));
  const remaining = gap + annualExtras - years * yearGain;
  const monthInYear = Math.min(13, Math.floor(remaining / gain) + 1);
  return { fiveYears, breakEven: 12 + 12 * years + monthInYear };
}

export function parseCost(value: string) {
  const v = value.trim().replace(",", ".");
  return /^\d{1,7}(\.\d{1,2})?$/.test(v) ? Math.round(Number(v) * 100) : null;
}

export function managedPricing(fr = false) {
  const { months, servicePercent } = licence;
  return fr
    ? `La licence Permanent pour la version acquise de Vilar OS coûte ${months} fois le tarif mensuel de l’immeuble. Les 12 premiers mois de services sont inclus. Dès le 13ᵉ mois, les services gérés coûtent ${servicePercent} % du tarif mensuel de Vilar OS. Payez ${serviceMonths} mois à l’avance pour une année complète. Les dépassements sont facturés séparément.`
    : `A Permanent licence for the purchased version of Vilar OS costs ${months} times the building’s monthly OS price. The first 12 months of service are included. From month 13, managed services cost ${servicePercent}% of the monthly Vilar OS price. Prepay ${serviceMonths} months for a full year. Usage above the included allowances is billed separately.`;
}

// When the subscription is prepaid, compare costs at the end of complete years.
export function breakEvenYear(initial: number, subscription: number, annualCosts: number) {
  const gain = subscription - annualCosts;
  if (gain <= 0) return null;
  return 2 + Math.floor((initial - subscription) / gain);
}

export function selfPricing(fr = false) {
  return fr
    ? "L’autohébergement coûte 119,95 $ CA par logement, avec un minimum de 11 995 $ par immeuble. La première année est incluse. Dès le 13ᵉ mois, exploitez la version acquise sur votre serveur compatible sans mensualité obligatoire à Vilar. Vous assumez les frais de migration, d’infrastructure, de sécurité, de sauvegarde et de restauration ainsi que les services externes d’IA et de téléphonie."
    : "Self-Hosting costs CAD $119.95 per unit with an $11,995 building minimum. Year one of service is included. From month 13, run the paid-up version on your compatible server with no mandatory monthly Vilar fee. You cover migration, infrastructure, security, backups, recovery and any third-party AI or phone costs.";
}
export function optionalServices(fr = false) {
  return fr
    ? "Les options comprennent les mises à jour annuelles à 10 % du prix payé pour la licence, le soutien technique dès 299 $ par mois, Lya AI à 0,50 $ par logement par mois et le triage téléphonique par IA avec Vilar Access à 0,30 $ par logement par mois avec un quota de minutes. La formation supplémentaire coûte 150 $ l’heure. Installation, migration, équipement et travaux sur mesure sur devis."
    : "Optional services include annual updates at 10% of the licence paid, technical support from $299 per month, Lya AI at $0.50 per unit per month and AI Phone Triage with Vilar Access at $0.30 per unit per month with a voice allowance. Additional training costs $150 per hour. Installation, migration, equipment and custom work require a separate quote.";
}
