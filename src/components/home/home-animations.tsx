"use client";

/*
 * Small looping product scenes for the Home: a turnover checklist that ticks,
 * a vendor dispatch held for an expired COI, the House Rules Concierge
 * answering in the resident's language, the morning briefing arriving, and
 * the "one record, three workspaces" diagram with pulses on its lines.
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

/* ── One record, three workspaces ─────────────────────────────────────── */

type DiagramNode = { x: number; y: number; w: number; label: string; sub: string; core?: boolean };

function RecordSvg({
  viewBox,
  nodes,
  paths,
  pulse,
}: {
  viewBox: string;
  nodes: DiagramNode[];
  paths: string[];
  pulse: boolean;
}) {
  return (
    <svg viewBox={viewBox} className="h-auto w-full" role="img" aria-label="A unit spreadsheet or ERP export is imported into Vilar, which feeds Head Office, Manager OS and the Resident App from the same building record.">
      {paths.map((d, index) => (
        <g key={d}>
          <path d={d} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
          {pulse ? (
            <circle r="3.5" fill="#84CC16">
              <animateMotion
                dur="3.2s"
                repeatCount="indefinite"
                path={d}
                begin={`${index === 0 ? 0 : 1.1 + (index - 1) * 0.3}s`}
                keyPoints="0;1;1"
                keyTimes="0;0.45;1"
                calcMode="linear"
              />
              <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.05;0.4;0.46;1" dur="3.2s" repeatCount="indefinite" begin={`${index === 0 ? 0 : 1.1 + (index - 1) * 0.3}s`} />
            </circle>
          ) : null}
        </g>
      ))}
      {nodes.map((node) => (
        <g key={node.label} transform={`translate(${node.x - node.w / 2} ${node.y - 26})`}>
          <rect
            width={node.w}
            height="52"
            rx="12"
            fill={node.core ? "#84CC16" : "#111114"}
            stroke={node.core ? "#84CC16" : "rgba(255,255,255,0.12)"}
          />
          <text x={node.w / 2} y="23" textAnchor="middle" fontSize="14" fontWeight="600" fill={node.core ? "#09090B" : "#FAFAFA"} fontFamily="var(--font-inter), system-ui, sans-serif">
            {node.label}
          </text>
          <text x={node.w / 2} y="40" textAnchor="middle" fontSize="10.5" fill={node.core ? "#09090B" : "#A1A1AA"} fontFamily="var(--font-geist-mono), ui-monospace, monospace">
            {node.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function RecordDiagram() {
  const [ref, inView] = useOnScreen<HTMLDivElement>();
  const reduced = useReducedMotion();
  const pulse = inView && !reduced;

  const wide: DiagramNode[] = [
    { x: 110, y: 130, w: 170, label: "Units CSV or ERP", sub: "5-minute import" },
    { x: 430, y: 130, w: 150, label: "Vilar", sub: "one building record", core: true },
    { x: 770, y: 50, w: 200, label: "Head Office", sub: "every building" },
    { x: 770, y: 130, w: 200, label: "Manager OS", sub: "work orders · turnovers" },
    { x: 770, y: 210, w: 200, label: "Resident App", sub: "requests · notices" },
  ];
  const widePaths = [
    "M195 130 H355",
    "M505 130 H585 Q600 130 600 115 V65 Q600 50 615 50 H670",
    "M505 130 H670",
    "M505 130 H585 Q600 130 600 145 V195 Q600 210 615 210 H670",
  ];

  const tall: DiagramNode[] = [
    { x: 180, y: 40, w: 220, label: "Units CSV or ERP", sub: "5-minute import" },
    { x: 180, y: 150, w: 220, label: "Vilar", sub: "one building record", core: true },
    { x: 180, y: 270, w: 220, label: "Head Office", sub: "every building" },
    { x: 180, y: 340, w: 220, label: "Manager OS", sub: "work orders · turnovers" },
    { x: 180, y: 410, w: 220, label: "Resident App", sub: "requests · notices" },
  ];
  const tallPaths = ["M180 66 V124", "M290 150 H322 V270 H290", "M290 150 H334 V340 H290", "M290 150 H346 V410 H290"];

  return (
    <div ref={ref} className="panel-graphite overflow-hidden rounded-2xl p-5 md:p-8">
      <div className="hidden md:block">
        <RecordSvg viewBox="0 0 880 260" nodes={wide} paths={widePaths} pulse={pulse} />
      </div>
      <div className="mx-auto max-w-sm md:hidden">
        <RecordSvg viewBox="0 0 360 440" nodes={tall} paths={tallPaths} pulse={pulse} />
      </div>
    </div>
  );
}
