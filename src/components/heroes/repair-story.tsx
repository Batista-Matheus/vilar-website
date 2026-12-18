"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { useInView } from "framer-motion";
import {
  ArrowUpRight, CalendarCheck2, Check, CheckCheck, Lightbulb, Mail,
  MessageCircle, Pause, Phone, Play, RotateCcw, Wrench,
} from "lucide-react";
import { LyaOrb } from "@/components/brand/lya-orb";
import s from "./repair-story.module.css";

const channels = [
  [Mail, "Email", "Courriel"],
  [Phone, "Phone", "Téléphone"],
  [MessageCircle, "Resident app", "Appli"],
] as const;
const duration = 4800;
const motionPreference = () => window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribeToMotion(onChange: () => void) {
  const preference = motionPreference();
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

export function RepairStory({ fr = false, hidden = false }: { fr?: boolean; hidden?: boolean }) {
  const t = (en: string, french: string) => fr ? french : en;
  const [channel, setChannel] = useState(0);
  const [step, setStep] = useState(0);
  const [reopened, setReopened] = useState(false);
  const [paused, setPaused] = useState<boolean>();
  const scene = useRef<HTMLDivElement>(null);
  const visible = useInView(scene, { amount: 0.25 });
  const reduce = useSyncExternalStore(subscribeToMotion, () => motionPreference().matches, () => false);
  const play = !(paused ?? reduce);
  const running = play && visible && !hidden;
  const stages = [
    {
      label: t("Request", "Demande"), icon: Wrench,
      speech: t("My ceiling light is out.", "Mon plafonnier ne fonctionne plus."),
      title: t("Ticket opened", "Demande créée"),
      detail: t("Lya sends the request to an approved electrician.", "Lya contacte un électricien autorisé."),
    },
    {
      label: t("Quote", "Devis"), icon: CheckCheck,
      speech: t("I can do it for $85.", "Je peux le faire pour 85 $."),
      title: t("Within the $150 limit", "Sous le plafond de 150 $"),
      detail: t("Lya offers the resident two time slots.", "Lya propose deux créneaux au locataire."),
    },
    {
      label: t("Visit", "Visite"), icon: CalendarCheck2,
      speech: t("10 AM works for me.", "10 h me convient."),
      title: t("Visit booked", "Visite réservée"),
      detail: t("Lya confirms 10 AM with both parties.", "Lya confirme la visite de 10 h aux deux parties."),
    },
    {
      label: t("Follow-up", "Suivi"), icon: reopened ? RotateCcw : Lightbulb,
      speech: reopened ? t("It’s still out.", "Ça ne fonctionne toujours pas.") : t("It’s working again!", "Ça fonctionne à nouveau!"),
      title: reopened ? t("Ticket reopened", "Demande rouverte") : t("Repair confirmed", "Réparation confirmée"),
      detail: reopened ? t("Lya follows up with the same electrician.", "Lya relance le même électricien.") : t("The resident confirms the fix. Lya closes the ticket.", "Le locataire confirme. Lya ferme le dossier."),
    },
  ];
  const stage = stages[step];
  const [Source, en, french] = channels[channel];
  const last = step === stages.length - 1;
  const finished = last && !reopened;
  const pauseLabel = play ? t("Pause repair demo", "Suspendre la démo") : t("Play repair demo", "Lire la démo");

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep((step + 1) % stages.length), duration);
    return () => window.clearTimeout(timer);
  }, [running, step, channel, stages.length]);

  function selectStep(index: number) {
    setPaused(true);
    setReopened(false);
    setStep(index);
  }

  return (
    <div className={s.story} ref={scene} data-running={running}
      style={{ "--duration": duration + "ms" } as CSSProperties}
      role="group" aria-label={t("Lya Pro · Sample repair", "Lya Pro · Exemple de réparation")}>
      <div className={s.controls}>
        <div className={s.channels} role="group" aria-label={t("Request channel", "Canal de la demande")}>
          {channels.map(([Icon, name, label], i) => (
            <button type="button" key={name} aria-pressed={channel === i} onClick={() => {
              setChannel(i);
              setStep(0);
              setReopened(false);
            }}>
              <Icon size={16} />{fr ? label : name}
            </button>
          ))}
        </div>
        <button type="button" className={s.play} aria-label={pauseLabel} onClick={() => {
          if (reopened) { setStep(0); setReopened(false); }
          setPaused(play);
        }}>
          {play ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
      </div>

      <div className={s.stage} data-lit={finished}>
        <div className={s.room} aria-hidden="true">
          <Image unoptimized src="/models/resident.webp" width="1200" height="960" alt="" fetchPriority="high" />
          <div className={s.light}><i /><span /></div>
        </div>
        <div className={s.speech} key={channel + "-" + stage.speech}>
          <span>{step === 0 && <Source size={13} />}{step === 1
            ? t("Electrician", "Électricien")
            : t("Unit 604", "Logement 604")}{step === 0 && " · " + (fr ? french : en)}</span>
          {stage.speech}
        </div>
        <svg aria-hidden="true" className={s.wire} viewBox="0 0 100 60" preserveAspectRatio="none">
          <path d="M32 32 C40 32 44 43 55 43 S68 30 80 30" />
          <path key={step} pathLength="1" d="M32 32 C40 32 44 43 55 43 S68 30 80 30" />
          <circle cx="32" cy="32" r="0.9" />
        </svg>
        <div className={s.core}>
          <LyaOrb size={112} decorative paused={!running} state={step === 0 ? "listening" : "speaking"} />
          <b>Lya</b>
        </div>
      </div>

      <div className={s.result} aria-live={running ? "off" : "polite"} aria-atomic="true">
        <div key={stage.title} className={s.details}>
          <span className={s.badge}><stage.icon size={21} /></span>
          <div><strong>{stage.title}</strong><span>{stage.detail}</span></div>
        </div>
        {last ? (
          <button type="button" onClick={() => {
            if (reopened) { setStep(0); setReopened(false); setPaused(false); }
            else { setPaused(true); setReopened(true); }
          }}>
            {reopened ? t("Replay", "Rejouer") : t("Still out?", "En panne?")} <RotateCcw size={14} />
          </button>
        ) : (
          <a href="#example">{t("Set autonomy", "Autonomie")}<ArrowUpRight size={15} /></a>
        )}
      </div>
      <div className={s.steps} role="group" aria-label={t("Repair stage", "Étape de la réparation")}>
        {stages.map(({label}, i) => (
          <button key={label} type="button" aria-pressed={i === step} data-past={i < step}
            onClick={() => selectStep(i)}>
            <span className={s.track}><i key={channel + "-" + String(running)} /></span>
            {i < step && <Check size={13} />}{label}
          </button>
        ))}
      </div>
    </div>
  );
}
