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
import { tiers, planOrder, allowance } from "@/lib/rates";
import { essentialsBase, price, cash } from "../essentials/model";
import { ResidentStory } from "./resident-story";
import { BuildingMonitor } from "./building-monitor";
import products from "../pricing/products.json";

const { roles, rolesFr } = products;

type Local = { fr?: boolean };
function Decision({
  fr,
  action,
  decide,
}: Local & { action: Choice; decide: (choice: Choice) => void }) {
  const replacement = action === "replace";
  const amount = replacement ? 85 : 280;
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
              ? "Vous fixez les limites. Lya Pro relance les fournisseurs, planifie les visites autorisées et vérifie le résultat auprès du locataire. Si le devis dépasse le plafond, Lya le soumet au siège social pour approbation."
              : "You set the rules. Lya Pro follows up with vendors, schedules approved work and checks the result with the resident. When a quote exceeds your limit, Lya sends it to Head Office for approval."}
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
                ? "En cas de panne de chauffage, Lya appelle le gestionnaire de garde. S’il refuse l’appel, elle contacte le siège social."
                : "For a heating emergency, Lya calls the on-call building manager. If they decline, she calls Head Office."}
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
                  ? "Siège social"
                  : "Head Office"}
            </strong>
            <span>Simulation · 804</span>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h3>
              {replacement
                ? fr ? "Nouveau devis pour le lave-vaisselle" : "New dishwasher visit quote"
                : fr ? "Visite pour le lave-vaisselle" : "Dishwasher visit quote"}
            </h3>
            <div className="ly-cost">
              {fr ? amount + " $ CA" : "CAD $" + amount}{" "}
              <span>{fr ? "Limite de 150 $" : "$150 limit"}</span>
            </div>
            <p>
              {replacement
                ? fr
                  ? "Le nouveau devis respecte la limite. Lya propose au locataire deux créneaux avec l’autre fournisseur approuvé."
                  : "The new quote is within the limit. Lya offers the resident two visit times with the other approved vendor."
                : action === "approve"
                  ? fr
                    ? "Le siège social approuve 280 $ pour cette visite seulement. La limite reste à 150 $. Lya propose deux créneaux et le locataire choisit mardi à 10 h."
                    : "Head Office approved $280 for this visit only. The $150 limit stays in place. Lya offers two times and the resident picks Tuesday at 10 am."
                  : fr
                    ? "Lya a transmis le devis au siège social. Autorisez la visite ou demandez un autre devis."
                    : "Lya sent the quote to Head Office. Approve this visit or ask Lya for another quote."}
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
                  {fr ? "Autoriser 280 $" : "Approve $280"}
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
        <BuildingRide fr={fr} choice={action} onExit={leave} onPilot={start} />
      ) : (
        <section className="vilar-front" id="top">
          <h1 className="sr-only" style={{ margin: 0 }}>
            {fr
              ? "De l’appel à la réparation."
              : "From first call to repair."}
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
                {fr ? "Trouvez le forfait adapté à vos immeubles." : "Find the right plan for your rentals."}
              </h2>
              <div className="ly-tiers">
                {planOrder.map(i => {
                  const plan=tiers[i];
                  return <Link key={plan.name} className={i===1?"is-featured":undefined} href={(fr?"/fr":"")+plan.path}>
                    <h3>{plan.name}{i===1 && <em>{fr?"En vedette":"Featured"}</em>}</h3>
                    <strong>{(fr ? rolesFr : roles)[i]}</strong>
                    <p>{fr?plan.fr:plan.features}</p>
                    <span><b>{fr?"Dès ":"From "}{fr?plan.min/100+" $ CA":"CAD $"+plan.min/100}</b> {fr?"par immeuble par mois":"per building per month"}</span>
                    <small>{allowance(i,!!fr)}</small>
                  </Link>;
                })}
                <Link className="is-essentials" href={(fr ? "/fr" : "") + "/landlords"}>
                  <h3>Vilar Essentials<em>{fr ? "Nouveau" : "New"}</em></h3>
                  <strong>{fr ? "Propriétaires indépendants" : "Independent landlords"}</strong>
                  <p>{fr ? "Gérez les loyers, les réparations, les documents et les communications pour 1 à 25 logements." : "Manage rent, repairs, documents and tenant communication for 1–25 units."}</p>
                  <span><b>{fr ? "Dès " + essentialsBase.fr + " CA" : "From CAD " + essentialsBase.en}</b> {fr ? "par mois" : "per month"}</span>
                  <small>{fr ? "3 logements inclus, puis " + ((price(4) - price(3)) / 100).toFixed(2).replace(".", ",") + " $ par logement supplémentaire." : "3 units included, then " + cash(price(4) - price(3)) + " per extra unit."}</small>
                </Link>
              </div>
              <div className="ly-actions">
              <Link className="ly-btn" href={pricing}>
                {fr
                  ? "Comparer les tarifs et les options"
                  : "Compare plans and add-ons"}{" "}
                <ArrowRight size={16} />
              </Link>
              <Link className="v15-text" href={pricing + "#licence"}>
                {fr ? "Licence Vilar Permanent" : "Vilar Permanent licence"}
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
