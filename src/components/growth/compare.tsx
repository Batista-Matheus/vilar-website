"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, KeyRound, Printer } from "lucide-react";
import { availability, moduleRates } from "@/lib/lya-pricing";
import { LyaOrb } from "../brand/lya-orb";
import { useBooking } from "../booking/booking-context";
import { providers, checklist } from "./comparison-data";
import styles from "./compare.module.css";

const categories = [
  ["all", "All providers", "Tous les fournisseurs"],
  ["reception", "AI reception", "Accueil par IA"],
  ["coordination", "Repair coordination", "Coordination des réparations"],
  ["operations", "Building operations", "Gestion d’immeubles"],
] as const;

function Source({ href, label }: { href: string; label: string }) {
  return (
    <a className={styles.source} href={href} target="_blank" rel="noopener noreferrer">
      {label} <ArrowUpRight size={15} aria-hidden />
    </a>
  );
}

export function Compare({ fr = false }: { fr?: boolean }) {
  const t = (en: string, french: string) => fr ? french : en;
  const lang = fr ? 1 : 0;
  const prefix = fr ? "/fr" : "";
  const { openWalkthrough } = useBooking();
  const [category, filter] = useState<(typeof categories)[number][0]>("all");
  const [picked, pick] = useState(providers[0].name);
  const [records, mark] = useState<Record<string, boolean[]>>({});
  const rows = providers.filter(p => category === "all" || p.category === category);
  const selected = rows.find(p => p.name === picked) ?? rows[0];
  const done = records[selected.name] ?? [];
  const access = moduleRates.find(m => m.slug === "vilar-access");
  const work = t("What the team can do", "Fonctions de gestion");
  const entry = t("Access control", "Contrôle d’accès");
  return (
    <div className={`growth g-compare ${styles.page}`} lang={fr ? "fr-CA" : "en-CA"}>
      <section className={`g-hero ${styles.intro}`}>
        <div className="g-wrap">
          <span className="g-tag">{t("Property management software", "Logiciels de gestion immobilière")}</span>
          <h1>{t("How does Vilar compare?", "Comment Vilar se compare-t-elle?")}</h1>
          <p>{t(
            "Compare how each provider handles resident calls, repairs and access at the front door.",
            "Comparez la gestion des appels des résidents, des réparations et des accès à l’immeuble."
          )}</p>
          <div className="g-switch" role="group" aria-label={t("Filter by task", "Filtrer par tâche")}>
            {categories.map(([key, en, french]) => (
              <button key={key} type="button" aria-pressed={category === key} aria-controls="comparison"
                onClick={() => filter(key)}>{t(en, french)}</button>
            ))}
          </div>
        </div>
      </section>
      <section id="example" className={`g-wrap ${styles.grid}`}>
        <span className="sr-only" role="status">
          {t(`Vilar and ${rows.length} other providers`, `Vilar et ${rows.length} autres fournisseurs`)}
        </span>
        <table id="comparison" className={styles.table} role="table">
          <caption className="sr-only">{t("Provider comparison", "Comparaison des fournisseurs")}</caption>
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">{t("Provider", "Fournisseur")}</th>
              <th scope="col" role="columnheader">{work}</th>
              <th scope="col" role="columnheader"><KeyRound size={17} aria-hidden /> {entry}</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            <tr className={styles.vilar} role="row">
              <th scope="row" role="rowheader">
                <span className={styles.brand}><LyaOrb size={34} decorative state="idle" />Vilar</span>
                <Link className={styles.source} href={prefix + "/pricing"}>{t("Compare plans", "Voir les tarifs")} →</Link>
              </th>
              <td role="cell">
                <span className={styles.label} aria-hidden>{work}</span>
                {t("Lya answers calls and opens tickets. Lya Pro coordinates repairs and follows up. Vilar OS adds building operations.",
                  "Lya répond aux appels et crée des billets. Lya Pro coordonne les réparations et les suivis. Vilar OS ajoute la gestion de l’immeuble.")}
              </td>
              <td role="cell">
                <span className={styles.label} aria-hidden>{entry}</span>
                <Link className={styles.module} href={prefix + "/vilar-access"}>Vilar Access <ArrowUpRight size={15} aria-hidden /></Link>
                {t("In the intercom simulation, Lya guides the caller. Vilar Access checks delivery PINs and one-time guest passes, then logs each approval or denial for the building manager.",
                  "Dans la simulation d’interphone, Lya guide la personne à l’entrée. Vilar Access vérifie les NIP de livraison et les codes d’invité à usage unique, puis consigne les autorisations et les refus pour le gestionnaire.")}
                {access && <Link className={styles.rate} href={prefix + "/pricing#modules"}>{availability(access.cents, fr)}</Link>}
              </td>
            </tr>
            {rows.map(p => (
              <tr key={p.name} role="row">
                <th scope="row" role="rowheader">{p.name}</th>
                <td role="cell">
                  <span className={styles.label} aria-hidden>{work}</span>
                  {p.overview[lang]}
                  <Source href={p.url} label={t("Product details", "Fiche du produit")} />
                </td>
                <td role="cell">
                  <span className={styles.label} aria-hidden>{entry}</span>
                  {p.evidence
                    ? <Source href={p.evidence.url} label={p.evidence.name} />
                    : <span className={styles.ask}>{t("Ask the provider", "À confirmer")}</span>}
                  {p.access[lang]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={styles.note}>{t(
          "Reviewed December 17, 2026. Questions flag details we couldn’t verify in the linked material. Confirm availability, compatible hardware, installation and fees for your building.",
          "Vérifié le 17 décembre 2026. Les questions portent sur des éléments que les sources citées ne précisent pas. Confirmez la disponibilité, le matériel compatible, l’installation et les frais pour votre immeuble."
        )}</p>
      </section>
      <section className={`g-piece g-paper ${styles.review}`} id="checklist">
        <div className="g-wrap g-grid">
          <div>
            <span className="g-tag">{t("Comparison checklist", "Liste de vérification")}</span>
            <h2>{t("Questions for your shortlist", "Questions à poser aux fournisseurs")}</h2>
            <label className={styles.choose}>
              {t("Track answers for", "Suivre les réponses de")}
              <select value={selected.name} onChange={e => pick(e.target.value)}>
                {rows.map(p => <option key={p.name}>{p.name}</option>)}
              </select>
            </label>
            <p aria-live="polite">{selected.name} · {done.filter(Boolean).length} {t("of", "sur")} {checklist.length} {t("reviewed", "vérifiés")}</p>
            <div className="g-acts">
              <button type="button" className="g-fill" onClick={() => window.print()}>
                <Printer size={17} aria-hidden />{t("Print comparison", "Imprimer la comparaison")}
              </button>
              <button type="button" onClick={openWalkthrough}>{t("Schedule a walkthrough", "Planifier une visite guidée")}</button>
            </div>
          </div>
          <div>
            {checklist.map((line, i) => (
              <label key={line[0]} className="g-check">
                <input type="checkbox" checked={!!done[i]} onChange={e => {
                  const next = [...done];
                  next[i] = e.target.checked;
                  mark({ ...records, [selected.name]: next });
                }} />
                <span><Check size={16} aria-hidden /></span>{line[lang]}
              </label>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
