"use client";
import { UnitsInput } from "@/components/pricing/units-input";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  ClipboardCheck,
  Users,
  Server,
  Download,
} from "lucide-react";
import { useBooking } from "@/components/booking/booking-context";
import { money, total } from "@/lib/rates";

const methods = [
  [1, 15, "One-time"],
  [3, 10, "3 months"],
  [6, 5, "6 months"],
] as const;
const services = [
  ["Vilar Cloud", "Hosting and backups", 149],
  ["Lya AI", "Text assistant and translation", 99],
  ["Support", "Help desk and upgrades", 99],
] as const;
const base = 89;
export function Perpetual({
  units,
  change,
}: {
  units: number;
  change: (n: number) => void;
}) {
  const { openBooking } = useBooking();
  const [draft, edit] = useState(String(units));
  useEffect(() => edit(String(units)), [units]);
  const [option, pay] = useState(0),
    [active, toggle] = useState([true, true, true]),
    [budget, setBudget] = useState("200"),
    [move, setMove] = useState("0");
  const [count, discount] = methods[option];
  const cents = units * base * (100 - discount),
    each = Math.round(cents / count),
    last = cents - each * (count - 1);
  const recurring = services.reduce((s, r, i) => s + (active[i] ? r[2] : 0), 0);
  const valid =
    active[0] || [move, budget].every((v) => /^\d{1,7}(\.\d{1,2})?$/.test(v));
  const cost =
      cents / 100 + 48 * recurring + (active[0] ? 0 : +budget * 48 + +move),
    subscription = 60 * total(units, 2);
  function request() {
    const notes = [
      "Perpetual Operations · feasibility review",
      units +
        " units · " +
        methods[option][2] +
        " · CAD " +
        money(cents / 100) +
        " total",
      active[0] ? "Vilar hosting" : "Customer hosting",
      services
        .filter((_, i) => active[i])
        .map((s) => s[0])
        .join(", ") || "No paid services",
      "From month 13 · CAD " + money(recurring) + "/mo to Vilar before tax",
    ].join("\n");
    window.dispatchEvent(
      new CustomEvent("vilarQuote", { detail: { units, notes } }),
    );
    openBooking("licence");
  }
  return (
    <section id="licence" className="perp" aria-labelledby="lic-title">
      <div className="perp-grid">
        <div className="perp-copy">
          <span className="eyeline">Perpetual Operations · Preview</span>
          <h2 id="lic-title">
            Buy once.
            <br />
            Keep operating.
          </h2>
          <p>
            Keep opening, assigning and closing work requests on your own
            server, even if you stop every paid Vilar service.
          </p>
          {[
            [
              ClipboardCheck,
              "Work requests stay active",
              "Residents submit photos and follow repairs. Staff can add notes, complete jobs and reopen tickets.",
            ],
            [
              Users,
              "Both portals stay yours to use",
              "Manage staff access, resident accounts, turnovers, manual inspections, bookings, parking and lockers.",
            ],
            [
              Server,
              "Choose where to run Vilar",
              "Use your own compatible server or keep Vilar Cloud. Move and test your installation before ending hosting.",
            ],
          ].map(([Icon, title, text]) => (
            <div className="perp-feature" key={String(title)}>
              <Icon aria-hidden="true" size={22} />
              <div>
                <strong>{String(title)}</strong>
                <p>{String(text)}</p>
              </div>
            </div>
          ))}
          <details>
            <summary>How does the licence work?</summary>
            <p>
              After a free 60-day pilot, the first payment is due at activation.
              Once paid in full, the installed version stays licensed to one
              building through changes of management. Ending services leaves any
              outstanding instalments due.
            </p>
            <p>
              Use your own infrastructure from day one or migrate with an
              installer, local sign-in and a restorable backup. Your team
              manages hosting, security and recovery when you self-host. We
              propose 36 months of critical application fixes, independent of
              paid support.
            </p>
          </details>
          <a download href="/Vilar-Operations-EN.pdf">
            <Download size={17} /> Download the proposal (PDF)
          </a>
        </div>
        <div className="perp-panel">
          <div className="perp-row">
            <label htmlFor="lic-count">Units in one building</label>
            <UnitsInput
              id="lic-count"
              units={units}
              draft={draft}
              edit={edit}
              change={change}
            />
          </div>
          {draft !== String(units) && (
            <small>
              Enter 50 to 10,000 whole units. Showing {units} units.
            </small>
          )}
          <input
            type="range"
            aria-label="Licence unit count"
            min={50}
            max={Math.max(2000, units)}
            value={units}
            onChange={(e) => change(+e.target.value)}
          />
          <div className="perp-row">
            <strong>Payment schedule</strong>
            <small>CAD $89 / unit base</small>
          </div>
          <div className="perp-methods">
            {methods.map(([n, d, label], i) => (
              <button
                key={n}
                aria-pressed={option === i}
                onClick={() => pay(i)}
              >
                {label}
                <span>{d}% off</span>
              </button>
            ))}
          </div>
          <div aria-live="polite" className="perp-bill" key={cents}>
            <small>Licence total · {units.toLocaleString("en-CA")} units</small>
            <b>{money(cents / 100)}</b>
            <span>
              {count === 1
                ? "Single payment at activation"
                : each === last
                  ? count + " payments of " + money(each / 100)
                  : count -
                    1 +
                    " × " +
                    money(each / 100) +
                    " + final " +
                    money(last / 100)}
            </span>
          </div>
          <strong>Choose services for month 13 onward</strong>
          <small>
            All three are included for the first year after activation. Keep
            only what you need.
          </small>
          {services.map(([title, desc, rate], i) => (
            <label className="perp-service" key={title}>
              <input
                type="checkbox"
                checked={active[i]}
                onChange={() =>
                  toggle(active.map((v, j) => (i === j ? !v : v)))
                }
              />
              <span>
                {title}
                <small>{desc}</small>
              </span>
              <span>${rate}/mo</span>
            </label>
          ))}
          {!active[0] && (
            <div className="perp-self">
              <strong>Self-hosted from month 13</strong>
              <small>
                Enter your own estimates. These costs are paid separately from
                Vilar.
              </small>
              <label className="perp-row">
                Hosting &amp; upkeep / mo
                <input
                  type="number"
                  min="0"
                  step=".01"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />
              </label>
              <label className="perp-row">
                One-time migration
                <input
                  type="number"
                  min="0"
                  step=".01"
                  value={move}
                  onChange={(e) => setMove(e.target.value)}
                />
              </label>
              {!valid && (
                <small role="alert">
                  Enter costs from $0 to $9,999,999 with up to two decimals.
                </small>
              )}
            </div>
          )}
          <div className="perp-row perp-month" aria-live="polite">
            <strong>Vilar from month 13</strong>
            <b>{money(recurring)}/mo</b>
          </div>
          <details open>
            <summary>Five-year comparison</summary>
            <div className="perp-row">
              <span>Licence + selected costs</span>
              <strong>{valid ? money(cost) : "—"}</strong>
            </div>
            <div className="perp-row">
              <span>Professional subscription</span>
              <strong>{money(subscription)}</strong>
            </div>
            <small>
              Licence plus 48 months of services and any self-hosting estimates
              vs. 60 months of Professional at $3.95/unit, $499 monthly minimum.
              Features differ. Rates held flat.
            </small>
          </details>
          <button className="v-btn" onClick={request}>
            Request a licence review <ArrowRight size={17} />
          </button>
          <small>
            Indicative CAD pricing before tax. Service estimates use a 200-unit
            building. Availability, usage limits and pricing require technical
            review and a signed quote. AI phone triage and OpenLobby are quoted
            separately.
          </small>
        </div>
      </div>
    </section>
  );
}
