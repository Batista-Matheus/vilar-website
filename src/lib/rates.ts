// CAD cents per unit per month. These are the current subscription offers.
// Managed licences have a separate fee schedule in permanent.ts.
export const tiers = [
  {name:"Lya",rate:179,min:21900,
    features:"Lya answers calls 24/7 in multiple languages, follows up by text or email, triages repairs and creates tickets in your connected PMS.",
    fr:"Lya répond aux appels en plusieurs langues, jour et nuit. Elle traite les SMS et courriels, trie les demandes et crée les billets dans votre logiciel de gestion."},
  {name:"Lya Pro",rate:349,min:26900,
    features:"Everything in Lya, plus vendor calls, scheduling, automatic follow-ups, proactive monitoring and the full Resident App.",
    fr:"Tout le forfait Lya, avec les appels aux fournisseurs, la planification, les suivis automatiques, la surveillance proactive et l’appli complète des résidents."},
  {name:"Vilar OS",rate:595,min:34900,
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
export function unitRateStartsAt(tier:number) {
  const {min,rate}=tiers[tier];
  return Math.ceil(min/rate);
}
export function bill(units:number,tier:number,extraPerUnit=0,annual=false){
  const {min,rate}=tiers[tier];
  return (Math.max(min,units*rate)+units*extraPerUnit)*(annual?subscriptionMonths:1);
}
export const total=(units:number,tier:number,annual=false)=>bill(units,tier,0,annual)/100;
export function modular(units:number,picks:number[],annual=false){
  const cents=extras.reduce((sum,[,rate],index)=>sum+(picks.includes(index)?rate:0),0);
  return bill(units,1,cents,annual)/100;
}
export function lyaStartingPrice(fr=false) {
  const {rate,min}=tiers[0];
  const units=unitRateStartsAt(0);
  const format=(cents:number)=>(cents/100).toFixed(2).replace(".",fr?",":".");
  const monthly=format(rate);
  const equivalent=format(rate*subscriptionMonths/12);
  return fr
    ? `Lya coûte ${monthly} $ CA par logement par mois, avec un minimum de ${min/100} $ par immeuble. Dès ${units} logements, le paiement annuel revient à environ ${equivalent} $ par logement par mois.`
    : `Lya costs CAD $${monthly} per unit per month, with a $${min/100} monthly minimum per building. For ${units}+ units, annual prepayment works out to about $${equivalent} per unit per month.`;
}
export function billingTerms(fr=false){
  return fr
    ? "Pour chaque immeuble, le montant le plus élevé entre le total par logement et le minimum du forfait s’applique avant les options. Le paiement annuel couvre 12 mois au prix de 10, options comprises."
    : "For each building, pay the higher of the per-unit total and the plan minimum, then add any extras. Prepay for 12 months at the price of 10, including add-ons.";
}
