import { tiers,channels,connectGrowth,allowance,extras,modular,total,lyaStartingPrice,monthlyUsage,overageCents } from "./rates";
import { managedPricing,selfHosted,estimate } from "./permanent";

const dollars=(n:number)=>"CAD $"+n.toFixed(2);
const onlyNumbers=/\b(\d{1,6})\s*(?:rental |residential )?(?:units?|suites?|apartments?|homes?|doors?|logements?|appartements?|unités?|unidades?|apartamentos?|moradias?)\b/iu;
function count(q:string){
 const raw=q.replace(/(\d)[,\s](?=\d{3}\b)/g,"$1").match(onlyNumbers);
 return Number(raw?.[1])||0;
}
const products=[
 "Vilar Essentials is separate for 1–25 rental units. CAD $13.95 monthly for up to 3, then $2 per extra unit. Ask Lya is optional at CAD $9.95 per account monthly after activation for balances, open repairs and draft messages. Phone requires separate setup. Selecting options does not activate or bill them.",
 "Vilar Technologies Inc. builds operations software for Canadian multifamily buildings. Lya is the AI assistant. Head office, building managers, residents and contractors have different views.",
 "Lya Connect. Chat: "+connectGrowth("chat")+" Voice: "+connectGrowth("voice")+" Chat + Voice combines both increases. It answers general resident and leasing questions, without private data or emergency handoffs. Chat + Voice can arrange a requested callback and tours, subject to setup. Chat alone cannot call. Lya Assist includes both channels and adds maintenance intake, two-way SMS, email and compatible PMS ticketing. Lya Pro adds coordination. Vilar OS is the full platform including Lya Pro, decision centre, all four add-ons, portfolio and head office reporting. Enterprise is custom pricing for selected modules across one or more buildings. A subscription and a perpetual licence are distinct offers.",
 "Vilar OS rent follow-up is for reminders and repayment proposals. No rent collection or accounting ledger. Resident app reminders can be configured 3 days before a due date and 1 day after manager or PMS confirmation of arrears. A manager approves any agreement. Do not offer personal payment details or financial advice.",
 "Assist, Pro and OS support multilingual calls and urgent escalation to the building manager first, even after hours, then Head Office if unavailable. Assist and above add two-way messages. Pro and OS send over-limit quotes to Head Office for one job only. The limit stays unchanged. Confirm actual integrations and usage by quote. For routine work Lya Pro can coordinate vendors, obtain available times, schedule eligible repairs within the manager's limits, request resident confirmation, and flag repeat repairs. Actual actions depend on building settings and integrations.",
 "The decision centre shows Needs you, In progress and Resolved. Urgent issues and approvals go to managers. Work orders keep the original message with an English translation. Preventive workflows include suite equipment, warranty records and photo inspections.",
 "Vendors can be checked for insurance and WSIB expiry. A missing or expired document can block dispatch. Head Office compares occupancy, compliance, open emergencies and overdue turnovers across buildings, reviews capital spending and gets a monthly digest.",
 "Turnovers uses a drag-and-drop board from notice to move-out inspection to repairs and cleaning to move-in readiness. Compliance supports inspection records and notices. Parking and Lockers includes stall and locker assignment, floor plans and licence plate lookup. Amenities can have booking calendars, deposit records and maintenance blackouts.",
 "The full Resident App is included in Lya Pro and Vilar OS. It supports maintenance requests, updates, notices and amenity bookings. Optional features depend on enabled modules.",
 "Vilar Access supports guest and courier PINs, visitor access and a smart intercom. Entry depends on authorization, property rules and compatible hardware. Installation and usage are confirmed in a quote. No remote unlocking in the public demo.",
 "Residents can set a time window for a courier PIN, masked by default. Accepted and denied attempts appear in the manager access log. A verified leasing visitor may receive a pass limited to a tour window for a vacant model unit. Public Q&A cannot check an ID, disclose a PIN, issue a pass or operate a door.",
 "Compatible PMS integration is supported. Confirm the exact vendor, version, data mapping and setup with Vilar. No specific vendor partnership or integration is guaranteed. Building setup can also use a CSV import.",
 "A demo is seven days of sample data, with a one-time work email link, no credit card or password. Includes an optional guided tour by Lya in English or French. A separate 30-day free pilot is for one building with onboarding agreed before activation. Walkthroughs are available.",
 "For a pilot, choose a site lead, building, workflow and success target. Compare the 30 days before activation with the pilot. Work requests, turnovers or entry and calls can be evaluated. The free pilot starts at activation, not the demo registration. Visit the pilot page to request it or book a walkthrough.",
 "Permanent replaces the previous Permanent and Permanent Pro choices for new quotes. It includes Vilar OS with automations and Vilar Access. Managed services include hosting, backups, Lya, phone triage, SMS, support and updates. All prices and allowances are subject to written quote. Existing contracts keep their terms.",
 "Website sample ONLY, fictional Maple House. Two repairs are open, balcony door in Unit 310 and sixth-floor hallway lights. Electrician 10 am for lights with insurance and WSIB on file. Elevator technician 2 pm. Unit 604 painting and cleaning complete, awaiting photo inspection before key handover. No other data including pool hours or amenities availability. The guided demo is a separate fictional repair in apartment 604 at Alderwynn Place.",
];
export function publicFacts(question:string,previous:string){
 const n=count(question)||count(previous);
 const prices=tiers.flatMap((t,i)=>(i===3?channels:[channels[0]]).map(c=>[
   t.name+(i===3?" · "+c.en:""),i===3?allowance(i,false,false,c.id):allowance(i),i===3?"":t.features,
   "Base per building "+dollars(total(1,i,false,c.id))+" monthly or "+dollars(total(1,i,true,c.id))+" prepaid annually",
   monthlyUsage(n||100,i,c.id),
   !n?"":dollars(total(n,i,false,c.id))+" for "+n+" units monthly or "+dollars(total(n,i,true,c.id))+" prepaid annually"
 ]));
 const modules=extras.map(([name,rate])=>[name,dollars(rate/100),n?dollars(rate*n/100)+" monthly":""]);
 const named=[/turnover|remise en état/i,/compliance|conform/i,/vilar access|intercom|interfone|door access|contrôle d.accès/i,/parking|locker|stationnement|estacionamento|casier/i];
 const selected=(q:string)=>named.flatMap((re,i)=>re.test(q)?[i]:[]);
 const now=selected(question);
 const picks=!now.length&&count(question)?selected(previous):now;
 const permanent=n?estimate(n,"permanent",1):null;
 return [...products,
 lyaStartingPrice(),
 "Subscriptions in CAD before tax, hardware and overages. Prepay 10 months for 12 including add-ons. Pro add-ons apply to every unit. Price each building separately. Use exact totals below. "+JSON.stringify(prices),
 "Monthly allowances per building at "+(n||100)+" units, also for annual plans. Null means unavailable. Unlimited chat subject to fair use. Above 100 units, each additional unit adds minutes/SMS for Assist, Pro and OS respectively "+JSON.stringify(tiers.slice(0,3).map(t=>t.perUnit))+". Monthly overages in CAD cents per Lya minute, SMS segment sent or received, or extra Connect website conversation "+JSON.stringify(overageCents)+". Include callbacks. No fee for emergency transfers, direct manager calls, human time after transfer or in-app messages.",
 "Only Lya Pro offers optional modules at these additional monthly rates per unit. All four are included in Vilar OS. "+JSON.stringify(modules),
 n?"For "+n+" units, Lya Pro with all four add-ons costs "+dollars(modular(n,[0,1,2,3]))+" monthly. "+(picks.length?"Lya Pro including "+picks.map(i=>extras[i][0]).join(" + ")+" costs "+dollars(modular(n,picks))+" monthly or "+dollars(modular(n,picks,true))+" prepaid annually.":""):"",
 managedPricing()+" Pay in full or 3 or 6 instalments. "+(permanent?"Permanent licence for "+n+" units costs "+dollars(permanent.upfront/100)+". Services from month 13 cost "+dollars(permanent.monthly/100)+" monthly or "+dollars(permanent.yearly/100)+" prepaid annually.":""),
 "Self-Hosting (no founding discount) licence "+dollars(selfHosted.standard/100)+" per unit, minimum "+dollars(selfHosted.floor/100)+". Own compatible server and migration required to run independently from month 13. Customer covers migration, server, backups, security and external phone and AI fees. No obligatory monthly Vilar charge after year 1. Check the calculator for optional services."
 ].join("\n");
}
