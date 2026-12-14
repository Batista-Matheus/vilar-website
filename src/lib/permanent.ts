// All amounts in CAD cents. Each estimate covers one building.
export const licence = { standard:5995, founding:4495, floor:599500 };
export const servicePlans = [
  {name:"Permanent",rate:195,min:34900},
  {name:"Permanent Plus",rate:225,min:37900},
] as const;
export function estimate(units:number,founding:boolean,plan:0|1|2,count:1|3|6) {
  const rate=founding?licence.founding:licence.standard;
  const upfront=Math.max(licence.floor,units*rate);
  const payment=Math.floor(upfront/count);
  const last=upfront-payment*(count-1);
  const service=servicePlans[plan===1?1:0];
  const monthly=plan===2?0:Math.max(service.min,units*service.rate);
  return {upfront,payment,last,monthly,fiveYears:upfront+48*monthly};
}
