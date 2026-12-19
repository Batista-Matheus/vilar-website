// CAD cents per building. Keep the original indices for existing estimates.
export const tiers = [
  {name:"Lya Assist",rate:200,min:21900,included:100,max:null,
    features:"Calls, two-way texts and email. Create tickets in a compatible property management system.",
    fr:"Appels, textos et courriels dans les deux sens. Création de billets dans un logiciel de gestion compatible."},
  {name:"Lya Pro",rate:350,min:28900,included:100,max:null,
    features:"Lya Assist plus the Resident App, vendor scheduling, spending approvals and repair follow-up.",
    fr:"Lya Assist avec l’appli des résidents, les rendez-vous, les approbations et le suivi des travaux."},
  {name:"Vilar OS",rate:500,min:39900,included:100,max:null,
    features:"Lya Pro with all four modules and Head Office reporting across buildings.",
    fr:"Lya Pro, les quatre modules et les rapports du siège social pour tout le parc."},
  {name:"Lya Voice",rate:150,min:8900,included:20,max:80,
    features:"Multilingual calls, maintenance triage and urgent handoffs to the on-call building manager.",
    fr:"Appels multilingues, triage des demandes et transfert des urgences au gestionnaire de garde."},
] as const;
export const planOrder = [3,0,1,2] as const;
export const extras = [
  ["Turnovers",85,"Remise en état"],
  ["Compliance",60,"Conformité"],
  ["Vilar Access",105,"Vilar Access"],
  ["Parking & Lockers",45,"Stationnement et casiers"],
] as const;
export const enterprise=tiers.length;
export const money=(amount:number)=>amount.toLocaleString("en-CA",{style:"currency",currency:"CAD"});
export const subscriptionMonths=10;
export function eligible(units:number,tier:number){
  const plan=tiers[tier];
  return !!plan && Number.isSafeInteger(units) && units>0 && (plan.max===null || units<=plan.max);
}
export function bill(units:number,tier:number,extraPerUnit=0,annual=false){
  if(!eligible(units,tier))throw new RangeError("Unit count outside plan coverage");
  const {min,rate,included}=tiers[tier];
  const monthly=min+Math.max(0,units-included)*rate+units*extraPerUnit;
  return monthly*(annual?subscriptionMonths:1);
}
export const total=(units:number,tier:number,annual=false)=>bill(units,tier,0,annual)/100;
export function modular(units:number,picks:number[],annual=false){
  const cents=extras.reduce((sum,[,rate],index)=>sum+(picks.includes(index)?rate:0),0);
  return bill(units,1,cents,annual)/100;
}
export function allowance(i:number,fr=false,annual=false){
  const {included,rate,max}=tiers[i];
  const add=(rate*(annual?subscriptionMonths:1)/100).toFixed(2);
  return fr
    ? `${included} logements inclus, puis ${add.replace(".",",")} $ par logement de plus par ${annual?"an":"mois"}${max?" (maximum de "+max+")":""}.`
    : `${included} units included, then $${add} per extra unit per ${annual?"year":"month"}${max?" (up to "+max+" units)":""}.`;
}
export function lyaStartingPrice(fr=false) {
  const voice=tiers[3], assist=tiers[0];
  return fr
    ? `Lya Voice dès ${voice.min/100} $ CA par mois par immeuble. ${allowance(3,true)} Lya Assist dès ${assist.min/100} $ pour ${assist.included} logements.`
    : `Lya Voice starts at CAD $${voice.min/100} per building per month. ${allowance(3)} Lya Assist starts at $${assist.min/100} for ${assist.included} units.`;
}
export function billingTerms(fr=false){
  return fr
    ? "Chaque immeuble a son propre forfait. Seuls les logements au-delà du nombre inclus entraînent un supplément. Les options du Pro s’appliquent à tous les logements. Payez 10 mois pour 12 en paiement annuel, options comprises."
    : "Choose a plan per building. Only units above the included count cost extra. Pro add-ons apply to every unit. Prepay for 12 months at the price of 10, including add-ons.";
}
