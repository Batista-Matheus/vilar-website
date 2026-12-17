// CAD cents, one building. A promotion replaces the unit rate, never the minimum.
export const licence = { standard:5995, founding:4495, floor:599500 };
export const selfHosted = { standard:8995, launch:7495, founding:6995, floor:749500 };
export const servicePlans = [
  {name:"Permanent",rate:195,min:34900},
  {name:"Permanent Pro",rate:425,min:37900},
] as const;

export function estimate(units:number,founding:boolean,plan:0|1|2,count:1|3|6) {
  const self = plan===2;
  const {floor}=self?selfHosted:licence;
  const rate=self ? (founding?selfHosted.founding:selfHosted.launch)
                  : (founding?licence.founding:licence.standard);
  const upfront=Math.max(floor,units*rate);
  const payment=Math.floor(upfront/count);
  const last=upfront-payment*(count-1);
  const service=servicePlans[plan===1?1:0];
  const monthly=self?0:Math.max(service.min,units*service.rate);
  return {upfront,rate,floor,payment,last,monthly,fiveYears:upfront+48*monthly};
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
    ? "Permanent et Permanent Pro coûtent "+rate(licence.standard)+" par logement, avec un minimum de "+rate(licence.floor)+" par immeuble. Les services sont inclus pendant 12 mois. Dès le 13ᵉ mois, Permanent coûte "+rate(base.rate)+" par logement par mois (minimum mensuel de "+rate(base.min)+"). Le tarif estimé de Permanent Pro est de "+rate(pro.rate)+" par logement par mois (minimum de "+rate(pro.min)+"), sous réserve du devis."
    : "Permanent and Permanent Pro cost CAD "+rate(licence.standard)+" per unit, with a building minimum of "+rate(licence.floor)+". Services are included for the first 12 months. From month 13, Permanent costs "+rate(base.rate)+" per unit per month ("+rate(base.min)+" monthly minimum). Permanent Pro is estimated at "+rate(pro.rate)+" per unit per month ("+rate(pro.min)+" minimum), subject to quote.";
}
