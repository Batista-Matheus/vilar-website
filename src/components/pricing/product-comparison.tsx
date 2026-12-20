"use client";
import { essentialsBase, price as essentialsPrice } from "@/components/essentials/model";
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
  type Channel,
} from "@/lib/rates";
import { BillingSwitch } from "./billing-switch";
import { Perpetual } from "./perpetual";
import products from "./products.json";
import styles from "./product-comparison.module.css";

import { BuildingScene } from "../solutions/building-scene";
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
  const [channel, setChannel] = useState<Channel>("both");
  const [usagePlan, setUsagePlan] = useState(1);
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
    ? ["Chat + voix, et aussi", "Tout Assist, et aussi", "Tout Pro, et aussi"]
    : ["Chat + Voice, plus", "Everything in Assist, plus", "Everything in Pro, plus"];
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
      <article key={name} id={"plan-" + i} className={i === 1 ? styles.featured : undefined}>
        <div>
          <div className={styles.icon}>
            <Icon size={22} />
            {i === 1 && <em>{t("Featured", "En vedette")}</em>}
          </div>
          <h2>{name}</h2>
          <p className={styles.role}>{(fr ? products.rolesFr : products.roles)[i]}</p>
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
          <p>
            {i === 3
              ? (fr ? option.fr : option.en) +
                t(" · Flat rate per building", " · Tarif fixe par immeuble")
              : allowance(i, fr, annual)}
          </p>
          {available &&
            i !== 3 &&
            (count > tiers[i].included || (selected.length > 0 && i === 1)) && (
              <small>
                {t("Base ", "Base ")}
                {short(min * multiplier)}
                {i === 1 && selected.length > 0 ? t(" + chosen modules", " + modules choisis") : ""}
              </small>
            )}
          {i === 3 && (
            <small>
              {t("Plans from ", "À partir de ")}
              {short(min * multiplier)}
              {period}
            </small>
          )}
          {available && i !== 3 && (
            <small>
              ≈ {fmt(price / (count * (annual ? 12 : 1)))} {term}
            </small>
          )}
        </div>
        <MonthlyInclusions
          plan={i}
          count={count}
          channel={channel}
          fr={fr}
          onSelect={() => setUsagePlan(i)}
        />
        <div className={styles.included}>
          {i === 3 ? (
            <fieldset>
              <legend>{t("Choose your channels", "Choisissez vos canaux")}</legend>
              {channels.map((c) => (
                <label key={c.id}>
                  <input
                    type="radio"
                    name="channel"
                    checked={channel === c.id}
                    onChange={() => setChannel(c.id)}
                  />
                  <span>{fr ? c.fr : c.en}</span>
                  <b>{short(c.cents * multiplier)}</b>
                </label>
              ))}
              {channel === "both" && (
                <small>
                  {t(
                    "Save " +
                      short(connectSaving * multiplier) +
                      period +
                      " vs. buying both separately.",
                    "Économisez " +
                      short(connectSaving * multiplier) +
                      period +
                      " par rapport aux achats séparés.",
                  )}
                </small>
              )}
            </fieldset>
          ) : (
            <h3>{titles[i]}</h3>
          )}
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
        </div>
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
          <div className={styles.intro}>
            <div>
              <small>{t("PLANS & PRICING", "FORFAITS ET TARIFS")}</small>
              <h1>{t("Find your plan.", "Trouvez votre forfait.")}</h1>
              <p>
                {t(
                  "Compare plans for independent landlords, building teams and property managers. All prices are in Canadian dollars.",
                  "Comparez les forfaits pour propriétaires et gestionnaires d’immeubles. Tous les tarifs sont en dollars canadiens.",
                )}
              </p>
              <div className={styles.jumps}>
                <a href="#usage">
                  {t("Estimate overages", "Estimer les dépassements")} <ArrowDown size={14} />
                </a>
                <a
                  href="#features"
                  onClick={() => {
                    const d = document.querySelector<HTMLDetailsElement>("#features");
                    if (d) d.open = true;
                  }}
                >
                  {t("Compare features", "Comparer les fonctions")} <ArrowDown size={14} />
                </a>
                <a href="#licence">
                  {t("Perpetual licences", "Licences perpétuelles")} <ArrowDown size={14} />
                </a>
              </div>
            </div>
            <BuildingScene fr={fr} />
          </div>
          <nav
            className={styles.families}
            aria-label={t("Pricing by product", "Tarifs par produit")}
          >
            {[
              { name: "Lya AI", id: "lya-ai", Icon: Headset, base: short(tiers[3].min) },
              { name: "Vilar OS", id: "vilar-os", Icon: Building2, base: short(tiers[2].min) },
              {
                name: "Vilar Essentials",
                id: "essentials",
                Icon: House,
                base: fr ? essentialsBase.fr : essentialsBase.en,
              },
            ].map(({ id, name, Icon, base }) => (
              <a key={id} href={"#" + id}>
                <Icon size={22} aria-hidden />
                <span>
                  <strong>{name}</strong>
                  <small>
                    {t("From ", "Dès ")}
                    {base}
                    {month}
                  </small>
                </span>
                <ArrowDown size={18} aria-hidden />
              </a>
            ))}
          </nav>
          <section className={styles.family} id="lya-ai">
            <h2>Lya AI</h2>
            <p>
              {t(
                "Choose how Lya handles calls, resident questions and maintenance requests.",
                "Choisissez comment Lya gère les appels, les questions des résidents et les demandes d’entretien.",
              )}
            </p>
            <div id="configure">{controls}</div>
            <div className={styles.quick} aria-label={t("Jump to a plan", "Aller à un forfait")}>
              {lyaPlans.map((i) => (
                <a key={i} href={"#plan-" + i}>
                  {tiers[i].name.replace("Lya ", "")}
                </a>
              ))}
            </div>

            <div className={styles.grid}>{lyaPlans.map(planCard)}</div>
          </section>
          <section className={styles.family} id="vilar-os">
            <h2>Vilar OS</h2>
            <p>
              {t(
                "Manage building operations and reporting across your portfolio. Lya Pro is included.",
                "Gérez les opérations et les rapports pour tout votre parc immobilier. Lya Pro est inclus.",
              )}
            </p>
            {controls}
            <div className={styles.osGrid + " " + styles.grid}>{planCard(2)}</div>
          </section>
          <section className={styles.family + " " + styles.essentials} id="essentials">
            <div>
              <h2>Vilar Essentials</h2>
              <p>
                {t(
                  "Track rent, repairs and tenant messages for 1–25 units across all your properties.",
                  "Gérez les loyers, les réparations et les messages des locataires pour 1 à 25 logements, tous immeubles confondus.",
                )}
              </p>
              <p>
                {t(
                  "The first 3 units are included. Each additional unit is $2 a month. Lya is optional.",
                  "Les 3 premiers logements sont inclus. Chaque logement supplémentaire coûte 2 $ par mois. Lya est en option.",
                )}
              </p>
              <div className={styles.ctas}>
                <Link className={styles.quote} href={fr ? "/fr/landlords" : "/landlords"}>
                  {t("Explore Essentials", "Découvrir Essentials")} <ArrowRight size={16} />
                </Link>
                <Link href="/essentials?demo=1">
                  {t("Try the demo", "Essayer la démo en anglais")} <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
            <div className={styles.estimate}>
              <label htmlFor="essentials-units">
                {t("Units per account", "Logements par compte")} <b>{rentals}</b>
              </label>
              <input
                id="essentials-units"
                type="range"
                min={1}
                max={25}
                value={rentals}
                onChange={(e) => setRentals(Number(e.target.value))}
              />
              <output htmlFor="essentials-units">{short(essentialsPrice(rentals))}</output>{" "}
              {t("CAD / month", "CA / mois")}
              <Link href={(fr ? "/fr" : "") + `/landlords?units=${rentals}#essentials-price`}>
                {t("See Lya options", "Voir les options Lya")} <ArrowUpRight size={14} />
              </Link>
            </div>
          </section>
          <h2 className={styles.more}>
            {t("Lya AI & Vilar OS details", "Détails de Lya AI et Vilar OS")}
          </h2>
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
          <Inclusions fr={fr} channel={channel} />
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
                    ? count + (count === 1 ? t(" unit", " logement") : t(" units", " logements"))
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
            <button type="button" onClick={() => openBooking(fr ? "fr" : "pilot")}>
              {t("Start a free 30-day pilot", "Essai gratuit de 30 jours")}
            </button>
            <Link href={fr ? "/fr/faq" : "/faq"}>
              {t("Pricing FAQ", "Questions sur les tarifs")}
            </Link>
            <a href={fr ? "/Vilar-Operations-FR.pdf" : "/Vilar-Operations-EN.pdf"} download>
              {t("Download price list (PDF)", "Télécharger les tarifs (PDF)")}
            </a>
            <a href="#licence">
              {t("Compare perpetual licences", "Comparer les licences perpétuelles")}
            </a>
          </div>
        </div>
      </section>
      <Perpetual
        annual={annual}
        setAnnual={setAnnual}
        units={count || 100}
        change={(n) => setUnits(String(n))}
      />
    </>
  );
}
