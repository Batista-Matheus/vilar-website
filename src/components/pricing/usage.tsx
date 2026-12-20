import { useState } from "react";
import { ArrowDown, MessageCircle, MessageSquareText, PhoneCall } from "lucide-react";
import { cad } from "@/lib/lya-pricing";
import {
  channels,
  monthlyUsage,
  monthlyOverages,
  overageCents,
  planOrder,
  tiers,
  type Channel,
  type Usage,
} from "@/lib/rates";
import s from "./usage.module.css";

const metrics = ["minutes", "sms", "chats"] as const;
const icons = { minutes: PhoneCall, sms: MessageSquareText, chats: MessageCircle };
const labels = (fr: boolean) => ({
  minutes: fr ? "Minutes avec Lya" : "Lya minutes",
  sms: fr ? "Segments SMS" : "SMS segments",
  chats: fr ? "Clavardage Web" : "Website chats",
});
const format = (value: number, fr: boolean) => value.toLocaleString(fr ? "fr-CA" : "en-CA");

type Selection = { plan: number; count: number; channel: Channel; fr: boolean };

export function MonthlyInclusions({
  plan,
  count,
  channel,
  fr,
  onSelect,
}: Selection & { onSelect: () => void }) {
  const limits = count ? monthlyUsage(count, plan, channel) : null;
  const names = labels(fr);
  const perUnit = tiers[plan].perUnit;
  return (
    <div className={s.included}>
      <h3>{fr ? "Inclus chaque mois" : "Included each month"}</h3>
      <dl aria-live="polite" aria-atomic="true">
        {metrics
          .filter((key) => plan !== 2 || key !== "chats")
          .map((key) => {
            const Icon = icons[key];
            const value = limits?.[key];
            return (
              <div key={key}>
                <dt>
                  <Icon size={14} aria-hidden />
                  {names[key]}
                </dt>
                <dd>
                  {value === "unlimited" ? (
                    fr ? (
                      "Illimité*"
                    ) : (
                      "Unlimited*"
                    )
                  ) : value == null ? (
                    <>
                      <span aria-hidden>—</span>
                      <span className="sr-only">{fr ? "Non inclus" : "Not included"}</span>
                    </>
                  ) : (
                    format(value, fr)
                  )}
                </dd>
              </div>
            );
          })}
      </dl>
      <p>
        {perUnit
          ? fr
            ? `Chaque logement au-delà de ${tiers[plan].included} ajoute ${format(perUnit.minutes, fr)} min et ${perUnit.sms} segments SMS.`
            : `Each unit over ${tiers[plan].included} adds ${format(perUnit.minutes, fr)} min and ${perUnit.sms} SMS segments.`
          : fr
            ? "Volumes fixes, quel que soit le nombre de logements."
            : "Allowances stay the same at any building size."}
      </p>
      <a href="#usage" onClick={onSelect}>
        {fr ? "Estimer les dépassements" : "Estimate overages"} <ArrowDown size={13} aria-hidden />
      </a>
    </div>
  );
}

type Props = Selection & {
  setPlan: (i: number) => void;
  setChannel: (channel: Channel) => void;
  units: string;
  setUnits: (units: string) => void;
  annual: boolean;
  price: number;
  hasExtras: boolean;
};

