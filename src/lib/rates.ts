// CAD cents per unit per month. These are the current subscription offers.
// Managed licences have a separate fee schedule in permanent.ts.
export const tiers = [
  {name:"Lya",rate:179,min:4900,
    features:"Lya answers calls 24/7 in multiple languages, follows up by text or email, triages repairs and creates tickets in your connected PMS.",
    fr:"Lya répond aux appels en plusieurs langues, jour et nuit. Elle traite les SMS et courriels, trie les demandes et crée les billets dans votre logiciel de gestion."},
  {name:"Lya Pro",rate:349,min:9900,
    features:"Everything in Lya, plus vendor calls, scheduling, automatic follow-ups, proactive monitoring and the full Resident App.",
    fr:"Tout le forfait Lya, avec les appels aux fournisseurs, la planification, les suivis automatiques, la surveillance proactive et l’appli complète des résidents."},
  {name:"Vilar OS",rate:595,min:16900,
    features:"Everything in Lya Pro plus the full operations platform, including Turnovers, Compliance, Vilar Access and Parking & Lockers.",
    fr:"Lya Pro et la plateforme complète, avec la remise en état, la conformité, Vilar Access, le stationnement et les casiers."},
] as const;
export const extras = [
  ["Turnovers",85,"Remise en état"],
  ["Compliance",60,"Conformité"],
  ["Vilar Access",105,"Vilar Access"],
  ["Parking & Lockers",45,"Stationnement et casiers"],
] as const;
export const enterprise=tiers.length;
export const money=(amount:number)=>amount.toLocaleString("en-CA",{style:"currency",currency:"CAD"});
// Apply the per-building minimum once, before adding optional modules.
export const subscriptionMonths=10;
export function bill(units:number,tier:number,extraPerUnit=0,annual=false){
  const {min,rate}=tiers[tier];
  return (Math.max(min,units*rate)+units*extraPerUnit)*(annual?subscriptionMonths:1);
}
export const total=(units:number,tier:number,annual=false)=>bill(units,tier,0,annual)/100;
export function modular(units:number,picks:number[],annual=false){
  const cents=extras.reduce((sum,[,rate],index)=>sum+(picks.includes(index)?rate:0),0);
  return bill(units,1,cents,annual)/100;
}
export function billingTerms(fr=false){
  return fr
    ? "Le minimum mensuel de chaque immeuble s’applique avant les options. Payez 10 mois à l’avance pour 12 mois de service, options comprises."
    : "The monthly minimum applies per building before add-ons. Prepay 10 months for a full year, including any add-ons.";
}
