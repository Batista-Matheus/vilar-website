"use client";
import { useState } from "react";
import { ArrowDown, ArrowRight, Check, Plus } from "lucide-react";
import {
  cad,
  monthlyCents,
  moduleRates,
  subscription,
} from "@/lib/lya-pricing";
import { useBooking } from "../booking/booking-context";
import { EnterpriseRow } from "./enterprise";
import Link from "next/link";
import { bill, tiers, subscriptionMonths, billingTerms, unitRateStartsAt } from "@/lib/rates";
import { BillingSwitch } from "./billing-switch";
import { Perpetual } from "./perpetual";
import products from "./products.json";
import styles from "./product-comparison.module.css";

const french = {
  descriptions: [
    "Répondez aux locataires et créez les demandes de service.",
    "Coordonnez les visites et vérifiez le résultat auprès des locataires.",
    "Gérez tout l’immeuble dans un espace commun.",
  ],
  core: [
    "Accueil téléphonique 24 h/24, 7 j/7",
    "Service multilingue",
    "SMS et courriel",
    "Triage des demandes d’entretien",
    "Création automatique de billets",
    "Intégration au logiciel de gestion (PMS)",
  ],
  pro: [
    "Application complète des locataires",
    "Appels aux fournisseurs",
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
  const [annual, setAnnual] = useState(true);
  const month = t(" / month", " / mois");
  const term = t("per unit per month", "par logement par mois");
  const pro = subscription(1, selected);
  const invoice = (i:number) => bill(count, i, i===1 ? pro.extraCents : 0, annual);
  const delta = invoice(1)-invoice(2);
  const period = annual ? t(" / year", " / an") : month;
  const multiplier = annual ? subscriptionMonths : 1;
  const text = fr ? french : products;
  const titles = fr
    ? ["Services inclus", "Tout Lya, plus", "Tout Lya Pro, plus"]
    : [
        "Included services",
        "Everything in Lya, plus",
        "Everything in Lya Pro, plus",
      ];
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
    if (!count) return;
    window.dispatchEvent(
      new CustomEvent("vilarQuote", {
        detail: {
          units: count,
          notes: [
            products.names[plan],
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
                  "Compare plans for your building, then choose any Lya Pro add-ons below.",
                  "Comparez les forfaits pour votre immeuble et choisissez les modules de Lya Pro ci-dessous.",
                )}
              </p>
            </div>
            <div>
              <label className={styles.counter}>
                {t("Number of units", "Nombre de logements")}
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
            {products.names.map((name, i) => {
              const rate = i === 1 ? pro.rate : monthlyCents[i];
              const threshold = unitRateStartsAt(i);
              const atMinimum = count > 0 && count < threshold;
              return (
                <article key={name}>
                  <div className={styles.name}>
                    <h2>{name}</h2>
                    {i === 1 && (
                      <em>{t("Most Popular", "Le plus populaire")}</em>
                    )}
                  </div>
                  <div className={styles.role}>
                    {(fr ? products.rolesFr : products.roles)[i]}
                  </div>
                  <div className={styles.rate}>{fmt(rate*multiplier)}</div>
                  <span>
                    {annual ? t("per unit per year","par logement par an") : term}
                    {i === 1 && selected.length > 0
                      ? t(" with add-ons", ", options comprises")
                      : ""}
                    {t(` for ${threshold}+ units`, ` dès ${threshold} logements`)}
                  </span>
                  <div className={styles.subtotal} aria-live="polite">
                    {total(i)}
                  </div>
                  {count > 0 && (annual || atMinimum) && (
                    <div className={styles.equivalent}>
                      ≈ {fmt(invoice(i) / (count * (annual ? 12 : 1)))} {term}
                    </div>
                  )}
                  <div className={styles.minimum}>
                    {t("Minimum per building","Minimum par immeuble")} · {fmt(tiers[i].min*multiplier)}{period}
                    {atMinimum && <b> {t("(applied)","(appliqué)")}</b>}
                  </div>
                  <p>{text.descriptions[i]}</p>
                  <strong>{titles[i]}</strong>
                  <ul>
                    {[text.core, text.pro, os][i].map((x) => (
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
                      disabled={!count}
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
                  <span>{fmt(monthlyCents[1]*multiplier)}</span>
                </div>
                <div className={styles.line}>
                  <span>
                    {t("Add-ons", "Options")} ({selected.length})
                  </span>
                  <span>+ {fmt(pro.extraCents*multiplier)}</span>
                </div>
                <div className={styles.line}>
                  <b>{t("Per unit", "Par logement")}</b>
                  <b>{fmt(pro.rate*multiplier)}</b>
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
                {count > 0 && count < unitRateStartsAt(1) && (
                  <div>{t("Base minimum applied","Minimum de base appliqué")} · {fmt(tiers[1].min*multiplier)}{period}</div>
                )}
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
