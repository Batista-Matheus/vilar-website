// CAD cents, one building. A promotion replaces the unit rate, never the minimum.
export const licence = { standard:5995, founding:4495, floor:599500 };
export const selfHosted = { standard:8995, launch:7495, founding:6995, floor:749500 };
export const servicePlans = [
  {name:"Permanent",rate:195,min:34900},
  {name:"Permanent Plus",rate:225,min:37900},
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
  // All self-hosted licence prices exceed 12 months of Professional.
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
