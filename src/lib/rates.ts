// CAD cents per unit per month. These are the current subscription offers.
// Managed licences have a separate fee schedule in permanent.ts.
export const tiers = [
  {name:"Lya",rate:149,
    features:"Lya answers calls 24/7 in multiple languages, follows up by text or email, triages repairs and creates tickets in your connected PMS.",
    fr:"Lya répond aux appels en plusieurs langues, jour et nuit. Elle traite les SMS et courriels, trie les demandes et crée les billets dans votre logiciel de gestion."},
  {name:"Lya Pro",rate:295,
    features:"Everything in Lya, plus vendor calls, scheduling, automatic follow-ups, proactive monitoring and the full Resident App.",
    fr:"Tout le forfait Lya, avec les appels aux fournisseurs, la planification, les suivis automatiques, la surveillance proactive et l’appli complète des résidents."},
  {name:"Vilar OS",rate:495,
    features:"Everything in Lya Pro plus the full operations platform, including Turnovers, Compliance, Vilar Access and Parking & Lockers.",
    fr:"Lya Pro et la plateforme complète, avec la remise en état, la conformité, Vilar Access, le stationnement et les casiers."},
] as const;
export const extras = [
  ["Turnovers",75,"Remise en état"],
  ["Compliance",50,"Conformité"],
  ["Vilar Access",85,"Vilar Access"],
  ["Parking & Lockers",40,"Stationnement et casiers"],
] as const;
export const enterprise=tiers.length;
export const money=(amount:number)=>amount.toLocaleString("en-CA",{style:"currency",currency:"CAD"});
export const total=(units:number,tier:number)=>units*tiers[tier].rate/100;
export function modular(units:number,picks:number[]){
  const cents=extras.reduce((sum,[,rate],index)=>sum+(picks.includes(index)?rate:0),tiers[1].rate as number);
  return units*cents/100;
}
