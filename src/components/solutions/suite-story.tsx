"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CalendarCheck,
  Headset,
  MessageCircle,
  Pause,
  PhoneCall,
  Play,
  ThermometerSnowflake,
  Check,
  BedDouble,
} from "lucide-react";
import { LyaOrb } from "@/components/brand/lya-orb";
import s from "./suite-story.module.css";

const duration = 5200;
const motion = "(prefers-reduced-motion: reduce)";
function subscribe(change: () => void) {
  const query = matchMedia(motion);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

// Each entry selects a room from the same six-window atlas as the home page.
// The corner stays fixed while the camera travels around the highlighted suite.
const floors = [
  [1, 2, 0],
  [3, 5, 1],
  [2, 0, 4],
  [4, 1, 5],
  [5, 3, 2],
];
function Facade({ connect }: { connect: boolean }) {
  return (
    <div className={s.building}>
      {floors.map((floor, i) => (
        <div className={s.floor} key={i}>
          {floor.map((texture, j) => {
            const target = i === 2 && j === 1;
            const room = target && !connect ? 3 : texture;
            return (
              <div className={s.suite} key={j} data-target={target || undefined}>
                <div
                  className={s.room}
                  style={{
                    backgroundPosition: (room % 2) * 100 + "% " + Math.floor(room / 2) * 50 + "%",
                  }}
                />
                <div className={s.wall} />
                <div className={s.slab} />
                <div className={s.glass} />
                <div className={s.rail} />
                {target && <div className={s.outline} />}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function SuiteStory({ connect, fr }: { connect: boolean; fr: boolean }) {
  const t = (en: string, french: string) => (fr ? french : en);
  const tour = [
    [
      MessageCircle,
      t("Chat", "Clavardage"),
      t("Visitor", "Visiteur"),
      t("Can I tour the two-bedroom on Saturday?", "Je peux visiter le 4 ½ samedi?"),
    ],
    [
      PhoneCall,
      t("Callback", "Rappel"),
      t("Lya · 6 pm", "Lya · 18 h"),
      t(
        "I’m calling about your tour. Does 11 am work?",
        "Je vous rappelle pour la visite. 11 h, ça vous va?",
      ),
    ],
    [
      CalendarCheck,
      t("Tour", "Visite"),
      t("Tour booked", "Visite réservée"),
      t("Saturday at 11 am. Meet us in the lobby.", "Samedi à 11 h. Rendez-vous dans le hall."),
    ],
  ] as const;
  const urgent = [
    [
      ThermometerSnowflake,
      t("No heat", "Panne"),
      t("Resident · 9 pm", "Locataire · 21 h"),
      t("The heat is out. It’s 14 °C in here.", "Le chauffage est en panne. Il fait 14 °C."),
    ],
    [
      Headset,
      t("Briefing", "En privé"),
      t("Lya · Private", "Lya · En privé"),
      t(
        "Alex, unit 604 has no heat. Can you take the call?",
        "Alex, le 604 est sans chauffage. Vous prenez l’appel?",
      ),
    ],
    [
      PhoneCall,
      t("Transfer", "Transfert"),
      t("Alex · On call", "Alex · De garde"),
      t(
        "I’ve got the call. I’ll send someone tonight.",
        "Je prends l’appel. J’envoie quelqu’un ce soir.",
      ),
    ],
  ] as const;
  const steps = connect ? tour : urgent;
  const [step, setStep] = useState(0);
  const [override, setOverride] = useState<boolean>();
  const [visible, setVisible] = useState(false);
  const reduced = useSyncExternalStore(
    subscribe,
    () => matchMedia(motion).matches,
    () => true,
  );
  const playing = override ?? !reduced;
  const running = playing && visible;
  const root = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const clock = useRef(0);
  const look = useRef({ x: 0, y: 0 });
  const orbit = useRef({ x: 0, y: 0 });
  const [Icon, , actor, message] = steps[step];

  useEffect(() => {
    const element = root.current!;
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { threshold: 0.1 },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  // A single clock drives the continuous orbit, dolly and chapter progress.
  // Stopping it holds the current pose, including the pointer offset.
  useEffect(() => {
    const rig = camera.current!;
    const bars = progress.current!;
    const badge = marker.current!;
    let frame = 0,
      last = performance.now();
    function draw(now: number) {
      // The first RAF timestamp can precede the effect within the same paint.
      const delta = Math.max(0, Math.min(now - last, 80));
      last = now;
      if (running) clock.current = (clock.current + delta) % (steps.length * duration);
      const chapter = clock.current / duration;
      const active = Math.floor(chapter);
      if (step !== active) setStep(active);
      const phase = (chapter / steps.length) * 2 * Math.PI;
      const smooth = 1 - Math.exp(-delta / 165);
      const offset = orbit.current;
      offset.x += (look.current.x - offset.x) * smooth;
      offset.y += (look.current.y - offset.y) * smooth;
      const sweep = connect ? Math.cos(phase) : Math.cos(phase + 0.55);
      const yaw = -31 - 13 * sweep + 7 * offset.x;
      const pitch = (connect ? -4 : 4) + 6 * Math.sin(phase) - 5 * offset.y;
      const zoom = 1.02 - 0.19 * Math.cos(phase + (connect ? 0.38 : 1.1));
      // Project the balcony corner onto the same focal plane as the CSS camera.
      const angle = (yaw * Math.PI) / 180;
      const cornerX = zoom * (19 * Math.cos(angle) + 5 * Math.sin(angle));
      const depth = zoom * (5 * Math.cos(angle) - 19 * Math.sin(angle));
      badge.style.left = Math.min(52, 34 + (cornerX * 155) / (155 - depth)) + "%";
      rig.style.transform = `rotateX(${pitch}deg) rotateY(${yaw}deg) scale3d(${zoom},${zoom},${zoom})`;
      bars.style.setProperty("--progress", String(chapter - active));
      if (running) frame = requestAnimationFrame(draw);
    }
    draw(last);
    return () => cancelAnimationFrame(frame);
  }, [running, step, steps.length, connect]);

  const playLabel = playing
    ? t("Pause animation", "Suspendre l’animation")
    : t("Play animation", "Reprendre l’animation");
  const unit = connect ? t("2 bedrooms", "4 ½") : t("Unit 604", "Logement 604");
  const Badge = step === 2 ? Check : connect ? BedDouble : ThermometerSnowflake;
  return (
    <div
      ref={root}
      className={s.story}
      data-running={running}
      data-mode={connect ? "connect" : "assist"}
      data-step={step}
      role="group"
      aria-label={
        connect
          ? t("Sample tour booking", "Exemple de visite")
          : t("Sample urgent call", "Exemple d’appel urgent")
      }
    >
      <div
        className={s.stage}
        onPointerMove={(event) => {
          if (!running) return;
          const box = event.currentTarget.getBoundingClientRect();
          look.current = {
            x: ((event.clientX - box.left) * 2) / box.width - 1,
            y: ((event.clientY - box.top) * 2) / box.height - 1,
          };
        }}
        onPointerLeave={() => {
          look.current = { x: 0, y: 0 };
        }}
        onPointerCancel={() => {
          look.current = { x: 0, y: 0 };
        }}
      >
        <div className={s.viewport} aria-hidden="true">
          <div className={s.camera} ref={camera}>
            <Facade connect={connect} />
          </div>
        </div>
        <svg aria-hidden="true" viewBox="0 0 100 64" className={s.signal}>
          <path d="M 43 33 C 61 33, 62 37, 82 37" />
          <path key={step} d="M 43 33 C 61 33, 62 37, 82 37" pathLength="1" />
        </svg>
        <div className={s.unit} ref={marker}>
          <Badge size={15} />
          {unit}
        </div>
        <div className={s.orb} aria-hidden="true">
          <LyaOrb
            state={step === 0 ? "listening" : "speaking"}
            size={88}
            decorative
            paused={!running}
          />
          <b>Lya</b>
        </div>
        <div className={s.speech} aria-live={running ? "off" : "polite"} aria-atomic="true">
          <div key={step}>
            <strong>
              <Icon size={15} />
              {actor}
              {(!connect || step === 1) && (
                <span className={s.voice} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </strong>
            {message}
          </div>
        </div>
      </div>
      <div className={s.timeline} ref={progress}>
        {steps.map(([Symbol, label], i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === step}
            data-past={i < step}
            onClick={() => {
              if (i === step) {
                setOverride(false);
                return;
              }
              clock.current = (i + 0.5) * duration;
              setStep(i);
              setOverride(false);
            }}
          >
            <i />
            {i < step ? <Check size={15} /> : <Symbol size={15} />}
            {label}
          </button>
        ))}
        <button
          type="button"
          className={s.play}
          aria-label={playLabel}
          title={playLabel}
          onClick={() => setOverride(!playing)}
        >
          {playing ? (
            <Pause size={15} fill="currentColor" />
          ) : (
            <Play size={15} fill="currentColor" />
          )}
        </button>
      </div>
    </div>
  );
}
