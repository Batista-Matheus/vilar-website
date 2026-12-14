"use client";

/*
 * Small looping product scenes for the Home: a turnover checklist that ticks,
 * a vendor dispatch held for an expired COI, the House Rules Concierge
 * answering in the resident's language, the morning briefing arriving, and
 * three linked rooms showing how the same work order moves between teams.
 *
 * Each loop runs only while it is on screen and holds its finished state under
 * prefers-reduced-motion.
 */

import { LyaOrb } from "@/components/brand/lya-orb";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Play, Pause } from "lucide-react";
import { cn } from "@/lib/utils";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/**
 * Counts 0..steps, one step every `every` ms, holds the last for `hold` ms and
 * starts again. Under reduced motion it stays on the last step.
 */
function useLoopStep(steps: number, every: number, hold: number, running: boolean) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduced || !running) return;
    const delay = step >= steps ? hold : every;
    const timer = window.setTimeout(() => setStep((value) => (value >= steps ? 0 : value + 1)), delay);
    return () => window.clearTimeout(timer);
  }, [step, steps, every, hold, running, reduced]);

  return reduced ? steps : step;
}

function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  return [ref, inView] as const;
}

function Check({ done }: { done: boolean }) {
  return (
    <span
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-full border transition-colors duration-300",
        done ? "border-[#84CC16] bg-[#84CC16] text-obsidian" : "border-white/20",
      )}
    >
      <svg viewBox="0 0 16 16" className={cn("size-2.5 transition-opacity duration-300", done ? "opacity-100" : "opacity-0")} aria-hidden="true">
        <path d="m4 8.4 2.6 2.6 5.4-5.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/* ── Turnover checklist ────────────────────────────────────────────────── */

const turnoverItems = [
  ["Paint touch-up", "Done"],
  ["Deep clean", "Done"],
  ["AI vision inspect", "Pass 94%"],
  ["Keys cut · fob active", "Done"],
  ["Ready for Move-In", "Listed"],
] as const;

