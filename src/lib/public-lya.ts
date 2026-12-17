import { tiers,extras,modular,total } from "./rates";
import { licence,servicePlans,selfHosted,estimate } from "./permanent";

const dollars=(n:number)=>"CAD $"+n.toFixed(2);
const onlyNumbers=/\b(\d{1,6})\s*(?:rental |residential )?(?:units?|suites?|apartments?|homes?|doors?|logements?|appartements?|unités?|unidades?|apartamentos?|moradias?)\b/iu;
function count(q:string){
 const raw=q.replace(/(\d)[,\s](?=\d{3}\b)/g,"$1").match(onlyNumbers);
 return Number(raw?.[1])||0;
}
const products=[
 "Vilar Technologies Inc. builds operations software for Canadian multifamily buildings. Lya is the AI assistant. Head office, building managers, residents and contractors have different views.",
 "Vilar is not a bank or a payment processor. Rent follow-up can use a manager or PMS-confirmed due date or overdue status. Lya can remind residents in the app and collect proposals. A manager must approve any agreement.",
 "Lya handles 24/7 multilingual calls, text and email, opens maintenance tickets and flags emergencies for on-call staff. For routine work Lya Pro can coordinate vendors, obtain available times, schedule eligible repairs within the manager's limits, request resident confirmation, and flag repeat repairs. Actual actions depend on building settings and integrations.",
 "The full Resident App is included in Lya Pro and Vilar OS. It supports maintenance requests, updates, notices and amenity bookings. Optional features depend on enabled modules.",
 "Vilar Access supports guest and courier PINs, visitor access and a smart intercom. Entry depends on authorization, property rules and compatible hardware. Installation and usage are confirmed in a quote. No remote unlocking in the public demo.",
 "Compatible PMS integration is supported. Confirm the exact vendor, version, data mapping and setup with Vilar. No specific vendor partnership or integration is guaranteed. Building setup can also use a CSV import.",
 "A demo is seven days of sample data, with a one-time work email link, no credit card or password. Includes an optional guided tour by Lya in English or French. A separate 30-day free pilot is for one building with onboarding agreed before activation. Walkthroughs are available.",
 "Website sample ONLY, fictional Maple House. Two repairs are open, balcony door in Unit 310 and sixth-floor hallway lights. Electrician 10 am for lights with insurance and WSIB on file. Elevator technician 2 pm. Unit 604 painting and cleaning complete, awaiting photo inspection before key handover. No other data including pool hours or amenities availability. The guided demo is a separate fictional repair in apartment 604 at Alderwynn Place.",
];
export function publicFacts(question:string,previous:string){
 const n=count(question)||count(previous);
 const prices=tiers.map((t,i)=>[t.name,dollars(t.rate/100)+" / unit / month",t.features,n?dollars(total(n,i))+" for "+n+" units monthly":""]);
 const modules=extras.map(([name,rate])=>[name,dollars(rate/100),n?dollars(rate*n/100)+" monthly":""]);
 const named=[/turnover|remise en état/i,/compliance|conform/i,/vilar access|intercom|interfone|door access|contrôle d.accès/i,/parking|locker|stationnement|estacionamento|casier/i];
 const picks=named.flatMap((re,i)=>re.test(question)?[i]:[]);
 const service=servicePlans.map((v,i)=>[v.name,dollars(v.rate/100)+" per unit monthly, minimum "+dollars(v.min/100)+"/mo",n?dollars(estimate(n,false,i===0?0:1,1).monthly/100)+" per month for "+n+" units":""]);
 return [...products,
 "Subscription catalogue, Canadian dollars before tax, hardware and usage. Use exact totals below, do not invent discounts. "+JSON.stringify(prices),
 "Only Lya Pro offers optional modules at these additional monthly rates per unit. All four are included in Vilar OS. "+JSON.stringify(modules),
 n?"For "+n+" units, Lya Pro with all four add-ons costs "+dollars(modular(n,[0,1,2,3]))+" monthly. "+(picks.length?"Lya Pro including "+picks.map(i=>extras[i][0]).join(" + ")+" costs "+dollars(modular(n,picks))+" monthly.":""):"",
 "Perpetual options are separate. Permanent and Permanent Pro each cost "+dollars(licence.standard/100)+" per unit once with "+dollars(licence.floor/100)+" building minimum. Includes first 12 months of service. Pay in full or 3 or 6 instalments. "+(n?"Standard licence for "+n+" units costs "+dollars(estimate(n,false,0,1).upfront/100)+". ":"")+"Services from month 13: "+JSON.stringify(service),
 "Self-Hosting launch licence "+dollars(selfHosted.launch/100)+" per unit, minimum "+dollars(selfHosted.floor/100)+". Own compatible server and migration required to run independently from month 13. Check the licence calculator for options."
 ].join("\n");
}