export function UsageEstimator({
  plan,
  setPlan,
  channel,
  setChannel,
  units,
  setUnits,
  count,
  annual,
  price,
  hasExtras,
  fr,
}: Props) {
  const t = (en: string, french: string) => (fr ? french : en);
  const names = labels(fr);
  const money = (cents: number) => cad(cents, fr);
  const limits = count ? monthlyUsage(count, plan, channel) : null;
  const [draft, setDraft] = useState({ minutes: "", sms: "", chats: "" });
  const usage: Usage = {
    minutes: Number(draft.minutes.replace(",", ".")),
    sms: Number(draft.sms),
    chats: Number(draft.chats),
  };
  const active = metrics.filter((key) => typeof limits?.[key] === "number");
  const invalid = (key: keyof Usage) =>
    draft[key] !== "" && !(key === "minutes" ? /^\d+(?:[.,]\d{0,2})?$/ : /^\d+$/).test(draft[key]);
  const charges = limits && !active.some(invalid) ? monthlyOverages(limits, usage) : null;
  const rates = {
    minutes: t("per extra minute", "par minute de plus"),
    sms: t("per extra SMS segment", "par segment SMS de plus"),
    chats: t("per extra Connect chat", "par conversation Connect de plus"),
  };

  return (
    <section id="usage" className={s.usage} aria-labelledby="usage-title">
      <h2 id="usage-title">
        {t("Estimate monthly overages", "Estimez les dépassements mensuels")}
      </h2>
      <p>
        {t(
          "Enter a full month of usage for one building. You pay extra only for the amount above each allowance.",
          "Indiquez l’utilisation d’un immeuble sur un mois complet. Seul le volume qui dépasse chaque forfait est facturé en supplément.",
        )}
      </p>
      <div className={s.rates}>
        {metrics
          .filter((key) => plan !== 2 || key !== "chats")
          .map((key) => {
            const Icon = icons[key];
            return (
              <div key={key}>
                <Icon size={17} aria-hidden />
                <b>{money(overageCents[key])}</b> {rates[key]}
              </div>
            );
          })}
      </div>
      <div className={s.layout}>
        <div>
          <div className={s.controls}>
            <label>
              {t("Plan", "Forfait")}
              {plan === 2 ? (
                <strong>Vilar OS</strong>
              ) : (
                <select
                  value={plan === 3 ? channel : plan}
                  onChange={(e) => {
                    const chosen = channels.find((c) => c.id === e.target.value);
                    if (chosen) setChannel(chosen.id);
                    setPlan(chosen ? 3 : Number(e.target.value));
                  }}
                >
                  {planOrder
                    .filter((i) => i !== 2)
                    .map((i) =>
                      i === 3 ? (
                        channels.map((c) => (
                          <option key={c.id} value={c.id}>
                            Connect · {fr ? c.fr : c.en}
                          </option>
                        ))
                      ) : (
                        <option key={i} value={i}>
                          {tiers[i].name}
                        </option>
                      ),
                    )}
                </select>
              )}
            </label>
            <label>
              {t("Units", "Logements")}
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={units}
                aria-invalid={!count}
                onChange={(e) => setUnits(e.target.value)}
              />
            </label>
          </div>
          {!count && (
            <p role="alert">
              {t("Enter 1 to 10,000 whole units.", "Entrez un nombre entier de 1 à 10 000.")}
            </p>
          )}
          {limits &&
            active.map((key) => {
              const limit = Number(limits[key]);
              const ratio = invalid(key) ? 0 : usage[key] / limit;
              const status = ratio >= 1 ? "full" : ratio >= 0.8 ? "near" : "low";
              return (
                <div key={key} className={s.metric} data-status={status}>
                  <label>
                    <span>
                      {names[key]}
                      <small>
                        {format(limit, fr)} {t("included", key === "sms" ? "inclus" : "incluses")}
                      </small>
                    </span>
                    <input
                      inputMode={key === "minutes" ? "decimal" : "numeric"}
                      type="text"
                      aria-label={names[key]}
                      placeholder="0"
                      value={draft[key]}
                      maxLength={9}
                      aria-invalid={invalid(key)}
                      onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                    />
                  </label>
                  {invalid(key) ? (
                    <p role="alert">
                      {key === "minutes"
                        ? t(
                            "Use positive minutes or zero, with up to two decimal places.",
                            "Entrez zéro ou un nombre positif avec deux décimales au plus.",
                          )
                        : t(
                            "Use a whole number of zero or more.",
                            "Entrez un nombre entier positif ou zéro.",
                          )}
                    </p>
                  ) : (
                    <>
                      <div className={s.track} aria-hidden>
                        <div style={{ width: Math.min(ratio * 100, 100) + "%" }} />
                      </div>
                      <div className={s.detail}>
                        {ratio > 1
                          ? t(
                              format(usage[key] - limit, fr) + " over",
                              "Dépassement de " + format(usage[key] - limit, fr),
                            )
                          : ratio === 1
                            ? t("100% used", "100 % utilisés")
                            : ratio >= 0.8
                              ? t("80% or more used", "80 % ou plus utilisés")
                              : t(
                                  format(limit - usage[key], fr) + " left",
                                  "Solde de " + format(limit - usage[key], fr),
                                )}
                        <b>{charges ? "+ " + money(charges[key]) : "—"}</b>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
        </div>
        <div className={s.summary} aria-live="polite" aria-atomic="true">
          <h3>
            {tiers[plan].name}
            {plan === 3 && " · " + channels.find((c) => c.id === channel)?.[fr ? "fr" : "en"]}
          </h3>
          <div>
            {annual
              ? t("Annual prepayment", "Paiement annuel")
              : t("Monthly plan", "Forfait mensuel")}
            <b>{count ? money(price) : "—"}</b>
          </div>
          {hasExtras && (
            <a href="#modules">{t("Includes selected add-ons", "Modules choisis inclus")}</a>
          )}
          <div>
            {t("This month’s overages", "Dépassements du mois")}
            <b>{charges ? "+ " + money(charges.total) : "—"}</b>
          </div>
          <footer>
            {annual
              ? t("Monthly equivalent", "Équivalent mensuel")
              : t("Estimated monthly total", "Total mensuel estimé")}
            <strong>{charges ? money(price / (annual ? 12 : 1) + charges.total) : "—"}</strong>
            {annual && (
              <small>
                {t(
                  "Annual price divided by 12, plus this month’s overages. Allowances reset and overages are billed monthly.",
                  "Prix annuel divisé par 12, plus les dépassements du mois. Les volumes sont renouvelés et les dépassements facturés chaque mois.",
                )}
              </small>
            )}
          </footer>
        </div>
      </div>
      <div className={s.rules}>
        <p>
          {t(
            "Only time with Lya counts, including callbacks. Direct calls to staff and human conversations after transfer are excluded. Emergency transfers carry no separate fee, even above the allowance.",
            "Seul le temps avec Lya compte, rappels compris. Les appels directs au personnel et les échanges après transfert sont exclus. Les transferts d’urgence restent sans supplément même en cas de dépassement.",
          )}
        </p>
        <p>
          {t(
            "Each SMS segment sent or received counts. A long message can use multiple segments. Resident App messages are included with Lya Pro and Vilar OS.",
            "Chaque segment SMS envoyé ou reçu compte. Un long texto peut contenir plusieurs segments. Les messages dans l’appli sont inclus avec Lya Pro et Vilar OS.",
          )}
        </p>
        <p>
          {t(
            "* Unlimited website chat is subject to fair use. Connect counts each website conversation once, regardless of how many messages it contains.",
            "* Le clavardage Web illimité est soumis à une utilisation raisonnable. Connect compte chaque conversation Web une seule fois, quel que soit le nombre de messages.",
          )}
        </p>
      </div>
    </section>
  );
}
