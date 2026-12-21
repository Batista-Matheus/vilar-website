"use client";
import { price as essentialsPrice } from "@/components/essentials/model";
import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Plus,
  Building2,
  House,
  Headset,
  MessagesSquare,
  Workflow,
  KeyRound,
  ChevronDown,
} from "lucide-react";
import { cad, moduleRates, subscription } from "@/lib/lya-pricing";
import { useBooking } from "../booking/booking-context";
import { EnterpriseRow } from "./enterprise";
import { WorkflowPreview } from "./workflow-preview";
import Link from "next/link";
import {
  bill,
  tiers,
  subscriptionMonths,
  billingTerms,
  planOrder,
  eligible,
  allowance,
  channels,
  connectOption,
  connectSaving,
  connectUsage,
  type Channel,
} from "@/lib/rates";
import { BillingSwitch } from "./billing-switch";
import { Perpetual } from "./perpetual";
import products from "./products.json";
import styles from "./product-comparison.module.css";

import { PricingTabs } from "./pricing-tabs";
import { estimate, licence } from "@/lib/permanent";
import { Inclusions } from "./inclusions";
import { MonthlyInclusions, UsageEstimator } from "./usage";

export function ProductComparison({ fr = false }: { fr?: boolean }) {
  const { openBooking } = useBooking();
  const [units, setUnits] = useState("100");
  const count = /^[1-9]\d{0,3}$|^10000$/.test(units) ? Number(units) : 0;
  const [selected, setSelected] = useState<string[]>([]);
  const t = (en: string, f: string) => (fr ? f : en);
  const fmt = (n: number) => cad(n, fr);
  const [annual, setAnnual] = useState(false);
  const [channel, setChannel] = useState<Channel>("chat");
  const [vilar, setVilar] = useState(false);
  const [chosenUsage, setUsagePlan] = useState(3);
  const usagePlan = vilar ? 2 : chosenUsage;
  const managed = count ? estimate(count, "permanent", 1, annual) : null;

  const option = connectOption(channel);
  const short = (cents: number) => {
    const amount = (cents / 100).toLocaleString(fr ? "fr-CA" : "en-CA", {
      minimumFractionDigits: cents % 100 ? 2 : 0,
      maximumFractionDigits: 2,
    });
    return fr ? amount + " $" : "$" + amount;
  };
  const month = t(" / month", " / mois");
  const term = t("per unit per month", "par logement par mois");
  const pro = subscription(1, selected);
  const invoice = (i: number) =>
    eligible(count, i) ? bill(count, i, i === 1 ? pro.extraCents : 0, annual, channel) : 0;
  const delta = invoice(1) - invoice(2);
  const period = annual ? t(" / year", " / an") : month;
  const multiplier = annual ? subscriptionMonths : 1;
  const titles = fr
    ? ["Chat + voix, et aussi", "Tout Assist, et aussi", "Tout Lya Pro, et aussi"]
    : ["Chat + Voice, plus", "Everything in Assist, plus", "Everything in Lya Pro, plus"];
  const connectFeatures = [
    t("Leasing questions and tour requests", "Location et demandes de visite"),
    t("Resident FAQs in multiple languages", "Questions courantes en plusieurs langues"),
    ...(channel === "both"
      ? [t("Requested callback after chat", "Rappel demandé après le clavardage")]
      : []),
  ];
  const total = (i: number) => (count ? fmt(invoice(i)) + period : "—");
  function request(plan: number) {
    if (!eligible(count, plan)) return;
    window.dispatchEvent(
      new CustomEvent("vilarQuote", {
        detail: {
          units: count,
          notes:
            [
              tiers[plan].name + (plan === 3 ? " · " + (fr ? option.fr : option.en) : ""),
              ...(plan === 1 ? pro.extras.map((m) => (fr ? m.fr : m.en)) : []),
            ].join(" + ") +
            " · " +
            total(plan) +
            (annual ? t(" prepaid", " payé à l’avance") : ""),
        },
      }),
    );
    openBooking("quote");
  }
  function toggle(slug: string) {
    setSelected((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  }
  const lyaPlans = planOrder.filter((i) => i !== 2);
  const [rentals, setRentals] = useState(3);
  const controls = (
    <div className={styles.controls}>
      <div>
        <label className={styles.counter}>
          {vilar
            ? t("OS & Permanent units", "Logements OS et Permanent")
            : t("Units per building", "Logements par immeuble")}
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
            {t("Enter 1 to 10,000 whole units.", "Entrez un nombre entier de 1 à 10 000.")}
          </p>
        )}
      </div>
      <BillingSwitch annual={annual} setAnnual={setAnnual} fr={fr} />
    </div>
  );
  function planCard(i: number) {
    const { name, path, min } = tiers[i];
    const available = eligible(count, i);
    const Icon = [Headset, Workflow, Building2, MessagesSquare][i];
    const details = [
      fr ? products.coreFr : products.core,
      fr ? products.proFr : products.pro,
      fr ? products.osFr : products.os,
      connectFeatures,
    ][i];
    const price = invoice(i);
    return (
      <article
        key={name}
        id={"plan-" + i}
        className={i === 1 || i === 2 ? styles.featured : undefined}
      >
        <div>
          <div className={styles.icon}>
            <Icon size={21} />
            <h2>{name}</h2>
          </div>
          <p className={styles.role}>
            {i === 2
              ? t("For property management teams", "Pour les équipes de gestion")
              : (fr ? products.rolesFr : products.roles)[i]}
          </p>
        </div>
        <div className={styles.price} aria-live="polite" aria-atomic="true">
          <strong className={price >= 10000000 ? styles.large : undefined}>
            {available ? short(price) : "—"}
          </strong>
          <span>
            {annual
              ? t("CAD / building / year", "CA / immeuble / an")
              : t("CAD / building / month", "CA / immeuble / mois")}
          </span>
          {i === 3 && (
            <select
              aria-label={t("Connect channels", "Canaux Connect")}
              className={styles.channels}
              value={channel}
              onChange={(e) => {
                setChannel(e.target.value as Channel);
                setUsagePlan(3);
              }}
            >
              {channels.map((c) => (
                <option value={c.id} key={c.id}>
                  {fr ? c.fr : c.en} · {available ? short(bill(count, 3, 0, annual, c.id)) : "—"}
                </option>
              ))}
            </select>
          )}
          <p>
            {i === 3 && count > tiers[i].included && (
              <b>{short(option.cents * multiplier)} · </b>
            )}
            {allowance(i, fr, annual, channel)}
          </p>
          {i === 3 && available && <small>{connectUsage(count, channel, fr)}</small>}
          {available &&
            i !== 3 &&
            (count > tiers[i].included || (selected.length > 0 && i === 1)) && (
              <small>
                {t("Base ", "Base ")}
                {short(min * multiplier)}
                {i === 1 && selected.length > 0 ? t(" + chosen modules", " + modules choisis") : ""}
              </small>
            )}
          {available && i === 3 && channel === "both" && (
            <small>
              {t("Bundle savings", "Économie du forfait")} · {short(connectSaving(count, annual))}
              {period}
            </small>
          )}
          {available && i !== 3 && (
            <small>
              ≈ {fmt(price / (count * (annual ? 12 : 1)))} {term}
            </small>
          )}
        </div>
        <div className={styles.included}>
          {i !== 3 && <h3>{titles[i]}</h3>}
          <ul>
            {details.map((x, j) => (
              <li key={x}>
                <Check size={16} aria-hidden />
                {i === 2 && j === 3 ? (
                  <Link className={styles.followUp} href={fr ? "/fr/finance" : "/finance"}>
                    {x}
                  </Link>
                ) : (
                  <span>{x}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <details className={styles.cardDetails}>
          <summary>
            {t("Monthly allowances", "Volumes mensuels")} <ChevronDown size={16} />
          </summary>
          <MonthlyInclusions
            plan={i}
            count={count}
            channel={channel}
            fr={fr}
            onSelect={() => {
              if (i !== 2) setUsagePlan(i);
            }}
          />
          {i !== 3 && (
            <p className={styles.example}>
              {
                [
                  t(
                    "“The heat is off.” Lya briefs the on-call manager and records the request.",
                    "« Je n’ai plus de chauffage. » Lya prévient le gestionnaire de garde et consigne la demande.",
                  ),
                  t(
                    "A quote exceeds your limit. Lya waits for approval before booking the repair.",
                    "Le devis dépasse votre limite. Lya attend votre approbation avant de réserver la visite.",
                  ),
                  t(
                    "Head Office sees which vacant units need work before the next move-in.",
                    "Le siège social voit quels logements vacants nécessitent des travaux avant l’emménagement.",
                  ),
                ][i]
              }
            </p>
          )}
        </details>
        <div className={styles.ctas}>
          {i === 1 ? (
            <a className={styles.quote} href="#modules">
              {t("Configure Lya Pro", "Configurer Lya Pro")} <ArrowDown size={16} />
            </a>
          ) : (
            <button
              disabled={!available}
              type="button"
              className={styles.quote}
              aria-label={t("Request a quote for ", "Demander un devis pour ") + name}
              onClick={() => request(i)}
            >
              {t("Request a quote", "Demander un devis")} <ArrowRight size={16} />
            </button>
          )}
          <Link href={(fr ? "/fr" : "") + path}>
            {t("Explore ", "Découvrir ")}
            {name} <ArrowUpRight size={14} />
          </Link>
        </div>
      </article>
    );
  }
  return (
    <>
      <section id="plans" className={styles.wrap} lang={fr ? "fr-CA" : "en-CA"}>
        <div className={styles.inner}>
          <PricingTabs fr={fr} vilar={vilar} choose={setVilar} />
          <div id="configure">{controls}</div>
          <section id="lya-ai" role="tabpanel" aria-labelledby="lya-tab" hidden={vilar}>
            <div className={styles.grid}>{lyaPlans.map(planCard)}</div>
          </section>
          <section id="vilar" role="tabpanel" aria-labelledby="vilar-tab" hidden={!vilar}>
            <div id="vilar-os" className={styles.grid}>
              <article id="essentials">
                <div>
                  <div className={styles.icon}>
                    <House size={21} />
                    <h2>Vilar Essentials</h2>
                  </div>
                  <p className={styles.role}>
                    {t(
                      "For landlords with 1–25 units",
                      "Pour les propriétaires de 1 à 25 logements",
                    )}
                  </p>
                </div>
                <div className={styles.price} aria-live="polite">
                  <strong>{short(essentialsPrice(rentals))}</strong>
                  <span>{t("CAD / account / month", "CA / compte / mois")}</span>
                  <p>
                    {t(
                      "3 units included, then $2 per extra unit. Monthly billing only.",
                      "3 logements inclus, puis 2 $ par logement de plus. Paiement mensuel seulement.",
                    )}
                  </p>
                </div>
                <div className={styles.included}>
                  <label className={styles.rentals} htmlFor="essentials-units">
                    {t("Units per account", "Logements par compte")}
                    <b>{rentals}</b>
                  </label>
                  <input
                    className={styles.slider}
                    id="essentials-units"
                    type="range"
                    min={1}
                    max={25}
                    value={rentals}
                    onChange={(e) => setRentals(Number(e.target.value))}
                  />
                  <ul>
                    {[
                      t("Rent balances and receipts", "Soldes et reçus de loyer"),
                      t("Repairs and tenant messages", "Réparations et messages des locataires"),
                      t("All properties in one account", "Un compte pour tous vos immeubles"),
                    ].map((x) => (
                      <li key={x}>
                        <Check size={16} />
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  className={styles.inlineLink}
                  href={(fr ? "/fr" : "") + "/landlords?units=" + rentals + "#essentials-price"}
                >
                  {t("Ask Lya · $9.95/mo by activation", "Lya · 9,95 $/mois sur activation")} <ArrowUpRight size={15} />
                </Link>
                <div className={styles.ctas}>
                  <Link
                    className={styles.quote}
                    href={(fr ? "/fr" : "") + "/landlords?units=" + rentals}
                  >
                    {t("Explore Essentials", "Découvrir Essentials")} <ArrowRight size={16} />
                  </Link>
                  <Link href="/essentials?demo=1">
                    {t("Try the demo", "Essayer la démo en anglais")} <ArrowUpRight size={14} />
                  </Link>
                </div>
              </article>
              {planCard(2)}
              <article id="permanent">
                <div>
                  <div className={styles.icon}>
                    <KeyRound size={21} />
                    <h2>Permanent</h2>
                  </div>
                  <p className={styles.role}>
                    {t(
                      "For teams buying a Vilar OS licence",
                      "Pour les équipes qui achètent une licence Vilar OS",
                    )}
                  </p>
                </div>
                <div className={styles.price} aria-live="polite">
                  <strong
                    className={managed && managed.upfront >= 10000000 ? styles.large : undefined}
                  >
                    {managed ? short(managed.upfront) : "—"}
                  </strong>
                  <span>
                    {t("CAD / building · one-time licence", "CA / immeuble · licence unique")}
                  </span>
                  <p>
                    {t(
                      "Includes 12 months of service. From month 13",
                      "12 mois de services inclus. Dès le 13ᵉ mois",
                    )}
                    <b>
                      {" "}
                      · {managed ? short(annual ? managed.yearly : managed.monthly) + period : "—"}
                    </b>
                  </p>
                </div>
                <div className={styles.included}>
                  <h3>
                    {t("Vilar OS under a perpetual licence", "Vilar OS sous licence perpétuelle")}
                  </h3>
                  <ul>
                    {[
                      t("Keep the purchased version", "Conservez la version acquise"),
                      t(
                        "Pay in full or in 3 or 6 instalments",
                        "Paiement unique ou en 3 ou 6 versements",
                      ),
                      t("Cloud, Lya, updates and support", "Nuage, Lya, mises à jour et soutien"),
                      t(
                        "Service renewals at " + licence.servicePercent + "% of Vilar OS",
                        "Renouvellement des services à " +
                          licence.servicePercent +
                          " % du tarif Vilar OS",
                      ),
                    ].map((x) => (
                      <li key={x}>
                        <Check size={16} />
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
                <a className={styles.inlineLink} href="#self-hosting">
                  {t("Self-hosting option", "Option d’autohébergement")} <ArrowDown size={15} />
                </a>
                <div className={styles.ctas}>
                  <a href="#licence" className={styles.quote}>
                    {t("Calculate licence cost", "Calculer la licence")} <ArrowDown size={16} />
                  </a>
                  <small>
                    {managed && (
                      <>
                        {t("5-year savings vs. OS", "Économie sur 5 ans par rapport à OS")} ·{" "}
                        {short(5 * (annual ? 1 : 12) * invoice(2) - managed.fiveYears)}
                      </>
                    )}
                  </small>
                </div>
              </article>
            </div>
          </section>
          <div className={styles.tools}>
            {/* Browsers can set the native open attribute for a fragment before hydration. */}
            <details suppressHydrationWarning className={styles.fold} hidden={!vilar}>
              <summary>
                {t("Permanent licence & self-hosting", "Licence Permanent et autohébergement")}
                <span aria-hidden>+</span>
              </summary>
              <Perpetual
                annual={annual}
                setAnnual={setAnnual}
                units={count || 100}
                change={(n) => setUnits(String(n))}
              />
            </details>
            <Inclusions fr={fr} channel={channel} vilar={vilar} />
            <details suppressHydrationWarning className={styles.fold}>
              <summary>
                {vilar
                  ? t("Estimate Vilar OS overages", "Estimer les dépassements de Vilar OS")
                  : t("Estimate usage and overages", "Estimer la consommation et les dépassements")}
                <span aria-hidden>+</span>
              </summary>
              <UsageEstimator
                plan={usagePlan}
                setPlan={setUsagePlan}
                channel={channel}
                setChannel={setChannel}
                units={units}
                setUnits={setUnits}
                count={count}
                annual={annual}
                price={invoice(usagePlan)}
                hasExtras={usagePlan === 1 && selected.length > 0}
                fr={fr}
              />
            </details>
            <details suppressHydrationWarning className={styles.fold} hidden={vilar}>
              <summary>
                {t("Configure Lya Pro add-ons", "Configurer les modules Lya Pro")}
                <span aria-hidden>+</span>
              </summary>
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
                          <b>+ {fmt(m.cents * multiplier)}</b>
                        </button>
                      );
                    })}
                  </div>
                  <small>
                    {annual
                      ? t("Per unit per prepaid year. ", "Par logement par année prépayée. ")
                      : t("Per unit per month. ", "Par logement par mois. ")}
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
                      <span>{count ? fmt(bill(count, 1, 0, annual)) : "—"}</span>
                    </div>
                    <div className={styles.line}>
                      <span>
                        {t("Add-ons", "Options")} ({selected.length})
                      </span>
                      <span>+ {count ? fmt(count * pro.extraCents * multiplier) : "—"}</span>
                    </div>
                    <div className={styles.line}>
                      <b>
                        {annual
                          ? t("Per unit per year", "Par logement par an")
                          : t("Per unit per month", "Par logement par mois")}
                      </b>
                      <b>{count ? fmt(invoice(1) / count) : "—"}</b>
                    </div>
                    <div className={styles.total}>{total(1)}</div>
                    <div>
                      {count
                        ? count +
                          (count === 1 ? t(" unit", " logement") : t(" units", " logements"))
                        : t("Check your unit count.", "Vérifiez le nombre de logements.")}
                    </div>
                    {count > 0 && delta >= 0 && (
                      <div className={styles.saving}>
                        {delta > 0
                          ? t(
                              "Save " + fmt(delta) + period + " with Vilar OS.",
                              "Économisez " + fmt(delta) + period + " avec Vilar OS.",
                            )
                          : t(
                              "Vilar OS includes all four modules for the same price.",
                              "Vilar OS inclut les quatre modules au même prix.",
                            )}
                      </div>
                    )}
                  </div>
                  <div className={styles.actions}>
                    {count > 0 && delta >= 0 && (
                      <button type="button" disabled={!count} onClick={() => request(2)}>
                        {t("Request Vilar OS", "Demander Vilar OS")} <ArrowRight size={16} />
                      </button>
                    )}
                    <button type="button" disabled={!count} onClick={() => request(1)}>
                      {t("Request a Lya Pro quote", "Demander un devis Lya Pro")}{" "}
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </details>
            <details suppressHydrationWarning className={styles.fold}>
              <summary>
                {t("Try an interactive example", "Essayer un exemple interactif")}
                <span aria-hidden>+</span>
              </summary>
              <WorkflowPreview fr={fr} />
            </details>
            <details suppressHydrationWarning className={styles.fold} hidden={!vilar}>
              <summary>
                {t("Enterprise pricing", "Tarifs pour grandes entreprises")}
                <span aria-hidden>+</span>
              </summary>
              <div className="tier-grid">
                <EnterpriseRow units={count || 100} />
              </div>
            </details>
          </div>
          <p className={styles.note}>
            {t(
              "Estimates in Canadian dollars before tax. Your quote confirms PMS compatibility, call and message allowances, overages, and any equipment or installation charges for Vilar Access.",
              "Estimations en dollars canadiens avant taxes. Le devis confirme la compatibilité du PMS, les volumes d’appels et de messages, les dépassements et les éventuels frais de matériel et d’installation de Vilar Access.",
            )}
          </p>
          <div className={styles.bottom}>
            <button type="button" onClick={() => openBooking(fr ? "fr" : "pilot")}>
              {t("Start a free 30-day pilot", "Essai gratuit de 30 jours")}
            </button>
            <Link href={fr ? "/fr/faq" : "/faq"}>
              {t("Pricing FAQ", "Questions sur les tarifs")}
            </Link>
            <a href={fr ? "/Vilar-Operations-FR.pdf" : "/Vilar-Operations-EN.pdf"} download>
              {t("Download price list (PDF)", "Télécharger les tarifs (PDF)")}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
