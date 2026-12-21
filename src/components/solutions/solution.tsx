import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Headset,
  MessageCircle,
  MessagesSquare,
  PhoneCall,
  TicketCheck,
} from "lucide-react";
import { tiers, planOrder, channels, connectSaving, connectUnits, connectGrowth, connectUsage, allowance, monthlyUsage } from "@/lib/rates";
import { WorkflowPreview } from "../pricing/workflow-preview";
import { BuildingScene } from "./building-scene";
import s from "./solution.module.css";

export function solutionMeta(connect: boolean, fr = false) {
  const tier = tiers[connect ? 3 : 0];
  const en = tier.path,
    french = "/fr" + en;
  return {
    title:
      tier.name +
      " · " +
      (connect
        ? fr
          ? "Location et accueil"
          : "Leasing and resident questions"
        : fr
          ? "Demandes d’entretien"
          : "Maintenance intake"),
    description: fr ? tier.fr : tier.features,
    alternates: { canonical: fr ? french : en, languages: { "en-CA": en, "fr-CA": french } },
  };
}

export function Solution({ connect = false, fr = false }: { connect?: boolean; fr?: boolean }) {
  const t = (en: string, f: string) => (fr ? f : en);
  const plan = tiers[connect ? 3 : 0],
    prefix = fr ? "/fr" : "";
  const money = (cents: number) => (fr ? cents / 100 + " $ CA" : "CAD $" + cents / 100);
  const limits = monthlyUsage(connectUnits, connect ? 3 : 0, "both");
  const cards = connect
    ? [
        {
          Icon: MessageCircle,
          body: t(
            "Answer questions on your site about floor plans, visitor parking and amenities. Suggest tour times from an approved calendar.",
            "Répondez en ligne aux questions sur les plans, le stationnement et les espaces communs. Proposez des visites selon le calendrier approuvé.",
          ),
        },
        {
          Icon: PhoneCall,
          body: t(
            "Answer the building line around the clock in multiple languages. Explain rental details and collect tour requests by phone.",
            "Répondez au téléphone en plusieurs langues, jour et nuit. Expliquez les modalités de location et recueillez les demandes de visite.",
          ),
        },
        {
          Icon: CalendarDays,
          body: t(
            "Continue a chat by phone when a visitor requests it. Call now or at their preferred time to answer questions and book a tour.",
            "Poursuivez le clavardage par téléphone à la demande du visiteur. Appelez immédiatement ou à l’heure choisie pour organiser une visite.",
          ),
        },
      ]
    : [
        {
          Icon: MessagesSquare,
          title: t("Capture the request", "Recevoir la demande"),
          body: t(
            "Keep Connect’s two channels. Add SMS and email so residents can describe what happened and your team can reply.",
            "Gardez les deux canaux de Connect. Ajoutez les textos et les courriels pour que les résidents expliquent le problème et que votre équipe réponde.",
          ),
        },
        {
          Icon: Headset,
          title: t("Reach the right person", "Joindre la bonne personne"),
          body: t(
            "For urgent calls, Lya briefs the on-call manager. If no one answers, the next contact takes over according to your escalation rules.",
            "En cas d’urgence, Lya informe le gestionnaire de garde. En l’absence de réponse, elle suit votre procédure pour joindre la personne suivante.",
          ),
        },
        {
          Icon: TicketCheck,
          title: t("Track the work", "Suivre la demande"),
          body: t(
            "Create a ticket in a compatible property management system. Verified residents can ask about progress while your staff coordinates the repair.",
            "Créez un billet dans un logiciel de gestion compatible. Les résidents identifiés peuvent demander des nouvelles pendant que votre équipe coordonne la réparation.",
          ),
        },
      ];
  return (
    <div className={s.page} lang={fr ? "fr-CA" : "en-CA"}>
      <div className={s.hero}>
        <div className={s.inner}>
          <div>
            <span>{plan.name}</span>
            <h1>
              {connect
                ? t("From first question to booked tour.", "De la première question à la visite.")
                : t("Give every request a next step.", "Un suivi pour chaque demande.")}
            </h1>
            <p>
              {connect
                ? t(
                    "Lya answers prospective renters and residents using your building’s information. Visitors choose whether to stay in chat or request a call.",
                    "Lya répond aux candidats et aux locataires selon les renseignements de votre immeuble. Chacun peut rester en ligne ou demander un rappel.",
                  )
                : t(
                    "Lya collects the details, routes urgent calls and keeps residents informed. Your team decides who handles the repair.",
                    "Lya recueille les détails, transfère les appels urgents et informe les résidents. Votre équipe décide qui effectue les travaux.",
                  )}
            </p>
            <div className={s.actions}>
              <a href="#workflows">
                {t("Try an example", "Essayer un exemple")} <ArrowRight size={17} />
              </a>
              <Link href={prefix + "/pricing#plan-" + (connect ? 3 : 0)}>
                {t("Compare plans", "Comparer les forfaits")}
              </Link>
            </div>
          </div>
          <BuildingScene view={connect ? "connect" : "assist"} fr={fr} />
        </div>
      </div>
      <div className={s.inner}>
        <section className={s.offer}>
          <h2>
            {connect
              ? t("Choose how people reach you.", "Choisissez vos canaux.")
              : t(
                  "Everything in Connect, plus maintenance.",
                  "Tout Connect, avec le suivi de l’entretien.",
                )}
          </h2>
          <p>
            {connect
              ? t(
                  "Monthly prices for up to " + connectUnits + " units per building. Save at least " +
                    money(connectSaving(connectUnits)) +
                    " per month with both channels together.",
                  "Tarifs mensuels pour un maximum de " + connectUnits + " logements par immeuble. Économisez au moins " +
                    money(connectSaving(connectUnits)) +
                    " par mois en combinant les deux canaux.",
                )
              : money(plan.min) +
                t(" per building per month. ", " par immeuble par mois. ") +
                allowance(0, fr)}
          </p>
          <div className={s.cards}>
            {cards.map(({ Icon, body, ...rest }, i) => (
              <article key={i}>
                <Icon size={25} aria-hidden />
                <h3>{"title" in rest ? rest.title : fr ? channels[i].fr : channels[i].en}</h3>
                {connect && (
                  <>
                    <strong>{money(channels[i].cents)} · {connectUsage(connectUnits, channels[i].id, fr)}</strong>
                    <p>{allowance(3, fr, false, channels[i].id)} {connectGrowth(channels[i].id, fr)}</p>
                  </>
                )}
                <p>{body}</p>
              </article>
            ))}
          </div>
          <p className={s.terms}>
            {connect
              ? t(
                  "Chat + Voice includes both allowances. Callbacks use voice minutes. Private questions go to your secure channel.",
                  "Le forfait combiné inclut les deux volumes. Les rappels comptent dans les minutes. Les questions personnelles passent par votre canal sécurisé.",
                )
              : t(
                  `Up to 100 units, Assist includes ${limits.minutes} Lya minutes, ${limits.sms} SMS segments and unlimited website chat under fair use each month. Allowances grow with each additional unit. Prices exclude tax.`,
                  `Jusqu’à 100 logements, Assist inclut chaque mois ${limits.minutes} minutes avec Lya, ${limits.sms} segments SMS et le clavardage Web illimité selon un usage raisonnable. Les volumes augmentent avec chaque logement supplémentaire. Prix avant taxes.`,
                )}{" "}
            <Link href={prefix + "/pricing#usage"} className="underline">
              {t("See overage rates", "Voir les frais de dépassement")}
            </Link>
          </p>
        </section>
        <WorkflowPreview fr={fr} plan={plan.name} />
        <div className={s.next}>
          <h2>
            {connect
              ? t("Need urgent calls routed to staff?", "Besoin de transférer les urgences?")
              : t(
                  "Want Lya to coordinate the repair?",
                  "Lya peut-elle aussi organiser les travaux?",
                )}
          </h2>
          <Link href={prefix + tiers[connect ? 0 : 1].path}>
            {t("Explore ", "Découvrir ")}
            {tiers[connect ? 0 : 1].name} <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function SolutionLinks({ fr = false }: { fr?: boolean }) {
  return (
    <nav className={s.links} aria-label={fr ? "Forfaits Lya" : "Lya plans"}>
      {planOrder.map((i) => (
        <Link key={i} href={(fr ? "/fr" : "") + tiers[i].path}>
          {tiers[i].name} <ArrowRight size={15} />
        </Link>
      ))}
    </nav>
  );
}