export function TurnoverChecklist() {
  const [ref, inView] = useOnScreen<HTMLDivElement>();
  const done = useLoopStep(turnoverItems.length, 750, 2200, inView);

  return (
    <div ref={ref}>
      <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-[#A1A1AA]">
        <span>Repairs → Ready for Move-In</span>
        <span>
          {done} / {turnoverItems.length}
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.08]">
        <motion.div
          className="h-full rounded-full bg-[#84CC16]"
          animate={{ width: `${(done / turnoverItems.length) * 100}%` }}
          transition={{ duration: 0.4, ease: EASE }}
        />
      </div>
      <ul className="mt-4 space-y-2">
        {turnoverItems.map(([label, status], index) => {
          const isDone = index < done;
          return (
            <li
              key={label}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-obsidian/70 px-3.5 py-3"
            >
              <span className="flex min-w-0 items-center gap-3">
                <Check done={isDone} />
                <span className={cn("truncate text-sm transition-colors duration-300", isDone ? "text-[#FAFAFA]" : "text-[#A1A1AA]")}>
                  {label}
                </span>
              </span>
              <span
                className={cn(
                  "shrink-0 font-mono text-[10px] tabular-nums transition-colors duration-300",
                  isDone ? "text-[#84CC16]" : "text-[#52525B]",
                )}
              >
                {isDone ? status : "Queued"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ── Notification stack (vendor gate, morning briefing) ───────────────── */

type Notice = { title: string; body: string; time: string; tone: "block" | "ok" | "info" };

function NoticeIcon({ tone }: { tone: Notice["tone"] }) {
  if (tone === "block")
    return (
      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-red-400/30 bg-red-400/10 text-red-300">
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="m4.3 4.3 7.4 7.4" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </span>
    );
  if (tone === "ok")
    return (
      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[#84CC16]/30 bg-[#84CC16]/10 text-[#84CC16]">
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
          <path d="m3.5 8.4 2.8 2.8 6.2-6.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.04] text-[#A1A1AA]">
      <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
        <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8 5v3.2l2 1.3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function NoticeStack({ notices, lead }: { notices: readonly Notice[]; lead?: string }) {
  const [ref, inView] = useOnScreen<HTMLDivElement>();
  // the first notice is always there, so the panel never starts empty
  const shown = useLoopStep(notices.length - 1, 900, 2600, inView) + 1;

  return (
    <div ref={ref}>
      {lead ? (
        <p className="flex items-center gap-2 font-mono text-[10px] tabular-nums text-[#A1A1AA]">
          {lead.includes("Lya") ? <LyaOrb decorative size={20} /> : <motion.span
            className="size-1.5 rounded-full bg-[#84CC16]"
            animate={shown < notices.length ? { opacity: [1, 0.25, 1] } : { opacity: 1 }}
            transition={{ duration: 1, repeat: shown < notices.length ? Infinity : 0 }}
          />}
          {lead}
        </p>
      ) : null}
      <ul className="mt-4 min-h-[13.5rem] space-y-2">
        <AnimatePresence initial={false}>
          {notices.slice(0, shown).map((notice) => (
            <motion.li
              key={notice.title}
              layout
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-obsidian/70 px-3.5 py-3"
            >
              <NoticeIcon tone={notice.tone} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-[#FAFAFA]">{notice.title}</span>
                <span className="block truncate font-mono text-[10px] tabular-nums text-[#A1A1AA]">{notice.body}</span>
              </span>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#52525B]">{notice.time}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

const vendorGate: readonly Notice[] = [
  { title: "Dispatch held · Rapid Drain Co.", body: "COI expired Nov 30 · WO-2318", time: "now", tone: "block" },
  { title: "AquaFix Plumbing sent instead", body: "COI valid to Mar 2027 · WSIB on file", time: "1m", tone: "ok" },
  { title: "Renewal requested", body: "Rapid Drain Co. · by email", time: "1m", tone: "info" },
];

export function VendorGate() {
  return <NoticeStack notices={vendorGate} lead="Vendor Gate · checking COI and WSIB" />;
}

const briefing: readonly Notice[] = [
  { title: "Unit 604 · kitchen leak", body: "Emergency · translated from Portuguese", time: "Priority", tone: "block" },
  { title: "Forest City Mechanical", body: "ETA 10:30 · COI valid", time: "10:30", tone: "ok" },
  { title: "24-hour entry notices", body: "Units 801–812 · smoke alarm tests", time: "Sent", tone: "ok" },
  { title: "Fire Code checks", body: "8 due this week · 2 overdue", time: "Due", tone: "info" },
];

export function ShiftBriefing() {
  return <NoticeStack notices={briefing} lead="Ask Lya · reading Tower A's live data" />;
}

/* ── House Rules Concierge chat ────────────────────────────────────────── */

export function ConciergeChat() {
  const [ref, inView] = useOnScreen<HTMLDivElement>();
  // 1 question · 2 translating · 3 typing · 4 answer (the question never leaves)
  const step = useLoopStep(3, 1000, 3200, inView) + 1;

  return (
    <div ref={ref} className="min-h-[15rem] space-y-3">
      <Bubble show={step >= 1} side="me">
        Je déménage samedi. Est-ce que je peux réserver l&apos;ascenseur de service le matin?
        <span className="mt-1 block font-mono text-[10px] text-obsidian/60">Unit 812 · French</span>
      </Bubble>
      <AnimatePresence>
        {step === 2 ? (
          <motion.p
            key="translating"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 font-mono text-[10px] tabular-nums text-[#A1A1AA]"
          >
            <motion.span
              className="size-3 rounded-full border-2 border-[#A1A1AA] border-r-transparent"
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
            />
            Translating · reading House Rules 7.1 · Moves
          </motion.p>
        ) : null}
      </AnimatePresence>
      {step === 3 ? (
        <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md border border-white/[0.08] bg-obsidian/70 px-3.5 py-3">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="size-1.5 rounded-full bg-[#A1A1AA]"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15 }}
            />
          ))}
        </div>
      ) : null}
      <Bubble show={step >= 4} side="bot">
        Oui. L&apos;ascenseur de service B est libre samedi de 8 h à 12 h. Un dépôt de 250 $ est
        requis, remboursé après l&apos;inspection.
        <span className="mt-2 flex flex-wrap gap-1.5">
          <span className="rounded-md border border-white/[0.08] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA]">House Rules 7.1</span>
          <span className="rounded-md border border-[#84CC16]/30 px-2 py-0.5 font-mono text-[10px] text-[#84CC16]">Service Cab B · $250 held</span>
        </span>
      </Bubble>
    </div>
  );
}

function Bubble({ show, side, children }: { show: boolean; side: "me" | "bot"; children: ReactNode }) {
  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className={cn(
            "max-w-[88%] rounded-2xl px-3.5 py-3 text-sm leading-relaxed",
            side === "me"
              ? "ml-auto rounded-br-md bg-[#FAFAFA] text-obsidian"
              : "rounded-bl-md border border-white/[0.08] bg-obsidian/70 text-[#FAFAFA]",
          )}
        >
          {side === "bot" && <LyaOrb decorative size={21} className="mr-2" />}
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

const perspectives = [
  ["resident", "Resident App", "The resident tells Lya the ceiling light is out."],
  ["manager", "Manager OS", "The manager assigns the job and verifies the repair."],
  ["office", "Head Office", "The completed repair appears in the portfolio report."],
] as const;

const stageLength = 3900;

// Each 5 × 4 sheet is a camera arc rendered in Blender. Draw one frame at
// a time so text, focus state and geometry share the same playback clock.
function Room({
  name, active, inView, progress,
}: {
  name: string;
  active: boolean;
  inView: boolean;
  progress: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const atlas = useRef<HTMLImageElement | null>(null);
  const [loaded, ready] = useState(false);
  useEffect(() => {
    if (!inView || atlas.current) return;
    const image = new Image();
    atlas.current = image;
    image.onload = () => ready(true);
    image.src = "/models/floor-" + name + ".webp";
  }, [inView, name]);
  const frame = active ? Math.round(19 * Math.sin(progress * Math.PI)) : 0;
  useEffect(() => {
    const c = canvas.current?.getContext("2d");
    if (!c || !loaded || !atlas.current) return;
    c.clearRect(0,0,560,411);
    c.drawImage(atlas.current, (frame%5)*560, Math.floor(frame/5)*411,560,411,0,0,560,411);
  }, [frame, loaded]);
  return (
    <span className="room-view" aria-hidden="true">
      <canvas ref={canvas} width="560" height="411"
        style={loaded ? undefined : {backgroundImage: "url(/models/still-" + name + ".webp)"}} />
    </span>
  );
}

export function RecordDiagram() {
  const [ref, inView] = useOnScreen<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [manual, override] = useState<boolean | null>(null);
  const playing = manual ?? !reduce;
  const elapsed = useRef(0);
  const [clock, display] = useState(0);
  const step = Math.floor(clock / stageLength);
  const progress = (clock % stageLength) / stageLength;

  useEffect(() => {
    if (!playing || !inView) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      elapsed.current = (elapsed.current + Math.min(now - last, 100)) % (stageLength * perspectives.length);
      last = now;
      display(elapsed.current);
    }, 1000 / 24);
    return () => clearInterval(timer);
  }, [inView, playing]);

  function select(i: number) {
    elapsed.current = stageLength * (i + (playing ? 0 : .5));
    display(elapsed.current);
  }

  return (
    <div ref={ref} className="handoff">
      <div className="handoff-top">
        <div>Unit 604 <i/> Ceiling light repair</div>
        <button type="button" aria-label={playing ? "Pause animation" : "Play animation"} onClick={() => override(!playing)}>
          {playing ? <Pause size={15}/> : <Play size={15}/>}
        </button>
      </div>
      <div className="handoff-scenes" role="group" aria-label="Follow the repair across three workspaces">
        {perspectives.map(([name,role,description], i) => (
          <button type="button" key={name} aria-pressed={step === i} onClick={() => select(i)}>
            <Room name={name} inView={inView} active={step === i} progress={progress}/>
            <span className="room-track" aria-hidden="true">
              <span style={{transform: "scaleX(" + (i < step ? 1 : i === step ? progress : 0) + ")"}} />
              <b>0{i+1}</b>
            </span>
            <span className="room-copy">
              <strong>{role}</strong>
              <span>{description}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
