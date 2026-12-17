"use client";
import { useRef, useState, type PointerEvent } from "react";
import {
  BatteryFull,
  CalendarCheck,
  Check,
  CircleCheck,
  MessageCircle,
  RotateCcw,
  Signal,
  Wrench,
  Wifi,
} from "lucide-react";
import { LyaOrb } from "@/components/brand/lya-orb";
import Link from "next/link";

export function ResidentStory({
  fr = false,
  detail = false,
}: {
  fr?: boolean;
  detail?: boolean;
}) {
  const t = (en: string, f: string) => (fr ? f : en);
  const [step, show] = useState(0),
    [slot, choose] = useState(0),
    [resolved, finish] = useState<boolean | null>(null);
  const handset = useRef<HTMLDivElement>(null);
  const times = fr
    ? ["Mardi · 9 h", "Mercredi · 14 h"]
    : ["Tue · 9 AM", "Wed · 2 PM"];
  const steps = fr
    ? [
        [
          "Signaler un problème",
          "Le locataire décrit la panne. Lya crée une demande pour le bon logement.",
        ],
        [
          "Choisir une visite",
          "Lya contacte un fournisseur autorisé et propose deux plages horaires.",
        ],
        [
          "Vérifier le résultat",
          "Si le problème persiste, Lya rouvre la demande et relance le fournisseur.",
        ],
      ]
    : [
        [
          "Report the issue",
          "The resident describes the problem. Lya opens a ticket for the right unit.",
        ],
        [
          "Choose a time",
          "Lya contacts an approved technician and offers two times that work.",
        ],
        [
          "Confirm the fix",
          "If the repair didn’t hold, Lya reopens the ticket and follows up with the technician.",
        ],
      ];
  const icons = [MessageCircle, CalendarCheck, CircleCheck];
  function go(i: number) {
    show(i);
    finish(null);
    if (i === 0) choose(0);
  }
  function tilt(e: PointerEvent<HTMLDivElement>) {
    if (
      e.pointerType !== "mouse" ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      return;
    const r = e.currentTarget.getBoundingClientRect();
    if (handset.current)
      handset.current.style.transform =
        "rotateY(" +
        (((e.clientX - r.left) / r.width) * 20 - 10) +
        "deg) rotateX(" +
        (5 - ((e.clientY - r.top) / r.height) * 10) +
        "deg)";
  }
  const status =
    resolved === true
      ? t("Resolved", "Résolu")
      : resolved === false
        ? t("Reopened", "Rouverte")
        : step === 0
          ? t("New request", "Demande")
          : step === 1
            ? t("Scheduling", "Rendez-vous")
            : t("Visit complete", "Visite terminée");
  const words =
    resolved === true
      ? t(
          "Thanks! I’ve closed the ticket and saved the repair in your history.",
          "Merci! J’ai fermé la demande et enregistré la réparation.",
        )
      : resolved === false
        ? t(
            "I reopened your ticket and asked the technician to come back.",
            "J’ai rouvert la demande et rappelé le technicien.",
          )
        : step === 0
          ? t(
              "I’ve opened a ticket for your dishwasher. Shall I find a repair time?",
              "J’ai créé une demande pour le lave-vaisselle. On planifie la visite?",
            )
          : step === 1
            ? t(
                "The technician has two openings. Which time works for you?",
                "Le technicien propose deux visites. Laquelle préférez-vous?",
              )
            : t(
                "The technician replaced the pump. Is your dishwasher draining now?",
                "Le technicien a changé la pompe. L’eau s’évacue correctement?",
              );
  return (
    <section className="rs-story" id="resident-app">
      <div className="v15-wrap">
        <div className="v15-copy">
          <span className="v15-tag">
            {t("Resident App included", "Application incluse")} · Lya Pro &amp;
            Vilar OS
          </span>
          <h2>
            {t(
              "A repair, from the resident’s side.",
              "Une réparation vue par le locataire.",
            )}
          </h2>
          <div className="rs-steps">
            {steps.map(([title, body], i) => {
              const Icon = icons[i];
              return (
                <button
                  key={title}
                  type="button"
                  aria-pressed={step === i}
                  onClick={() => go(i)}
                >
                  <Icon size={21} />
                  <span>
                    <strong>{title}</strong>
                    <span>{body}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <Link
            className="v15-text"
            href={(fr ? "/fr" : "") + (detail ? "/pricing" : "/residents")}
          >
            {detail
              ? t("Compare plans", "Comparer les forfaits")
              : t("Explore the Resident App", "Découvrir l’application")}
          </Link>
        </div>
        <div
          className="rs-studio"
          onPointerMove={tilt}
          onPointerLeave={() =>
            handset.current?.style.removeProperty("transform")
          }
        >
          <div className="rs-device" ref={handset}>
            <div className="rs-case" />
            <div className="rs-display">
              <div className="rs-signal" aria-hidden="true">
                <b>9:41</b>
                <i />
                <Signal size={14} />
                <Wifi size={14} />
                <BatteryFull size={17} />
              </div>
              <div className="rs-bar">
                <LyaOrb
                  decorative
                  size={42}
                  state={step === 1 ? "speaking" : "idle"}
                />
                <div>
                  <b>Lya</b>
                  <small>
                    {t("Unit 703", "Logement 703")} · {t("Example", "Exemple")}
                  </small>
                </div>
                <button
                  onClick={() => go(0)}
                  aria-label={t("Restart example", "Recommencer")}
                >
                  <RotateCcw size={17} />
                </button>
              </div>
              <div className="rs-dialog" aria-live="polite">
                <div className="rs-ticket">
                  <Wrench size={17} />
                  {status}
                  <span>#1824</span>
                </div>
                <div className="rs-sent">
                  {step === 2
                    ? times[slot] + " ✓"
                    : t(
                        "My dishwasher won’t drain.",
                        "Mon lave-vaisselle ne se vide plus.",
                      )}
                </div>
                <div key={words} className="rs-said">
                  {words}
                </div>
              </div>
              <div className="rs-reply">
                {step === 0 ? (
                  <button onClick={() => go(1)}>
                    {t("Find a time", "Voir les horaires")}
                  </button>
                ) : step === 1 ? (
                  times.map((s, i) => (
                    <button
                      key={s}
                      onClick={() => {
                        choose(i);
                        go(2);
                      }}
                    >
                      {s}
                    </button>
                  ))
                ) : resolved === null ? (
                  <>
                    <button onClick={() => finish(true)}>
                      <Check size={15} />
                      {t("Fixed", "Réparé")}
                    </button>
                    <button onClick={() => finish(false)}>
                      {t("Still broken", "En panne")}
                    </button>
                  </>
                ) : (
                  <button onClick={() => go(0)}>
                    {t("Try again", "Recommencer")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
