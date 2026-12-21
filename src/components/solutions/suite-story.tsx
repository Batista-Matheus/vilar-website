"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  BedDouble,
  CalendarCheck,
  CalendarDays,
  Check,
  Headset,
  LockKeyhole,
  MessageCircle,
  Pause,
  PhoneCall,
  PhoneIncoming,
  Play,
} from "lucide-react";
import { LyaOrb } from "@/components/brand/lya-orb";
import s from "./suite-story.module.css";

const motion = "(prefers-reduced-motion: reduce)";
function subscribe(change: () => void) {
  const media = matchMedia(motion);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

const models = {
  home: [544, 368, 36],
  resident: [360, 308, 24],
  alex: [360, 308, 24],
} as const;
type Model = keyof typeof models;
function Diorama({ model }: { model: Model }) {
  const [width, height] = models[model];
  return (
    <canvas
      width={width}
      height={height}
      aria-hidden="true"
      data-model={model}
      className={s.diorama}
      style={{ backgroundImage: "url(/models/lya-" + model + ".webp)" }}
    />
  );
}

// Each atlas is six columns of Blender camera positions. Keep the small
// first frame visible unless playback actually needs the full camera arc.
function createOrbit(canvas: HTMLCanvasElement) {
  const model = canvas.dataset.model as Model;
  const [w, h, count] = models[model];
  const ctx = canvas.getContext("2d");
  const sheet = new Image();
  sheet.src = "/models/lya-" + model + "-orbit.webp";
  const draw = (index: number, alpha: number) => {
    if (!ctx) return;
    ctx.globalAlpha = alpha;
    ctx.drawImage(sheet, (index % 6) * w, Math.floor(index / 6) * h, w, h, 0, 0, w, h);
  };
  let last = -1;
  return (position: number) => {
    // Blend neighbouring views to smooth slow motion without a larger atlas.
    const frame = Math.round(position * (count - 1) * 8) / 8;
    if (frame === last || !ctx || !sheet.complete || !sheet.naturalWidth) return;
    const index = Math.floor(frame);
    const mix = frame - index;
    ctx.clearRect(0, 0, w, h);
    draw(index, 1 - mix);
    if (mix) {
      ctx.globalCompositeOperation = "lighter";
      draw(index + 1, mix);
      ctx.globalCompositeOperation = "source-over";
    }
    if (last === -1) canvas.style.backgroundImage = "none";
    last = frame;
  };
}

// The middle chapter shows both sides of the exchange. A booking or
// transfer is never displayed until the visitor or manager has agreed.
const times = [0, 5000, 11600, 14900, 20800];
const starts = [0, 1, 3];
function chapter(beat: number) {
  return beat === 2 ? 1 : beat === 3 ? 2 : beat;
}

function usePlayback() {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const time = useRef(0);
  const [beat, setBeat] = useState(0);
  const [visible, setVisible] = useState(false);
  const [manual, setManual] = useState<boolean>();
  const reduce = useSyncExternalStore(
    subscribe,
    () => matchMedia(motion).matches,
    () => true,
  );
  const playing = manual ?? !reduce;
  const running = playing && visible;
  const renderers = useRef<ReturnType<typeof createOrbit>[] | null>(null);
  const look = useRef<number | null>(null);
  const rotation = useRef(0);

  useEffect(() => {
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.1;
        sync();
      },
      { threshold: 0.1 },
    );
    io.observe(root.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const views = (renderers.current ??= Array.from(
      root.current!.querySelectorAll<HTMLCanvasElement>("canvas[data-model]"),
      createOrbit,
    ));
    const bar = progress.current!;
    let previous = performance.now(),
      frame = 0,
      current = beat;
    function tick(now: number) {
      const delta = Math.max(0, Math.min(100, now - previous));
      previous = now;
      const elapsed = (time.current = (time.current + delta) % times[4]);
      const next = elapsed < times[1] ? 0 : elapsed < times[2] ? 1 : elapsed < times[3] ? 2 : 3;
      if (next !== current) {
        current = next;
        setBeat(next);
      }
      const part = chapter(next);
      const start = times[starts[part]],
        stop = times[starts[part + 1] ?? 4];
      bar.style.setProperty("--progress", String((elapsed - start) / (stop - start)));
      const orbit = (1 - Math.cos((4 * Math.PI * elapsed) / times[4])) / 2;
      const target = look.current ?? orbit;
      rotation.current += (target - rotation.current) * (1 - Math.exp(-delta / 210));
      views.forEach((draw) => draw(rotation.current));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, beat]);

  function select(index: number) {
    time.current = times[index];
    setBeat(index);
    setManual(false);
    progress.current?.style.setProperty("--progress", "0");
  }

  return {
    root,
    progress,
    setLook: (value: number | null) => {
      look.current = value;
    },
    beat,
    playing,
    running,
    select,
    toggle: () => setManual(!playing),
  };
}

type Translate = (en: string, french: string) => string;

function Tour({
  beat,
  t,
  slot,
  choose,
  change,
}: {
  beat: number;
  t: Translate;
  slot: number;
  choose: (i: number) => void;
  change: () => void;
}) {
  const confirmed = beat === 3;
  const selected = beat >= 2;
  const options = [t("11 am", "11 h"), t("2 pm", "14 h")];
  return (
    <div className={s.tour}>
      <div className={s.home}>
        <Diorama model="home" />
        <div className={s.suite}>
          <BedDouble size={15} />
          {t("2 bedrooms", "2 chambres")}
        </div>
      </div>
      <div
        className={s.calendar}
        role="group"
        aria-label={t("Sample tour times for Saturday", "Exemple de visites du samedi")}
      >
        <div className={s.paper}>
          <div className={s.day}>{t("Saturday", "Samedi")}</div>
          {confirmed ? (
            <div className={s.receipt}>
              <div className={s.stamp}>
                <Check size={22} strokeWidth={3} />
              </div>
              <b>{options[slot]}</b>
              <button type="button" onClick={change}>
                {t("Change time", "Modifier")}
              </button>
            </div>
          ) : (
            <div className={s.slots}>
              {options.map((option, i) => (
                <button
                  type="button"
                  key={option}
                  aria-pressed={selected && i === slot}
                  onClick={() => choose(i)}
                >
                  {selected && i === slot && <Check size={14} />}
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Call({ beat, running, t }: { beat: number; running: boolean; t: Translate }) {
  const held = beat === 1 || beat === 2;
  const joined = beat === 3;
  return (
    <div className={s.call}>
      <div className={s.scene}>
        <div className={s.rooms}>
          <div className={s.caller}>
            <Diorama model="resident" />
          </div>
          <div className={s.office}>
            <Diorama model="alex" />
          </div>
        </div>
        <svg className={s.lines} viewBox="0 0 100 38" aria-hidden="true">
          <path d="M 30 14 Q 40 1 50 10 Q 60 1 70 14" />
          <path
            key={beat}
            pathLength="1"
            d={
              joined
                ? "M 30 14 Q 50 -3 70 14"
                : held
                  ? "M 50 10 Q 60 1 70 14"
                  : "M 30 14 Q 40 1 50 10"
            }
          />
        </svg>
        <div className={s.relay}>
          {joined ? (
            <div className={s.connected}>
              <PhoneCall size={23} />
            </div>
          ) : (
            <>
              <LyaOrb
                state={beat === 1 ? "speaking" : "listening"}
                size={64}
                paused={!running}
                decorative
              />
              <b>Lya</b>
            </>
          )}
        </div>
        {held && (
          <div className={s.hold}>
            <Pause size={12} fill="currentColor" />
            {t("On hold", "En attente")}
          </div>
        )}
        {beat === 2 && (
          <div className={s.accept}>
            <Check size={14} />
            {t("Alex pressed 1", "Alex a fait le 1")}
          </div>
        )}
      </div>
      <div className={s.names}>
        <div>
          <b>{t("Resident", "Locataire")}</b>
          {t("Unit 604", "Logement 604")}
        </div>
        <div>
          <b>Alex</b>
          {t("On-call building manager", "Gestionnaire de garde")}
        </div>
      </div>
    </div>
  );
}

export function SuiteStory({ connect, fr }: { connect: boolean; fr: boolean }) {
  const t: Translate = (en, french) => (fr ? french : en);
  const { root, progress, setLook, beat, playing, running, select, toggle } = usePlayback();
  const [slot, setSlot] = useState(0);
  const selectedTime = slot === 0 ? t("11 am", "11 h") : t("2 pm", "14 h");
  const captions = connect
    ? ([
        [
          MessageCircle,
          t("Visitor to Lya", "Visiteur à Lya"),
          t(
            "Could I tour the two-bedroom this Saturday?",
            "Puis-je visiter l’appartement de deux chambres samedi?",
          ),
        ],
        [
          CalendarDays,
          t("Lya to visitor", "Lya au visiteur"),
          t(
            "I have two openings on Saturday. Which time works for you?",
            "J’ai deux créneaux samedi. Quelle heure vous convient?",
          ),
        ],
        [
          MessageCircle,
          t("Visitor to Lya", "Visiteur à Lya"),
          t(
            "Saturday at " + selectedTime + " works for me.",
            "Samedi à " + selectedTime + ", ça me va.",
          ),
        ],
        [
          CalendarCheck,
          t("Lya · Tour confirmed", "Lya · Visite confirmée"),
          t(
            "You’re booked for Saturday at " +
              selectedTime +
              ". Meet the leasing agent in the lobby.",
            "Votre visite est réservée pour samedi à " +
              selectedTime +
              ". Retrouvez l’agent de location dans le hall.",
          ),
        ],
      ] as const)
    : ([
        [
          PhoneIncoming,
          t("Resident to Lya · 9 pm", "Locataire à Lya · 21 h"),
          t(
            "I’m in unit 604. The heat is out and it’s 14 °C inside.",
            "J’habite au 604. Le chauffage est en panne et il fait 14 °C.",
          ),
        ],
        [
          LockKeyhole,
          t("Lya to Alex · Private briefing", "Lya à Alex · En privé"),
          t(
            "Alex, unit 604 has no heat. It’s 14 °C inside. Press 1 to take the call.",
            "Alex, il fait 14 °C au 604, sans chauffage. Faites le 1 pour prendre l’appel.",
          ),
        ],
        [
          Headset,
          t("Alex accepts the call", "Alex accepte l’appel"),
          t(
            "Lya is transferring the resident to Alex, the on-call manager.",
            "Lya transfère l’appel du locataire à Alex, le gestionnaire de garde.",
          ),
        ],
        [
          PhoneCall,
          t("Alex to resident · Connected", "Alex au locataire · En ligne"),
          t(
            "Hi, I’m Alex, your building manager. I’m sending someone to 604 now.",
            "Bonsoir, ici Alex, le gestionnaire de l’immeuble. J’envoie quelqu’un au 604.",
          ),
        ],
      ] as const);
  const controls = connect
    ? [t("Request", "Demande"), t("Pick a time", "Horaire"), t("Booked", "Réservée")]
    : [t("Call", "Appel"), t("Briefing", "En privé"), t("Transfer", "Transfert")];
  const [Icon, title, quote] = captions[beat];
  const playLabel = playing
    ? t("Pause animation", "Suspendre l’animation")
    : t("Play animation", "Reprendre l’animation");
  const step = chapter(beat);

  return (
    <div
      ref={root}
      className={s.story}
      data-running={running}
      data-mode={connect ? "connect" : "assist"}
      data-step={step}
      data-beat={beat}
      role="group"
      aria-label={
        connect
          ? t("Sample tour booking", "Exemple de réservation")
          : t("Sample urgent call", "Exemple d’appel urgent")
      }
    >
      <div
        className={s.stage}
        onPointerMove={(e) => {
          if (!running || e.pointerType === "touch") return;
          const bounds = e.currentTarget.getBoundingClientRect();
          setLook(Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width)));
        }}
        onPointerLeave={() => {
          setLook(null);
        }}
        onPointerCancel={() => {
          setLook(null);
        }}
      >
        {connect ? (
          <Tour
            beat={beat}
            t={t}
            slot={slot}
            choose={(i) => {
              setSlot(i);
              select(3);
            }}
            change={() => select(1)}
          />
        ) : (
          <Call beat={beat} running={running} t={t} />
        )}
      </div>
      <div className={s.dialogue} aria-live={running ? "off" : "polite"} aria-atomic="true">
        {connect && (
          <LyaOrb
            size={54}
            decorative
            paused={!running}
            state={beat % 2 === 0 ? "listening" : "speaking"}
          />
        )}
        <div key={beat} className={s.copy}>
          <strong>
            <Icon size={16} />
            {title}
            <small>{t("Demo", "Démo")}</small>
          </strong>
          {quote}
        </div>
        {!connect && (
          <div className={s.sound} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
      <div className={s.timeline} ref={progress}>
        {controls.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === step}
            data-past={i < step}
            onClick={() => select(starts[i])}
          >
            <i />
            {i < step ? <Check size={14} /> : null}
            {label}
          </button>
        ))}
        <button
          type="button"
          className={s.play}
          aria-label={playLabel}
          title={playLabel}
          onClick={toggle}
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
