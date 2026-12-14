"use client";
import { UnitsInput } from "@/components/pricing/units-input";
import { useState, useEffect } from "react";
import { useBooking } from "@/components/booking/booking-context";
import {
  tiers,
  extras,
  modular,
  money,
  total,
  regular,
  complete,
  enterprise,
  matchingPlan,
} from "@/lib/rates";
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
  const { openBooking } = useBooking();
  const [draft, edit] = useState(String(units));
  useEffect(() => edit(String(units)), [units]);
  const custom = plan === -1;
  const price = custom ? modular(units, picks) : total(units, plan);
  const saved = custom ? 0 : total(units, plan, true) - price;
  const title = custom
    ? "Core" +
      extras
        .map(([label], i) => (picks.includes(i) ? " + " + label : ""))
        .join("")
    : tiers[plan].name + (!!regular(plan) ? " · Launch offer" : "");
  const best = matchingPlan(picks);
  const cheaper = custom && best >= 0 && price > total(units, best);
  return (
    <div className="quote" id="configure">
      <div className="rate-toggle">
        <button aria-pressed={!custom} onClick={() => setPlan(complete)}>
          Compare plans
        </button>
        <button aria-pressed={custom} onClick={() => setPlan(-1)}>
          Build by module
        </button>
      </div>
      <div className="flex justify-between items-center">
        <label htmlFor="building-units">Units in one building</label>
        <UnitsInput
          id="building-units"
          units={units}
          draft={draft}
          edit={edit}
          change={onUnitsChange}
        />
      </div>
      <input
        aria-label="Adjust unit count"
        type="range"
        min={50}
        max={Math.max(2000, units)}
        step={1}
        value={units}
        onChange={(e) => {
          edit(e.target.value);
          onUnitsChange(+e.target.value);
        }}
      />
      {draft !== String(units) && (
        <small>Use 50 to 10,000 whole units. Showing {units} units.</small>
      )}
      {custom ? (
        <>
          <div className="flex justify-between gap-3 font-semibold">
            <span>Core · Included base</span>
            <span>$1.95</span>
          </div>
          <small>CAD per unit per month · $299 minimum before add-ons</small>
          <div className="modules">
            {extras.map(([label, c], i) => (
              <label key={label}>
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
                {label}
                <span>+{money(c / 100)}</span>
              </label>
            ))}
          </div>

          {cheaper && (
            <button className="rate-note" onClick={() => setPlan(best)}>
              Switch to {tiers[best].name} and save{" "}
              {money(price - total(units, best))}/mo →
            </button>
          )}
        </>
      ) : (
        <>
          <small>CAD per unit per month · Select a plan</small>
          <div className="rate-list">
            {tiers.map((t, i) => (
              <button
                key={t.name}
                aria-pressed={plan === i}
                onClick={() => setPlan(i)}
              >
                <span>
                  {t.name}
                  {!!regular(i) && <em>Launch</em>}
                </span>
                <span>
                  {!!regular(i) && <s>{money(regular(i) / 100)}</s>}
                  {i === enterprise && "From "}
                  {money(t.rate / 100)}
                </span>
              </button>
            ))}
          </div>
          <p key={plan} className="rate-note">
            {tiers[plan].features}
          </p>
          <small className="mb-4">
            {plan === enterprise
              ? "$650 building minimum. Final pricing by quote."
              : "Building minimum of " + money(tiers[plan].min) + " / month."}
            {!!regular(plan) &&
              (saved > 0
                ? " You save " + money(saved) + " / month."
                : " The minimum applies at both rates.")}
          </small>
        </>
      )}
      <div className="flex justify-between gap-3 flex-wrap items-center">
        <div aria-live="polite">
          {plan === enterprise ? "From " : ""}
          <b key={price}>{money(price)}</b> / mo
          <small>
            {money(price / units)} per unit · {units} units · before tax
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
                    (plan === enterprise ? "from " : "") +
                    "CAD " +
                    money(price) +
                    "/mo before tax",
                },
              }),
            );
            openBooking(plan === enterprise ? "quote" : "pilot");
          }}
        >
          {plan === enterprise ? "Request a quote" : "Request 60-day pilot"}
        </button>
      </div>
      <div className={`flex mt-4 gap-4 text-xs ${custom ? "justify-between" : "justify-center"}`}>
        {custom ? (
          <>
            <button onClick={() => choose([])}>Core only</button>
            <button onClick={() => choose(extras.map((_, i) => i))}>
              Select all modules
            </button>
          </>
        ) : (
          <button onClick={() => setPlan(-1)}>
            Choose individual modules →
          </button>
        )}
      </div>
    </div>
  );
}
