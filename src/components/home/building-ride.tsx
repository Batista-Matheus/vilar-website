"use client";
import { useTour, floors, arrivals, exits, END } from "./use-tour";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
  RotateCcw,
  Pause,
  Play,
} from "lucide-react";
import { LyaOrb } from "../brand/lya-orb";
import { useBooking } from "../booking/booking-context";

export type Choice = "approve" | "replace" | null;
const units = ["204", "402", "604", "804"];
const copy = {
  en: [
    [
      "Building Manager · Shift briefing",
      "Your day at a glance.",
      "Two repairs confirmed, one return booked and one decision for you.",
      "204 · A backup vendor completed the repair.",
      "402 · Lya arranged a return visit.",
      "604 · The resident confirmed the fix.",
      "804 · A $480 quote is on hold.",
    ],
    [
      "No vendor response",
      "“The cabinet door is coming loose.”",
      "Lya asks an approved carpenter for two visit times.",
      "24 h · Lya follows up with the first vendor.",
      "48 h · An eligible backup offers two times.",
      "The resident chooses a visit and confirms the repair.",
      "Resolved with a backup",
    ],
    [
      "Return visit",
      "“The tap is still dripping.”",
      "The resident reports the leak again. Lya reopens the original ticket.",
      "Checks the previous repair.",
      "Asks the plumber for a no-charge return.",
      "Books the resident’s preferred time.",
      "Return booked · Awaiting repair",
    ],
    [
      "Routine repair",
      "“My ceiling light burned out.”",
      "Lya answers the call, checks the details and opens an electrical ticket.",
      "Checks the $85 quote against a $150 limit.",
      "Books Tuesday at 10 with the resident.",
      "Confirms the light works and closes the ticket.",
      "Resolved without manager input",
    ],
    [
      "Spending limit",
      "“My dishwasher won’t drain.”",
      "The quote is $480. Lya waits for your decision.",
      "Checks the $150 limit for this building.",
      "Flags the $330 difference for the manager.",
      "Offers two options in the decision centre.",
      "Needs you · Review quote",
    ],
  ],
  fr: [
    [
      "Sommaire du gestionnaire",
      "Votre bilan du jour.",
      "Deux réparations confirmées. Une visite de retour prévue. Un devis à approuver.",
      "204 · Le fournisseur de relève a terminé.",
      "402 · Lya a organisé une seconde visite.",
      "604 · Le locataire confirme la réparation.",
      "804 · Un devis de 480 $ est en attente.",
    ],
    [
      "Fournisseur sans réponse",
      "« La porte d’armoire se détache. »",
      "Lya crée une demande et sollicite deux créneaux auprès d’un menuisier autorisé.",
      "24 h · Lya relance le premier fournisseur.",
      "48 h · Un remplaçant propose deux heures.",
      "Le locataire choisit et confirme la réparation.",
      "Réglé par un remplaçant",
    ],
    [
      "Seconde visite",
      "« Le robinet fuit toujours. »",
      "Le locataire signale que la fuite persiste. Lya conserve le même dossier.",
      "Rouvre la demande initiale.",
      "Demande un retour gratuit du plombier.",
      "Réserve le créneau choisi par le locataire.",
      "Retour prévu · Travaux en attente",
    ],
    [
      "Entretien courant",
      "« Le plafonnier ne marche plus. »",
      "Lya répond à l’appel et crée une demande pour un électricien.",
      "Vérifie le devis de 85 $ et la limite de 150 $.",
      "Réserve mardi à 10 h avec le locataire.",
      "Confirme le résultat et ferme le dossier.",
      "Réglé sans le gestionnaire",
    ],
    [
      "Limite de dépenses",
      "« Le lave-vaisselle ne se vide plus. »",
      "Le fournisseur demande 480 $. Lya suspend la réservation avant toute dépense.",
      "Vérifie la limite de 150 $ de l’immeuble.",
      "Signale un dépassement de 330 $.",
      "Propose deux choix au gestionnaire.",
      "À décider · Examiner le devis",
    ],
  ],
};
function clock(seconds: number) {
  return "0:" + String(Math.floor(seconds)).padStart(2, "0");
}
export function BuildingRide({ fr, choice, onExit }: { fr: boolean; choice: Choice; onExit: () => void }) {
  const {
    root,
    slider,
    stage,
    intro,
    movie,
    cover,
    controls,
    time,
    failed,
    mode,
    index,
  } = useTour(true);
  const { openBooking } = useBooking();
  const t = (en: string, french: string) => (fr ? french : en);
  const titles = [
    t("Entrance", "Entrée"),
    t("Building Manager", "Gestionnaire"),
    ...units.map((id) => t("Unit ", "Logement ") + id),
  ];
  const [tag, headline, description, ...steps] =
    copy[fr ? "fr" : "en"][Math.max(index - 1, 0)];
  // The camera passes the odd floors between work orders.
  const floor = floors.filter(
    (t) => t <= time,
  ).length;
  const lobby = index === 1,
    final = index === 5;
  const running = mode === "tour" || mode === "chapter" || mode === "entrance";
  const complete = time >= END - 0.07;
  const playTitle = running
    ? t("Pause", "Pause")
    : complete
      ? t("Replay tour", "Revoir la visite")
      : t("Play tour", "Lire la visite");
  const Toggle = running ? Pause : complete ? RotateCcw : Play;
  const go = (n: number) => controls.current?.visit(n);
  const toggle = () =>
    running ? controls.current?.pause() : controls.current?.play();
  const done =
    choice === "approve"
      ? t("$480 approved for this job.", "480 $ autorisés pour ces travaux.")
      : t("Lya found an $85 alternative.", "Lya a obtenu un devis de 85 $.");
  const progress = (time - arrivals[index]) / (exits[index] - arrivals[index]);
  const step =
    choice && final
      ? 3
      : progress < 0.22
        ? 0
        : progress < 0.49
          ? 1
          : progress < 0.76
            ? 2
            : 3;
  const pause = () => controls.current?.pause();
  const start = () => {
    pause();
    openBooking(fr ? "fr" : "pilot");
  };
  return (
    <section
      className="vr"
      ref={root}
      id="building-tour"
      aria-label={t("Lya building tour", "Visite avec Lya")}
    >
      <div
        ref={stage}
        className="vr-stage"
        data-index={index}
        data-start={!index}
        data-cover={cover}
      >
        <div className="vr-art" aria-hidden="true">
          <video
            ref={movie}
            className="vr-reel"
            src="/film/ride.mp4"
            poster="/film/arrival.webp"
            preload="auto"
            muted
            playsInline
            disablePictureInPicture
          />
          <video
            ref={intro}
            className="vr-loop"
            src="/film/entrance.mp4"
            poster="/film/arrival.webp"
            preload="none"
            loop
            muted
            playsInline
            disablePictureInPicture
          />
          <div className="vr-shade" />
        </div>
        <div className="vr-top ly-width">
          <button className="vr-text vr-back" onClick={onExit}>
            <ArrowLeft size={16} /> {t("Back to home", "Retour à l’accueil")}
          </button>
          <button className="vr-text" onClick={start} hidden={!index}>
            {t("Free 30-day pilot", "Essai de 30 jours")}{" "}
            <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="vr-body ly-width">
          <div className="vr-welcome" hidden={!!index}>
            <div className="ly-kicker">
              {t("Canadian property management", "Gestion locative au Canada")}
            </div>
            <h1>
              {fr ? (
                <>
                  Voici <em>Lya.</em>
                  <br />
                  Votre employée IA.
                </>
              ) : (
                <>
                  Meet <em>Lya.</em>
                  <br />
                  Your AI employee.
                </>
              )}
            </h1>
            <p>
              {t(
                "Lya answers residents 24/7. With Lya Pro, she books repairs and follows up until the resident confirms the fix.",
                "Lya répond aux locataires jour et nuit. Avec Lya Pro, elle organise les visites et vérifie que le problème est réglé.",
              )}
            </p>
            <div className="ly-actions">
              <button
                className="ly-btn"
                onClick={() => {
                  if (mode === "tour") go(1);
                  else controls.current?.play();
                }}
              >
                <Play size={15} fill="currentColor" />
                {mode === "tour"
                  ? t("Manager briefing", "Bilan de gestion")
                  : t("Play full tour", "Voir la visite")}
              </button>
              <button className="ly-btn ly-alt" onClick={start}>
                {t("Free 30-day pilot", "Essai de 30 jours")}
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
          {!!index && (
            <div key={index} className="vr-case">
              <div className="ly-kicker">
                {titles[index]} · {tag}
              </div>
              <h2>{headline}</h2>
              <p>
                {final && choice
                  ? done
                  : lobby && choice
                    ? t(
                        "Two repairs confirmed, one return booked and no decisions pending.",
                        "Deux réparations confirmées. Un retour prévu. Aucune décision en attente.",
                      )
                    : description}
              </p>
              <div className="vr-log">
                <div className="vr-employee">
                  <LyaOrb
                    size={46}
                    decorative
                    state="speaking"
                    paused={!running && mode !== "manual"}
                  />
                  <strong>
                    {lobby
                      ? t("Lya’s activity", "Activité de Lya")
                      : t("Lya Pro · Work log", "Lya Pro · Suivi")}
                  </strong>
                  {lobby ? (
                    <small>{t("4 units", "4 logements")}</small>
                  ) : (
                    <button
                      className="vr-icon"
                      aria-label={t(
                        "Replay this repair",
                        "Revoir la réparation",
                      )}
                      onClick={() => go(index)}
                    >
                      <RotateCcw size={15} />
                    </button>
                  )}
                </div>
                {lobby ? (
                  steps.map((label, k) => (
                    <button
                      className="vr-row"
                      key={k}
                      onClick={() => go(k + 2)}
                    >
                      <span>{k === 3 && choice ? "804 · " + done : label}</span>
                      <ArrowRight size={16} />
                    </button>
                  ))
                ) : (
                  <>
                    {steps.slice(0, 3).map((label, k) => (
                      <button
                        key={k}
                        className="vr-row"
                        data-phase={
                          step > k ? "done" : step === k ? "active" : "next"
                        }
                        onClick={() =>
                          controls.current?.seek(
                            arrivals[index] +
                              [0.23, 0.54, 0.88][k] *
                                (exits[index] - arrivals[index]),
                          )
                        }
                      >
                        <span className="vr-check">
                          {step > k ? <Check size={14} /> : k + 1}
                        </span>
                        <span>
                          {final && choice && k === 2
                            ? t(
                                "Offers the resident two times.",
                                "Propose deux créneaux au locataire.",
                              )
                            : label}
                        </span>
                      </button>
                    ))}
                    {final ? (
                      <a
                        href="#decisions"
                        onClick={pause}
                        className="vr-result"
                      >
                        {choice
                          ? t("View decision", "Voir la décision")
                          : steps[3]}{" "}
                        <ArrowRight size={16} />
                      </a>
                    ) : (
                      <button
                        className="vr-result"
                        onClick={() => go(index + 1)}
                      >
                        {step === 3
                          ? steps[3]
                          : t("Next · ", "Suite · ") + titles[index + 1]}
                        <ArrowRight size={16} />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
        {!index ? (
          <button
            className="vr-orb"
            onClick={() => go(1)}
            aria-label={t("View Building Manager briefing", "Voir le bilan de gestion")}
          >
            <LyaOrb decorative size={56} state="speaking" paused={!running} />
            <span>
              {t("Manager briefing", "Bilan de gestion")}
              <ArrowRight size={14} />
            </span>
          </button>
        ) : (
          <div className="vr-floor" aria-hidden>
            <small>
              {floor === 0 ? t("Ground floor", "Rez-de-chaussée") : t("Floor", "Étage")}
            </small>
            <b key={floor}>{floor ? "0" + floor : t("G", "RDC")}</b>
          </div>
        )}
        <div className="vr-bottom ly-width">
          <div className="vr-seek">
            <button
              type="button"
              className="vr-icon"
              onClick={toggle}
              aria-label={playTitle}
              title={playTitle}
            >
              <Toggle size={18} fill={complete ? "none" : "currentColor"} />
            </button>
            <span className="vr-time">
              {clock(time)} <b>/ {clock(END)}</b>
            </span>
            <input
              aria-label={t("Tour timeline", "Progression de la visite")}
              aria-valuetext={titles[index] + " " + clock(time)}
              type="range"
              min={0}
              max={END}
              ref={slider}
              step={1/60}
              defaultValue={0}
              onChange={(e) => controls.current?.seek(+e.target.value)}
              style={{ backgroundSize: "0% 3px, 100% 3px" }}
            />
          </div>
          <nav
            className="vr-nav"
            aria-label={t("Building stops", "Étapes de la visite")}
          >
            <button
              aria-label={t("Previous stop", "Étape précédente")}
              disabled={!index}
              onClick={() => go(index - 1)}
            >
              <ChevronLeft size={16} />
            </button>
            {titles.map((s, i) => (
              <button
                key={s}
                aria-label={s}
                title={s}
                aria-current={i === index ? "step" : undefined}
                onClick={() => go(i)}
              >
                {!i ? <Building2 size={17} /> : i === 1 ? <span className="vr-role"><span className="vr-role-full">{s}</span><span className="vr-role-short">{t("Manager", "Gestion")}</span></span> : units[i - 2]}
              </button>
            ))}
            <button
              aria-label={t("Next stop", "Étape suivante")}
              disabled={final}
              onClick={() => go(index + 1)}
            >
              <ChevronRight size={16} />
            </button>
          </nav>
          <div className="vr-foot">
            <span className="vr-scroll">
              <ChevronDown size={16} />
              {t("Scroll to explore", "Défilez pour explorer")}
            </span>
            <a className="vr-skip" href="#decisions" onClick={pause}>
              {final
                ? t("Review quote", "Voir le devis")
                : t("Skip tour", "Passer la visite")}
              <ArrowDown size={15} />
            </a>
          </div>
        </div>
        {failed && (
          <p className="vr-error" role="status">
            {t(
              "Video unavailable. Select a unit to read its work log.",
              "Vidéo indisponible. Sélectionnez un logement pour lire le suivi.",
            )}
          </p>
        )}
      </div>
    </section>
  );
}
