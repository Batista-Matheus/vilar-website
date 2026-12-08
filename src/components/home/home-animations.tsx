"use client";

/*
 * Small looping product scenes for the Home: a turnover checklist that ticks,
 * a vendor dispatch held for an expired COI, the House Rules Concierge
 * answering in the resident's language, the morning briefing arriving, and
 * the Vilar mark opened into one stack, a record climbing its three layers.
 *
 * Each loop runs only while it is on screen and holds its finished state under
 * prefers-reduced-motion.
 */

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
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
          <motion.span
            className="size-1.5 rounded-full bg-[#84CC16]"
            animate={shown < notices.length ? { opacity: [1, 0.25, 1] } : { opacity: 1 }}
            transition={{ duration: 1, repeat: shown < notices.length ? Infinity : 0 }}
          />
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
  return <NoticeStack notices={briefing} lead="Ask Vilar · reading Tower A's live data" />;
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
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ── One system, three ways in ────────────────────────────────────────── */

/*
 * The Vilar mark, opened up: three layers of one stack, one per workspace.
 * One real record climbs it. A resident reports a leak in the Resident App,
 * the same record becomes Manager OS's work order, then Head Office's
 * portfolio count — entered once, never re-typed. Then the stack closes back
 * into the mark.
 *
 * Steps: 0 open and quiet · 1 Resident App · 2 Manager OS · 3 Head Office ·
 * 4 closed into the mark (held). Reduced motion shows step 3, still: the
 * record on all three layers at once.
 */

const workspaceLayers = [
  { title: "Head Office", idle: "every building", record: "1 emergency · on track" },
  { title: "Manager OS", idle: "work orders · turnovers", record: "WO-1042 · plumber 8:30" },
  { title: "Resident App", idle: "requests · notices", record: "Unit 812 · leak reported" },
] as const;

type StackGeometry = {
  viewBox: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
  gap: number;
  closedGap: number;
  card: { x: number; w: number; h: number; title: number; line: number };
  captionY: number;
  /** Caption centre; defaults to the stack centre. */
  captionX?: number;
};

const LIME = "#84CC16";
const closedFill = ["#84CC16", "#52525B", "#3F3F46"];
const INTER = "var(--font-inter), system-ui, sans-serif";
const MONO = "var(--font-geist-mono), ui-monospace, monospace";

