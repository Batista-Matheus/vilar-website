"use client";

import { Scene } from "../experience";
import { useCallback, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  RotateCcw,
  ShieldCheck,
  Clock3,
} from "lucide-react";
import { useBooking } from "@/components/booking/booking-context";
import { BuildingRide, type Choice } from "./building-ride";
import { tiers } from "@/lib/rates";
import { ResidentStory } from "./resident-story";
import { BuildingMonitor } from "./building-monitor";
const roles = ["AI Receptionist", "AI Property Coordinator", "Property management platform"];
const rolesFr = ["Réceptionniste IA", "Coordonnatrice immobilière IA", "Plateforme de gestion immobilière"];

type Local = { fr?: boolean };
function Decision({
  fr,
  action,
  decide,
}: Local & { action: Choice; decide: (choice: Choice) => void }) {
  return (
    <section className="ly-decision" id="decisions">
      <div className="ly-width ly-split">
        <div className="ly-copy">
          <div className="ly-kicker">
            {fr ? "Centre de décision" : "Decision centre"}
          </div>
          <h2>
            {fr ? "Quand Lya vous consulte-t-elle?" : "When does Lya need you?"}
          </h2>
          <p>
            {fr
              ? "Vous fixez les limites. Lya Pro relance les fournisseurs, planifie les visites autorisées et vérifie le résultat auprès du locataire. Si le devis dépasse le plafond, c’est vous qui décidez."
              : "You set the rules. Lya Pro follows up with vendors, schedules approved work and checks the result with the resident. When a quote exceeds your limit, you decide."}
          </p>
          <div className="ly-rule">
            <Clock3 />
            <span>
              {fr
                ? "Aucune réponse? Lya relance le fournisseur après 24 h et cherche une relève après 48 h."
                : "No reply? Lya follows up after 24 hours and looks for a backup after 48."}
            </span>
          </div>
          <div className="ly-rule">
            <ShieldCheck />
            <span>
              {fr
                ? "Les urgences sont signalées à votre équipe. Vous pouvez prendre le relais ou suspendre Lya."
                : "Urgent issues go to your team. Take over a case or pause Lya at any time."}
            </span>
          </div>
        </div>
        <div className="ly-request">
          <div className="ly-request-head">
            <strong>
              {action
                ? fr
                  ? "Suivi de Lya"
                  : "Lya’s follow-up"
                : fr
                  ? "À décider"
                  : "Needs you"}
            </strong>
            <span>Simulation · 804</span>
          </div>
          <h3>
            {fr ? "Réparation du lave-vaisselle" : "Dishwasher repair quote"}
          </h3>
          <div className="ly-cost">
            {fr ? "480 $ CA" : "CAD $480"}{" "}
            <span>{fr ? "Limite de 150 $" : "$150 limit"}</span>
          </div>
          <div aria-live="polite">
            <p>
              {action === "replace"
                ? fr
                  ? "Lya obtient un devis de 85 $ d’un autre fournisseur approuvé et propose deux créneaux au locataire."
                  : "Lya gets an $85 quote from another approved vendor and offers the resident two visit times."
                : action === "approve"
                  ? fr
                    ? "Vous autorisez 480 $ pour ce travail. Lya propose deux créneaux au locataire. Votre limite reste à 150 $."
                    : "You approved $480 for this job. Lya offers the resident two visit times. Your $150 limit stays in place."
                  : fr
                    ? "Lya attend votre accord avant de réserver. Autorisez cette dépense ou demandez un autre devis."
                    : "Lya has put the booking on hold. Approve this expense or ask her to find another quote."}
            </p>
          </div>
          <div className="ly-actions">
            {action ? (
              <button className="ly-btn" onClick={() => decide(null)}>
                <RotateCcw size={16} />
                {fr ? "Réessayer" : "Try again"}
              </button>
            ) : (
              <>
                <button className="ly-btn" onClick={() => decide("approve")}>
                  {fr ? "Autoriser 480 $" : "Approve $480"}
                </button>
                <button
                  className="ly-btn ly-alt"
                  onClick={() => decide("replace")}
                >
                  {fr ? "Autre devis" : "Get another quote"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePage({ fr = false }: Local) {
  const { openBooking } = useBooking();
  const [action, decide] = useState<Choice>(null);
  const [view, setView] = useState<"opening" | "tour" | "return">("opening");
  const watch = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setView("tour");
  }, []);
  const leave = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setView("return");
  }, []);
  const start = () => openBooking(fr ? "fr" : "pilot");
  const pricing = fr ? "/fr/pricing" : "/pricing";
  const cta = fr ? "Essai gratuit de 30 jours" : "Start a free 30-day pilot";
  return (
    <div className="ly-site" lang={fr ? "fr-CA" : "en-CA"}>
      {view === "tour" ? (
        <BuildingRide fr={fr} choice={action} onExit={leave} />
      ) : (
        <section className="vilar-front" id="top">
          <h1 className="sr-only" style={{ margin: 0 }}>
            {fr
              ? "Chaque immeuble. Une plateforme."
              : "Every building. One platform."}
          </h1>
          <Scene
            mode="building"
            fr={fr}
            skipIntro={view === "return"}
            onTour={watch}
          />
        </section>
      )}
      {view === "tour" && <Decision fr={fr} action={action} decide={decide} />}
          <ResidentStory fr={fr} />
          <BuildingMonitor fr={fr} />
          {view !== "tour" && <Decision fr={fr} action={action} decide={decide} />}
          <section className="ly-overview" id="plans">
            <div className="ly-width">
              <div className="ly-kicker">
                {fr ? "Abonnements" : "Subscriptions"}
              </div>
              <h2>
                {fr ? "Choisissez le rôle de Lya." : "Choose Lya’s role."}
              </h2>
              <div className="ly-tiers">
                {tiers.map(({name,rate,min}, i) => (
                  <Link key={name} href={pricing + "#configure"}>
                    <h3>
                      {name}
                      {i===1 && <em>{fr ? "Le plus populaire" : "Most Popular"}</em>}
                    </h3>
                    <strong>{(fr ? rolesFr : roles)[i]}</strong>
                    <p>
                      {
                        (fr
                          ? [
                              "Accueillir les appels et créer les demandes.",
                              "Planifier les visites et suivre les travaux avec l’application des locataires incluse.",
                              "Gérer le portefeuille avec les quatre modules inclus.",
                            ]
                          : [
                              "Answer calls and open tickets.",
                              "Book repairs and follow up in the included Resident App.",
                              "Manage your portfolio with all four add-ons included.",
                            ])[i]
                      }
                    </p>
                    <span>
                      <b>{(rate / 100).toLocaleString(fr ? "fr-CA" : "en-CA", {style:"currency",currency:"CAD",currencyDisplay:"code"})}</b>{" "}
                      {fr ? "par logement par mois" : "per unit per month"}
                    </span>
                    <small>{fr ? "Minimum mensuel par immeuble de "+min/100+" $" : "$"+min/100+" monthly minimum per building"}</small>
                  </Link>
                ))}
              </div>
              <div className="ly-actions">
              <Link className="ly-btn" href={pricing}>
                {fr
                  ? "Comparer les tarifs et les options"
                  : "Compare plans and add-ons"}{" "}
                <ArrowRight size={16} />
              </Link>
              <Link className="v15-text" href={pricing + "#licence"}>
                {fr ? "Licences Permanent et Permanent Pro" : "Permanent and Permanent Pro licences"}
              </Link>
              </div>
            </div>
          </section>
      <section className="ly-bottom">
        <div className="ly-width">
          <h2>
            {fr
                ? "Essayez Lya dans un immeuble."
                : "Put Lya to work in one building."}
          </h2>
          <p>
            {fr
                ? "Pendant 30 jours, mesurez les délais de réponse et les demandes réglées sans intervention du gestionnaire."
                : "Track response times and repairs resolved without manager intervention over 30 days."}
          </p>
          <div className="ly-actions">
          <button className="ly-btn" onClick={start}>
            {cta}
            <ArrowUpRight size={18} />
          </button>
          <Link className="ly-btn ly-alt" href={fr ? "/fr/demo" : "/demo"}>
            {fr ? "Découvrir la démo" : "Try the interactive demo"}
            <ArrowRight size={17} />
          </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
