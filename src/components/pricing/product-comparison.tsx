"use client";
import { useState } from "react";
import { ArrowDown, ArrowRight, Check, Plus } from "lucide-react";
import {
  cad,
  moduleRates,
  subscription,
} from "@/lib/lya-pricing";
import { useBooking } from "../booking/booking-context";
import { EnterpriseRow } from "./enterprise";
import { WorkflowPreview } from "./workflow-preview";
import Link from "next/link";
import { bill, tiers, subscriptionMonths, billingTerms, planOrder, eligible, allowance } from "@/lib/rates";
import { BillingSwitch } from "./billing-switch";
import { Perpetual } from "./perpetual";
import products from "./products.json";
import styles from "./product-comparison.module.css";

const french = {
  core: ["Textos et courriels bidirectionnels","Demandes reliées au PMS compatible","Suivi des demandes par l’équipe"],
  pro: [
    "Application complète des locataires",
    "Appels aux fournisseurs",
    "Approbation du siège social par visite",
    "Prise de rendez-vous autonome",
    "Suivi automatique",
    "Surveillance proactive",
    "Gestion des fournisseurs",
  ],
};
export function ProductComparison({ fr = false }: { fr?: boolean }) {
  const { openBooking } = useBooking();
  const [units, setUnits] = useState("100");
  const count = /^[1-9]\d{0,3}$|^10000$/.test(units) ? Number(units) : 0;
  const [selected, setSelected] = useState<string[]>([]);
  const t = (en: string, f: string) => (fr ? f : en);
  const fmt = (n: number) => cad(n, fr);
  const [annual, setAnnual] = useState(false);
  const month = t(" / month", " / mois");
  const term = t("per unit per month", "par logement par mois");
  const pro = subscription(1, selected);
  const invoice = (i:number) => eligible(count,i) ? bill(count, i, i===1 ? pro.extraCents : 0, annual) : 0;
  const delta = invoice(1)-invoice(2);
  const period = annual ? t(" / year", " / an") : month;
  const multiplier = annual ? subscriptionMonths : 1;
  const text = fr ? french : products;
  const titles = fr
    ? ["Tout Voice, plus", "Tout Assist, plus", "Tout Pro, plus","Services inclus"]
    : ["Everything in Voice, plus","Everything in Assist, plus","Everything in Pro, plus","Included services"];
  const voice=fr?["Appels multilingues 24 h/24","Triage des urgences","Transfert au gestionnaire de garde","Relais au siège social en cas de besoin"]:["24/7 multilingual calls","Maintenance triage","On-call building manager first","Head Office if no one answers"];
  const os = fr
    ? [
        "Les quatre modules ci-dessous",
        "Centre de décision",
        "Rappels de loyer et propositions de paiement",
        "Gestion du portefeuille",
        "Rapports du siège social",
      ]
    : [
        "All four add-ons below",
        "Decision centre",
        "Rent reminders and repayment proposals",
        "Portfolio management",
        "Head office reporting",
      ];
  const total = (i: number) => (count ? fmt(invoice(i)) + period : "—");
  function request(plan: number) {
    if (!eligible(count,plan)) return;
    window.dispatchEvent(
      new CustomEvent("vilarQuote", {
        detail: {
          units: count,
          notes: [
            tiers[plan].name,
            ...(plan === 1 ? pro.extras.map(m => fr ? m.fr : m.en) : []),
          ].join(" + ") + " · " + total(plan) + (annual ? t(" prepaid"," payé à l’avance") : ""),
        },
      }),
    );
    openBooking("quote");
  }
  function toggle(slug: string) {
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }
  return (
    <>
      <section id="plans" className={styles.wrap} lang={fr ? "fr-CA" : "en-CA"}>
        <div className={styles.inner}>
          <div className={styles.intro} id="configure">
            <div>
              <small>{t("SUBSCRIPTIONS", "ABONNEMENTS")}</small>
              <h1>
                {t("How much should Lya handle?", "Quel rôle confier à Lya?")}
              </h1>
              <p>
                {t(
                  "See your building’s total, then try a call, a repair approval or an amenity booking below.",
                  "Calculez le prix par immeuble, puis essayez un appel, une approbation ou une réservation ci-dessous.",
                )}
              </p>
            </div>
            <div>
              <label className={styles.counter}>
                {t("Units per building", "Logements par immeuble")}
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={units}
                  aria-invalid={!count}
                  onChange={(e) => setUnits(e.target.value)}
                />
              </label>
              {!count && (
                <p role="alert">
                  {t(
                    "Enter 1 to 10,000 whole units.",
                    "Entrez un nombre entier de 1 à 10 000.",
                  )}
                </p>
              )}
            </div>
          </div>
          <BillingSwitch annual={annual} setAnnual={setAnnual} fr={fr} />
          <div className={styles.grid}>
            {planOrder.map(i => {
              const {name,min}=tiers[i];
              const available=eligible(count,i);
              const capped=!!count && !available;
              return (
                <article key={name}>
                  <div className={styles.name}>
                    <h2>{name}</h2>
                    {i === 1 && (
                      <em>{t("Featured", "En vedette")}</em>
                    )}
                  </div>
                  <div className={styles.role}>
                    {(fr ? products.rolesFr : products.roles)[i]}
                  </div>
                  <div className={styles.rate} aria-live="polite">
                    {available?fmt(invoice(i)):capped?t("Up to 80 units","80 logements max."):"—"}
                  </div>
                  <span>{available?(annual?t("per building per year", "par immeuble par an"):t("per building per month","par immeuble par mois")):capped?t("For this building, start with Assist.","Pour cet immeuble, choisissez Assist."):""}
                    {i === 1 && selected.length > 0 ? t(" with add-ons", ", options comprises") : ""}
                  </span>
                  <div className={styles.subtotal}>
                    {t("Base ", "Base ")}{fmt(min*multiplier)}{period}
                  </div>
                  <div className={styles.minimum}>{allowance(i,fr,annual)}</div>
                  <div className={styles.equivalent}>
                    {available && <>≈ {fmt(invoice(i) / (count * (annual ? 12 : 1)))} {term}</>}
                  </div>
                  <p>{fr?tiers[i].fr:tiers[i].features}</p>
                  <strong>{titles[i]}</strong>
                  <ul>
                    {[text.core, text.pro, os, voice][i].map((x) => (
                      <li key={x}>
                        <Check size={17} aria-hidden />
                        {i === 2 && x === os[2] ? (
                          <Link className={styles.followUp} href={fr ? "/fr/finance" : "/finance"}>{x}</Link>
                        ) : <span>{x}</span>}
                      </li>
                    ))}
                  </ul>
                  {i === 1 ? (
                    <a className={styles.quote} href="#modules">
                      {t("Configure Lya Pro", "Configurer Lya Pro")}{" "}
                      <ArrowDown size={16} />
                    </a>
                  ) : (
                    <button
                      disabled={!available}
                      type="button"
                      className={styles.quote}
                      onClick={() => request(i)}
                    >
                      {t("Request a quote", "Demander un devis")} · {name}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
          <div className={styles.builder} id="modules">
            <div>
              <h2>{t("Lya Pro add-ons", "Modules de Lya Pro")}</h2>
              <p>
                {t(
                  "The Resident App is included. Choose any of these four options for all units, or get them all with Vilar OS.",
                  "L’application des locataires est incluse. Chaque option s’applique à tous les logements. Vilar OS comprend les quatre modules.",
                )}
              </p>
              <div className={styles.extras}>
                {moduleRates.map((m) => {
                  const on = selected.includes(m.slug),
                    Icon = on ? Check : Plus;
                  return (
                    <button
                      key={m.slug}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(m.slug)}
                    >
                      <Icon size={18} aria-hidden />
                      <span>{fr ? m.fr : m.en}</span>
                      <b>+ {fmt(m.cents*multiplier)}</b>
                    </button>
                  );
                })}
              </div>
              <small>
                {annual ? t("Per unit per prepaid year. ", "Par logement par année prépayée. ") : t("Per unit per month. ","Par logement par mois. ")}
                {billingTerms(fr)}
              </small>
            </div>
            <div className={styles.summary}>
              <div className={styles.topline}>
                <strong>Lya Pro</strong>
                <button
                  className={styles.reset}
                  disabled={!selected.length}
                  onClick={() => setSelected([])}
                  type="button"
                >
                  {t("Reset", "Réinitialiser")}
                </button>
              </div>
              <div aria-live="polite" aria-atomic="true">
                <div className={styles.line}>
                  <span>{t("Base price", "Tarif de base")}</span>
                  <span>{count?fmt(bill(count,1,0,annual)):"—"}</span>
                </div>
                <div className={styles.line}>
                  <span>
                    {t("Add-ons", "Options")} ({selected.length})
                  </span>
                  <span>+ {count?fmt(count*pro.extraCents*multiplier):"—"}</span>
                </div>
                <div className={styles.line}>
                  <b>{annual?t("Per unit per year","Par logement par an"):t("Per unit per month","Par logement par mois")}</b>
                  <b>{count?fmt(invoice(1)/count):"—"}</b>
                </div>
                <div className={styles.total}>{total(1)}</div>
                <div>
                  {count
                    ? count +
                      (count === 1
                        ? t(" unit", " logement")
                        : t(" units", " logements"))
                    : t(
                        "Check your unit count.",
                        "Vérifiez le nombre de logements.",
                      )}
                </div>
                {count > 0 && delta >= 0 && (
                  <div className={styles.saving}>
                    {delta > 0
                      ? t(
                          "Save " +
                            fmt(delta) +
                            period+" with Vilar OS.",
                          "Économisez " +
                            fmt(delta) +
                            period+" avec Vilar OS.",
                        )
                      : t(
                          "Vilar OS includes all four modules for the same price.",
                          "Vilar OS inclut les quatre modules au même prix.",
                        )}
                  </div>
                )}
              </div>
              <div className={styles.actions}>
                {delta >= 0 && (
                  <button
                    type="button"
                    disabled={!count}
                    onClick={() => request(2)}
                  >
                    {t("Request Vilar OS", "Demander Vilar OS")}{" "}
                    <ArrowRight size={16} />
                  </button>
                )}
                <button
                  type="button"
                  disabled={!count}
                  onClick={() => request(1)}
                >
                  {t("Request a Lya Pro quote", "Demander un devis Lya Pro")}{" "}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
          <WorkflowPreview fr={fr} />
          <div className="tier-grid">
            <EnterpriseRow units={count || 100} />
          </div>
          <p className={styles.note}>
            {t(
              "Estimates in Canadian dollars before tax. Your quote confirms PMS compatibility, call and message allowances, overages, and any equipment or installation charges for Vilar Access.",
              "Estimations en dollars canadiens avant taxes. Le devis confirme la compatibilité du PMS, les volumes d’appels et de messages, les dépassements et les éventuels frais de matériel et d’installation de Vilar Access.",
            )}
          </p>
          <div className={styles.bottom}>
            <button
              type="button"
              onClick={() => openBooking(fr ? "fr" : "pilot")}
            >
              {t("Start a free 30-day pilot", "Essai gratuit de 30 jours")}
            </button>
            <Link href={fr ? "/fr/faq" : "/faq"}>{t("Pricing FAQ", "Questions sur les tarifs")}</Link>
            <a href={fr ? "/Vilar-Operations-FR.pdf" : "/Vilar-Operations-EN.pdf"} download>
              {t("Download price list (PDF)", "Télécharger les tarifs (PDF)")}
            </a>
            <a href="#licence">
              {t(
                "Compare perpetual licences",
                "Comparer les licences perpétuelles",
              )}
            </a>
          </div>
        </div>
      </section>
      <Perpetual annual={annual} setAnnual={setAnnual} units={count || 100} change={(n) => setUnits(String(n))} />
    </>
  );
}