function StackSvg({ geo, step }: { geo: StackGeometry; step: number }) {
  const { cx, cy, w, h } = geo;
  const closed = step === 4;
  const gap = closed ? geo.closedGap : geo.gap;
  const rhombus = `0,${-h / 2} ${w / 2},0 0,${h / 2} ${-w / 2},0`;
  const move = { duration: 0.7, ease: EASE };
  // The record enters at the bottom layer (index 2) and climbs one layer a step.
  const reached = (index: number) => step >= 1 && step <= 3 && step >= 3 - index;
  const active = step >= 1 && step <= 3 ? 3 - step : -1;
  const top = [0, 1, 2].find(reached);
  const pin = { dx: w * 0.12, dy: -h * 0.06 };
  const layerY = (index: number) => (index - 1) * geo.gap;

  const fillFor = (index: number) => {
    if (closed) return closedFill[index];
    if (index === active) return LIME;
    if (reached(index)) return "#1F2A12";
    return "#18181B";
  };
  const strokeFor = (index: number) => {
    if (closed || index === active) return fillFor(index);
    if (reached(index)) return "rgba(132,204,22,0.45)";
    return "rgba(255,255,255,0.16)";
  };

  return (
    <svg
      viewBox={geo.viewBox}
      className="h-auto w-full"
      role="img"
      aria-label="The Vilar mark opened into three layers of one stack. A resident reports a leak in Unit 812 in the Resident App; the same record becomes a work order in Manager OS and an emergency count in Head Office, without anyone re-typing it."
    >
      {/* What each workspace sees */}
      {workspaceLayers.map((layer, index) => {
        const y = cy + layerY(index);
        const on = reached(index);
        const lit = index === active;
        const leaderFrom = cx + w / 2 + 8;
        const leaderTo = geo.card.x - 8;
        return (
          <motion.g key={layer.title} initial={false} animate={{ opacity: closed ? 0.3 : 1 }} transition={move}>
            {leaderTo - leaderFrom > 6 ? (
              <motion.line
                x1={leaderFrom}
                x2={leaderTo}
                y1={y}
                y2={y}
                strokeWidth="1.5"
                initial={false}
                animate={{ stroke: lit ? LIME : on ? "rgba(132,204,22,0.45)" : "rgba(255,255,255,0.14)" }}
                transition={{ duration: 0.3 }}
              />
            ) : null}
            <motion.rect
              x={geo.card.x}
              y={y - geo.card.h / 2}
              width={geo.card.w}
              height={geo.card.h}
              rx="10"
              fill="#111114"
              strokeWidth="1.25"
              initial={false}
              animate={{ stroke: lit ? LIME : on ? "rgba(132,204,22,0.4)" : "rgba(255,255,255,0.1)" }}
              transition={{ duration: 0.3 }}
            />
            <motion.text
              x={geo.card.x + 12}
              y={y - 3}
              fontSize={geo.card.title}
              fontWeight="600"
              fontFamily={INTER}
              initial={false}
              animate={{ fill: on ? "#FAFAFA" : "#A1A1AA" }}
              transition={{ duration: 0.3 }}
            >
              {layer.title}
            </motion.text>
            <AnimatePresence mode="wait" initial={false}>
              <motion.text
                key={on ? "record" : "idle"}
                x={geo.card.x + 12}
                y={y + geo.card.line + 4}
                fontSize={geo.card.line}
                fontFamily={MONO}
                fill={lit ? "#A3E635" : on ? "#D4D4D8" : "#71717A"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                {on ? layer.record : layer.idle}
              </motion.text>
            </AnimatePresence>
          </motion.g>
        );
      })}

      {/* The stack: bottom layer drawn first so upper layers cover it, like the mark */}
      <g transform={`translate(${cx} ${cy})`}>
        {[2, 1, 0].map((index) => (
          <motion.g key={index} initial={false} animate={{ y: (index - 1) * gap }} transition={move}>
            <motion.polygon
              points={rhombus}
              strokeWidth="1.5"
              strokeLinejoin="round"
              initial={false}
              animate={{ fill: fillFor(index), stroke: strokeFor(index) }}
              transition={{ duration: 0.45, ease: EASE }}
            />
          </motion.g>
        ))}

        {/* The record climbing: one line through the layers it has reached */}
        <AnimatePresence>
          {top !== undefined ? (
            <motion.g key="pin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
              <motion.line
                x1={pin.dx}
                x2={pin.dx}
                y2={pin.dy + layerY(2)}
                stroke="#FAFAFA"
                strokeOpacity="0.6"
                strokeWidth="1.25"
                strokeDasharray="3 4"
                initial={{ y1: pin.dy + layerY(2) }}
                animate={{ y1: pin.dy + layerY(top) }}
                transition={{ duration: 0.55, ease: EASE }}
              />
              {[0, 1, 2].filter(reached).map((index) => (
                <motion.circle
                  key={index}
                  cx={pin.dx}
                  cy={pin.dy + layerY(index)}
                  r="4"
                  fill="#FAFAFA"
                  stroke="#09090B"
                  strokeWidth="1.5"
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index === 2 ? 0 : 0.45, ease: EASE }}
                />
              ))}
            </motion.g>
          ) : null}
        </AnimatePresence>
      </g>

      <motion.text
        x={geo.captionX ?? cx}
        y={geo.captionY}
        textAnchor="middle"
        fontSize="11"
        letterSpacing="0.06em"
        fontFamily={MONO}
        initial={false}
        animate={{ fill: closed ? LIME : "#71717A" }}
        transition={{ duration: 0.4 }}
      >
        one building record · entered once
      </motion.text>
    </svg>
  );
}

const wideStack: StackGeometry = {
  viewBox: "0 0 880 312",
  cx: 300,
  cy: 150,
  w: 220,
  h: 100,
  gap: 74,
  closedGap: 22,
  card: { x: 458, w: 242, h: 54, title: 14, line: 11 },
  captionY: 300,
};

const tallStack: StackGeometry = {
  viewBox: "0 0 360 276",
  cx: 100,
  cy: 128,
  w: 170,
  h: 78,
  gap: 62,
  closedGap: 18,
  card: { x: 196, w: 160, h: 48, title: 12.5, line: 9.5 },
  captionY: 262,
  captionX: 180,
};

export function RecordDiagram() {
  const [ref, inView] = useOnScreen<HTMLDivElement>();
  const reduced = useReducedMotion() ?? false;
  const loop = useLoopStep(4, 1500, 2800, inView);
  // Reduced motion holds the most telling frame: the record on all three layers.
  const step = reduced ? 3 : loop;

  return (
    <div ref={ref} className="panel-graphite overflow-hidden rounded-2xl p-5 md:p-8">
      <div className="hidden md:block">
        <StackSvg geo={wideStack} step={step} />
      </div>
      <div className="mx-auto max-w-sm md:hidden">
        <StackSvg geo={tallStack} step={step} />
      </div>
    </div>
  );
}
