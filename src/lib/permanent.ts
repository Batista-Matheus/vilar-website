// CAD cents, one building. A promotion replaces the unit rate, never the minimum.
export const licence = { standard:5995, founding:4495, floor:599500 };
export const selfHosted = { standard:11995, floor:1199500 };
export const servicePlans = [
  {name:"Permanent",rate:250,min:25000},
  {name:"Permanent Pro",rate:325,min:32500},
] as const;

export const serviceMonths=9;
export function estimate(units:number,founding:boolean,plan:0|1|2,count:1|3|6,annual=false) {
  const self = plan===2;
  const {floor}=self?selfHosted:licence;
  const rate=self ? selfHosted.standard
                  : (founding?licence.founding:licence.standard);
  const upfront=Math.max(floor,units*rate);
  const payment=Math.floor(upfront/count);
  const last=upfront-payment*(count-1);
  const service=servicePlans[plan===1?1:0];
  const monthly=self?0:Math.max(service.min,units*service.rate);
  const yearly=monthly*serviceMonths;
  return {upfront,rate,floor,payment,last,monthly,yearly,fiveYears:upfront+4*(annual?yearly:12*monthly)};
}

export function selfOptions(units:number,upfront:number) {
  return {
    support:29900,
    lya:50*units,
    voice:30*units,
    updates:Math.round(upfront/10),
  };
}

// The first year is included. Migration and the first annual update fee fall
// in month 13. Report the first month with sustained savings, even at renewals.
export function compareHosting(upfront:number,subscription:number,hosting:number,
    migration:number,monthlyExtras=0,annualExtras=0) {
  const expense=hosting+monthlyExtras;
  const fiveYears=upfront+migration+48*expense+4*annualExtras;
  const gain=subscription-expense;
  const yearGain=12*gain-annualExtras;
  // All self-hosted licence prices exceed 12 months of Vilar OS.
  const gap=upfront+migration-12*subscription;
  if(yearGain<=0) return {fiveYears,breakEven:null};
  // Find the last year that starts at or above the subscription cost.
  const years=Math.max(0,Math.floor((gap+annualExtras-gain)/yearGain));
  const remaining=gap+annualExtras-years*yearGain;
  const monthInYear=Math.min(13,Math.floor(remaining/gain)+1);
  return {fiveYears,breakEven:12+12*years+monthInYear};
}

export function parseCost(value:string){
  const v=value.trim().replace(",",".");
  return /^\d{1,7}(\.\d{1,2})?$/.test(v)?Math.round(Number(v)*100):null;
}

export function managedPricing(fr=false){
  const rate=(v:number)=>(v/100).toLocaleString(fr?"fr-CA":"en-CA",{style:"currency",currency:"CAD",minimumFractionDigits:v%100?2:0});
  const [base,pro]=servicePlans;
  return fr
    ? "Permanent et Permanent Pro coûtent "+rate(licence.standard)+" par logement, avec un minimum de "+rate(licence.floor)+" par immeuble. Les services sont inclus pendant 12 mois. Dès le 13ᵉ mois, Permanent coûte "+rate(base.rate)+" par logement par mois (minimum mensuel de "+rate(base.min)+"). Le tarif estimé de Permanent Pro est de "+rate(pro.rate)+" par logement par mois (minimum de "+rate(pro.min)+"), sous réserve du devis. Pour les deux licences, le paiement anticipé de 9 mois couvre une année complète de services."
    : "Permanent and Permanent Pro cost CAD "+rate(licence.standard)+" per unit, with a building minimum of "+rate(licence.floor)+". Services are included for the first 12 months. From month 13, Permanent costs "+rate(base.rate)+" per unit per month ("+rate(base.min)+" monthly minimum). Permanent Pro is estimated at "+rate(pro.rate)+" per unit per month ("+rate(pro.min)+" minimum), subject to quote. For both licences, prepay 9 months of managed services for a full year.";
}

// When the subscription is prepaid, compare costs at the end of complete years.
export function breakEvenYear(initial:number,subscription:number,annualCosts:number) {
  const gain=subscription-annualCosts;
  if(gain<=0)return null;
  return 2+Math.floor((initial-subscription)/gain);
}

export function selfPricing(fr=false){
  return fr
    ? "L’autohébergement coûte 119,95 $ CA par logement, avec un minimum de 11 995 $ par immeuble. La première année est incluse. Dès le 13ᵉ mois, exploitez la version acquise sur votre serveur compatible sans mensualité obligatoire à Vilar. Vous assumez les frais de migration, d’infrastructure, de sécurité, de sauvegarde et de restauration ainsi que les services externes d’IA et de téléphonie. Le tarif Founding Partner ne s’applique pas."
    : "Self-Hosting costs CAD $119.95 per unit with an $11,995 building minimum. Year one of service is included. From month 13, run the paid-up version on your compatible server with no mandatory monthly Vilar fee. You cover migration, infrastructure, security, backups, recovery and any third-party AI or phone costs. Self-Hosting is excluded from Founding Partner pricing.";
}
export function optionalServices(fr=false){
  return fr
    ? "Les options comprennent les mises à jour annuelles à 10 % du prix payé pour la licence, le soutien technique dès 299 $ par mois, Lya AI à 0,50 $ par logement par mois et le triage téléphonique par IA avec Vilar Access à 0,30 $ par logement par mois avec un quota de minutes. La formation supplémentaire coûte 150 $ l’heure. Installation, migration, équipement et travaux sur mesure sur devis."
    : "Optional services include annual updates at 10% of the licence paid, technical support from $299 per month, Lya AI at $0.50 per unit per month and AI Phone Triage with Vilar Access at $0.30 per unit per month with a voice allowance. Additional training costs $150 per hour. Installation, migration, equipment and custom work require a separate quote.";
}
