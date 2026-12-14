"use client";

import { useBooking } from "../booking/booking-context";
import { useFrench } from "../layout/language";

export function EnterpriseButton({units, className}: {units?: number; className?: string}) {
  const fr = useFrench();
  const {openBooking} = useBooking();
  function request() {
    window.dispatchEvent(new CustomEvent("vilarQuote", {detail: {units, notes: ""}}));
    openBooking("quote");
  }
  return <button type="button" className={className} onClick={request}>
    {fr ? "Demander un devis sur mesure" : "Request a Custom Quote"} →
  </button>;
}

export function EnterpriseRow({units}: {units: number}) {
  const fr = useFrench();
  return (
    <article id="enterprise">
      <div>
        <h3>Enterprise</h3>
        <p>{fr
          ? "Choisissez les modules dont vos équipes ont besoin pour un ou plusieurs immeubles. Le forfait Complete est facultatif."
          : "Choose the modules your teams need across one or more buildings. The Complete plan is optional."}</p>
      </div>
      <div>
        <strong>{fr ? "Sur devis" : "Custom Pricing"}</strong>
        <small>{fr ? "Selon vos modules, vos intégrations et le niveau de soutien souhaité." : "Based on your modules, integrations and support needs."}</small>
      </div>
      <EnterpriseButton units={units}/>
    </article>
  );
}
