"use client";
import { EnterpriseButton } from "../pricing/enterprise";
import { UnitsInput } from "@/components/pricing/units-input";
import { useState, useEffect } from "react";
import { useBooking } from "@/components/booking/booking-context";
import {
  tiers,
  extras,
  modular,
  money as dollars,
  total,
  regular,

  enterprise,
  matchingPlan,
} from "@/lib/rates";
import {useFrench} from "../layout/language";
export const featuresFr=[
 "Bons de travail, boîte de réception partagée, appli des résidents, traduction, réservations et clavardage avec Lya.",
 "Core avec remise en état, inspections photo par IA, stationnement et casiers.",
 "Essential avec conformité en Ontario, contrôle des fournisseurs, automatisations et analyses.",
 "Professional avec triage téléphonique par IA et interphone intelligent Vilar Access.",
 "Professional Plus avec finances, registre des loyers et synchronisation ERP.",

];
const extrasFr=["Remise en état et inspections par IA","Stationnement et casiers","Conformité et fournisseurs","Automatisations et analyses","Finances, registre et ERP","Triage par IA et Vilar Access"];
export function PricingHoursVisual({
  units,
  onUnitsChange,
  plan,
  setPlan,
  picks,
  choose,
}: {
  units: number;
  onUnitsChange: (n: number) => void;
  plan: number;
  setPlan: (i: number) => void;
  picks: number[];
  choose: (n: number[]) => void;
}) {
  const fr=useFrench();
  const money=fr?(n:number)=>n.toLocaleString("fr-CA",{style:"currency",currency:"CAD"}):dollars;
  const { openBooking } = useBooking();
  const [draft, edit] = useState(String(units));
  useEffect(() => edit(String(units)), [units]);
  const custom = plan === -1;
  const byQuote = plan === enterprise;
  const price = byQuote ? null : custom ? modular(units, picks) : total(units, plan);
  const saved = custom || price === null ? 0 : total(units, plan, true) - price;
  const title = custom
    ? "Core" +
      extras
        .map(([label], i) => (picks.includes(i) ? " + " + (fr?extrasFr[i]:label) : ""))
        .join("")
    : byQuote ? "Enterprise" : tiers[plan].name + (!!regular(plan) ? fr?" · Lancement":" · Launch offer" : "");
  const best = matchingPlan(picks);
  const cheaper = price !== null && custom && best >= 0 && price > total(units, best);
  return (
    <div className="quote" id="configure">
      <div className="rate-toggle">
        <button aria-pressed={!custom} onClick={() => setPlan(3)}>
          {fr?"Comparer":"Compare plans"}
        </button>
        <button aria-pressed={custom} onClick={() => setPlan(-1)}>
          {fr?"À la carte":"Build by module"}
        </button>
      </div>
      <div className="flex justify-between items-center">
        <label htmlFor="building-units">{fr?"Logements par immeuble":"Units in one building"}</label>
        <UnitsInput
          id="building-units"
          units={units}
          draft={draft}
          edit={edit}
          change={onUnitsChange}
        />
      </div>
      <input
        aria-label={fr?"Nombre de logements":"Adjust unit count"}
        type="range"
        min={1}
        max={Math.max(2000, units)}
        step={1}
        value={units}
        onChange={(e) => {
          edit(e.target.value);
          onUnitsChange(+e.target.value);
        }}
      />
      {draft !== String(units) && (
        <small>{fr?"Entrez de 1 à 10 000 logements. Calcul pour ":"Use 1 to 10,000 whole units. Showing "}{units}.</small>
      )}
      {custom ? (
        <>
          <div className="flex justify-between gap-3 font-semibold">
            <span>{fr?"Core · Forfait de base":"Core · Included base"}</span>
            <span>$1.95</span>
          </div>
          <small>{fr?"CAD par logement par mois · Minimum de 299 $ avant les options":"CAD per unit per month · $299 minimum before add-ons"}</small>
          <div className="modules">
            {extras.map(([label, c], i) => (
              <label key={fr?extrasFr[i]:label}>
                <input
                  type="checkbox"
                  checked={picks.includes(i)}
                  onChange={() =>
                    choose(
                      picks.includes(i)
                        ? picks.filter((k) => k !== i)
                        : [...picks, i],
                    )
                  }
                />
                {fr?extrasFr[i]:label}
                <span>+{money(c / 100)}</span>
              </label>
            ))}
          </div>

          {cheaper && (
            <button className="rate-note" onClick={() => setPlan(best)}>
              {fr?"Passez à":"Switch to"} {tiers[best].name} {fr?"et économisez":"and save"}{" "}
              {money(price - total(units, best))}/{fr?"mois":"mo"} →
            </button>
          )}
        </>
      ) : (
        <>
          <small>{fr?"CAD par logement par mois · Choisissez un forfait":"CAD per unit per month · Select a plan"}</small>
          <div className="rate-list">
            {tiers.map((t, i) => (
              <button
                key={t.name}
                aria-pressed={plan === i}
                onClick={() => setPlan(i)}
              >
                <span>
                  {t.name}
                  {!!regular(i) && <em>{fr?"Lancement":"Launch"}</em>}
                </span>
                <span>
                  {!!regular(i) && <s>{money(regular(i) / 100)}</s>}
                  {money(t.rate / 100)}
                </span>
              </button>
            ))}
            <button aria-pressed={byQuote} onClick={() => setPlan(enterprise)}>
              <span>Enterprise</span><span>{fr?"Sur devis":"Custom Pricing"}</span>
            </button>
          </div>
          {byQuote ? <p className="rate-note">
            {fr?"Choisissez vos modules, vos intégrations et votre niveau de soutien pour un ou plusieurs immeubles.":"Choose modules, integrations and support for one building or your entire portfolio."}
          </p> : <>
          <p key={plan} className="rate-note">
            {fr?featuresFr[plan]:tiers[plan].features}
          </p>
          <small className="mb-4">
            {fr?"Minimum mensuel par immeuble de "+money(tiers[plan].min)+".":"Building minimum of " + money(tiers[plan].min) + " / month."}
            {!!regular(plan) &&
              (saved > 0
                ? fr?" Économies de "+money(saved)+" par mois.":" You save " + money(saved) + " / month."
                : fr?" Le minimum s’applique aux deux tarifs.":" The minimum applies at both rates.")}
          </small>
          </>}
        </>
      )}
      {price===null ? <EnterpriseButton units={units} className="v-btn"/> : <>
      <div className="flex justify-between gap-3 flex-wrap items-center">
        <div aria-live="polite">
          <b key={price}>{money(price)}</b> / {fr?"mois":"mo"}
          <small>
            {money(price / units)} {fr?"par logement":"per unit"} · {units} {fr?"logements · avant taxes":"units · before tax"}
          </small>
        </div>
        <button
          className="v-btn"
          onClick={() => {
            window.dispatchEvent(
              new CustomEvent("vilarQuote", {
                detail: {
                  units,
                  notes:
                    title +
                    " · " +
                    "CAD " +
                    money(price) +
                    (fr?"/mois avant taxes":"/mo before tax"),
                },
              }),
            );
            openBooking(fr?"fr":"pilot");
          }}
        >
          {fr?"Demander un essai de 60 jours":"Request 60-day pilot"}
        </button>
      </div>
      <div className={`flex mt-4 gap-4 text-xs ${custom ? "justify-between" : "justify-center"}`}>
        {custom ? (
          <>
            <button onClick={() => choose([])}>{fr?"Core seulement":"Core only"}</button>
            <button onClick={() => choose(extras.map((_, i) => i))}>
              {fr?"Tout sélectionner":"Select all modules"}
            </button>
          </>
        ) : (
          <button onClick={() => setPlan(-1)}>
            {fr?"Choisir les modules →":"Choose individual modules →"}
          </button>
        )}
      </div>
      </>}
    </div>
  );
}
