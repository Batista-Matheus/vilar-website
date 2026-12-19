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
  enterprise,eligible,
} from "@/lib/rates";
import {useFrench} from "../layout/language";
export const featuresFr=tiers.map(t=>t.fr);
const extrasFr=extras.map(t=>t[2]);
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
  const price = byQuote || (!custom && !eligible(units,plan)) ? null : custom ? modular(units, picks) : total(units, plan);
  const title = custom
    ? "Lya Pro" +
      extras
        .map(([label], i) => (picks.includes(i) ? " + " + (fr?extrasFr[i]:label) : ""))
        .join("")
    : byQuote ? "Enterprise" : tiers[plan].name;
  const best = 2;
  const cheaper = price !== null && custom && best >= 0 && price > total(units, best);
  return (
    <div className="quote" id="configure">
      <div className="rate-toggle">
        <button aria-pressed={!custom} onClick={() => setPlan(1)}>
          {fr?"Comparer":"Compare plans"}
        </button>
        <button aria-pressed={custom} onClick={() => setPlan(-1)}>
          {fr?"Options Lya Pro":"Lya Pro add-ons"}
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
            <span>{fr?"Lya Pro · Forfait de base":"Lya Pro · Base plan"}</span>
            <span>{money(total(units,1))}</span>
          </div>
          <small>{fr?"Total de l’immeuble · Options par logement":"Building total · Extras per unit below"}</small>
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
          <small>{fr?"CAD par immeuble par mois · Choisissez un forfait":"CAD per building per month · Select a plan"}</small>
          <div className="rate-list">
            {tiers.map((t, i) => (
              <button
                key={t.name} disabled={!eligible(units,i)}
                aria-pressed={plan === i}
                onClick={() => setPlan(i)}
              >
                <span>
                  {t.name}
                </span>
                <span>
                  {eligible(units,i)?money(total(units,i)):(fr?"80 logements max.":"80 units max.")}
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
          {plan===1&&<small className="mb-4">{fr?"L’appli des résidents est incluse. Les quatre options sont incluses dans Vilar OS.":"The Resident App is included. All four optional modules are included in Vilar OS."}</small>}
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
          {fr?"Demander un essai de 30 jours":"Request 30-day pilot"}
        </button>
      </div>
      <div className={`flex mt-4 gap-4 text-xs ${custom ? "justify-between" : "justify-center"}`}>
        {custom ? (
          <>
            <button onClick={() => choose([])}>{fr?"Lya Pro seulement":"Lya Pro only"}</button>
            <button onClick={() => choose(extras.map((_, i) => i))}>
              {fr?"Tout sélectionner":"Select all modules"}
            </button>
          </>
        ) : (
          <button onClick={() => setPlan(-1)}>
            {fr?"Options Lya Pro →":"Configure Lya Pro add-ons →"}
          </button>
        )}
      </div>
      </>}
    </div>
  );
}
