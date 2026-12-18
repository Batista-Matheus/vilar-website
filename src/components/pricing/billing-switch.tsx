import styles from "./product-comparison.module.css";
import { subscriptionMonths } from "@/lib/rates";
import { serviceMonths } from "@/lib/permanent";

export function BillingSwitch({annual,setAnnual,fr,managed=false}:{
  annual:boolean;setAnnual:(a:boolean)=>void;fr:boolean;managed?:boolean
}) {
  const months = managed ? serviceMonths : subscriptionMonths;
  return <div className={styles.frequency} role="group" aria-label={fr?"Fréquence de facturation":"Billing frequency"}>
    <div>
      <button type="button" aria-pressed={!annual} onClick={()=>setAnnual(false)}>{fr?"Mensuel":"Monthly"}</button>
      <button type="button" aria-pressed={annual} onClick={()=>setAnnual(true)}>{fr?"Annuel":"Yearly"}</button>
    </div>
    <span>{managed?(fr?"Services gérés dès le 13ᵉ mois · ":"Managed services from month 13 · "):""}{fr?"12 mois au prix de "+months+" en paiement annuel.":"Prepay for a year and get 12 months for the price of "+months+"."}</span>
  </div>;
}
