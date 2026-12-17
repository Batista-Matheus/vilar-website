export function consent(fr:boolean){
  return fr?"J’accepte de recevoir un courriel de suivi de Vilar Technologies Inc. au sujet de ma démo après sept jours. Je peux me désabonner à tout moment.":
    "I agree to receive one follow-up email from Vilar Technologies Inc. about my demo after seven days. I can unsubscribe at any time.";
}
// Named walkthroughs are distinct from the tools people open independently.
export const featureTours:Record<string,string>={
  "triage": "AI Triage",
  "repairs": "Work orders & vendors",
  "access": "Vilar Access",
  "turnovers": "Turnovers",
  "rent": "Rent follow-up",
  "compliance": "Compliance",
  "resident": "Resident App",
  "portfolio": "Head Office"
};
const guideKeys=Object.keys(featureTours).flatMap(id=>["guide:"+id+":start","guide:"+id+":finish"]);
export const tools=[...guideKeys,"Overview","Calendar","Work orders","Turnovers","Compliance","AI Triage","Ask Lya","Vilar Access","Parking & Lockers","Maintenance","Bookings","Rent follow-up","Vendors","Parcels","Leasing","Inspections","Settings","Portfolio","Repair follow-up","Notices","Inbox","Assigned tasks","Other"];
export const roles=["Building Manager","Resident","Head Office","Vendor"];
