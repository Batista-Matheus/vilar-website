"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { OsShell } from "@/components/promo/os-shell";
import type { PromoSceneId } from "@/lib/promo";

const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.3, ease: "easeOut" as const },
};

const sceneNav = {
  translation: "Work Orders",
  turnovers: "Turnovers",
  "vilar-access": "Vilar Access",
  accounting: "ERP Sync",
} as const;

export function PromoScene({ scene }: { scene: PromoSceneId }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={scene}
        className="absolute inset-0 overflow-hidden"
        initial={fade.initial}
        animate={fade.animate}
        exit={fade.exit}
        transition={fade.transition}
      >
        {scene === "translation" ? <TranslationScene /> : null}
        {scene === "turnovers" ? <TurnoverScene /> : null}
        {scene === "vilar-access" ? <VilarAccessScene /> : null}
        {scene === "accounting" ? <AccountingScene /> : null}
      </motion.div>
    </AnimatePresence>
  );
}

function UnitCard({
  unit,
  meta,
  accent = false,
  layoutId,
}: {
  unit: string;
  meta: string;
  accent?: boolean;
  layoutId?: string;
}) {
  const content = (
    <>
      <p className="font-semibold tabular-nums text-obsidian">{unit}</p>
      <p className="mt-0.5 text-[10px] text-zinc-500">{meta}</p>
    </>
  );

  if (layoutId) {
    return (
      <motion.div
        layoutId={layoutId}
        className={`rounded-xl border p-2 text-[11px] ${
          accent
            ? "border-[#84CC16]/50 bg-[#84CC16]/10"
            : "border-zinc-200/70 bg-white"
        }`}
        transition={{ type: "spring", stiffness: 280, damping: 26 }}
      >
        {content}
      </motion.div>
    );
  }

  return (
    <div
      className={`rounded-xl border p-2 text-[11px] ${
        accent
          ? "border-[#84CC16]/50 bg-[#84CC16]/10"
          : "border-zinc-200/70 bg-white"
      }`}
    >
      {content}
    </div>
  );
}

function TranslationScene() {
  return (
    <OsShell moduleLabel="Work Orders" activeNav={sceneNav.translation}>
      <div className="flex h-full flex-col justify-between gap-3 p-3 md:p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              Inbox · Live translate
            </p>
            <p className="text-sm font-semibold text-obsidian">
              Resident thread · Unit 604
            </p>
          </div>
          <span className="rounded-full bg-[#84CC16]/15 px-2.5 py-1 text-[10px] font-medium text-[#84CC16]">
            PT / AR → EN
          </span>
        </div>

        <div className="grid grid-cols-1 min-h-0 flex-1 gap-3 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.35, ease: "easeOut" }}
            className="rounded-2xl border border-zinc-200/70 bg-white p-3.5"
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              Resident
            </p>
            <p className="mt-3 text-sm leading-relaxed text-obsidian">
              A torneira da cozinha está pingando منذ أمس.
            </p>
            <p className="mt-3 text-xs text-zinc-500">No language dropdown</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.35, ease: "easeOut" }}
            className="rounded-2xl border border-zinc-800 bg-obsidian p-3.5 text-white"
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              Manager ticket · EN
            </p>
            <p className="mt-3 text-sm leading-relaxed">
              Kitchen faucet has been dripping since yesterday.
            </p>
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.0, duration: 0.35, ease: "easeOut" }}
              className="mt-4 inline-flex rounded-xl bg-[#84CC16] px-3 py-2 text-xs font-semibold text-obsidian"
            >
              WO-1842 opened · Unit 604
            </motion.div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.35, duration: 0.35, ease: "easeOut" }}
          className="rounded-2xl border border-zinc-200/70 bg-white px-3.5 py-3"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
            AI Triage Summary
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px]">
            <span>
              <span className="text-zinc-500">Category: </span>
              <span className="font-medium text-obsidian">Plumbing</span>
            </span>
            <span>
              <span className="text-zinc-500">Priority: </span>
              <span className="font-medium text-obsidian">Routine</span>
            </span>
            <span>
              <span className="text-zinc-500">Suggested tech: </span>
              <span className="font-medium text-[#84CC16]">R. Chen · Floor 6</span>
            </span>
          </div>
        </motion.div>
      </div>
    </OsShell>
  );
}

function TurnoverScene() {
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setMoved(true), 800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <OsShell moduleLabel="Turnovers" activeNav={sceneNav.turnovers}>
      <div className="flex h-full flex-col justify-between gap-3 p-3 md:p-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              Make-ready board
            </p>
            <p className="text-sm font-semibold text-obsidian">
              Tower A · 12 units in flight
            </p>
          </div>
          <span className="rounded-full bg-zinc-200/80 px-2.5 py-1 text-[10px] font-medium text-zinc-600">
            Live
          </span>
        </div>

        <LayoutGroup>
          <div className="grid min-h-0 flex-1 grid-cols-3 gap-2 md:gap-3">
            <div className="flex min-h-0 flex-col rounded-2xl border border-zinc-200/70 bg-white/90 p-2 md:p-2.5">
              <p className="mb-2 truncate text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                Inspection
              </p>
              <div className="flex flex-col gap-1.5">
                {!moved ? (
                  <UnitCard
                    layoutId="unit-1204"
                    unit="Unit 1204"
                    meta="AI: 1 defect"
                    accent
                  />
                ) : null}
                <UnitCard unit="Unit 809" meta="Photos · 2 defects" />
                <UnitCard unit="Unit 415" meta="Waiting vendor" />
              </div>
            </div>

            <div className="flex min-h-0 flex-col rounded-2xl border border-zinc-200/70 bg-white/90 p-2 md:p-2.5">
              <p className="mb-2 truncate text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                Cleaning
              </p>
              <div className="flex flex-col gap-1.5">
                {moved ? (
                  <UnitCard
                    layoutId="unit-1204"
                    unit="Unit 1204"
                    meta="Moved · AI cleared"
                    accent
                  />
                ) : null}
                <UnitCard unit="Unit 902" meta="Deep clean" />
                <UnitCard unit="Unit 218" meta="Paint touch-up" />
              </div>
            </div>

            <div className="flex min-h-0 flex-col rounded-2xl border border-zinc-200/70 bg-white/90 p-2 md:p-2.5">
              <p className="mb-2 truncate text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                Ready
              </p>
              <div className="flex flex-col gap-1.5">
                <UnitCard unit="Unit 1106" meta="Lease packet" />
                <UnitCard unit="Unit 507" meta="Keys issued" />
                <UnitCard unit="Unit 330" meta="Move-in booked" />
              </div>
            </div>
          </div>
        </LayoutGroup>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.35, ease: "easeOut" }}
          className="flex items-center gap-3 rounded-2xl border border-zinc-200/70 bg-white px-3.5 py-3"
        >
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-zinc-100">
            <div className="size-8 rounded-lg bg-gradient-to-br from-zinc-300 to-zinc-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
              Recent AI Vision Check
            </p>
            <p className="mt-0.5 text-xs font-medium text-obsidian">
              Unit 1204 · Kitchen sink photo
            </p>
            <p className="text-[10px] text-zinc-500">
              Defect flagged · sent to Cleaning
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#84CC16]/15 px-2.5 py-1 text-[10px] font-medium text-[#84CC16]">
            <CheckCircle2 className="size-3" strokeWidth={2} />
            Approved
          </span>
        </motion.div>
      </div>
    </OsShell>
  );
}

function VilarAccessScene() {
  const logs = [
    { time: "20:41", text: "Courier PIN verified", delay: 0.6 },
    { time: "20:41", text: "Lobby door unlocked", delay: 1.0 },
    { time: "20:42", text: "Guest pass · Unit 604", delay: 1.4 },
  ];

  return (
    <OsShell moduleLabel="Vilar Access" activeNav={sceneNav["vilar-access"]}>
      <div className="flex h-full flex-col justify-between gap-3 p-3 md:p-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
            Access & parcels
          </p>
          <p className="text-sm font-semibold text-obsidian">
            Live lobby · Unit 604
          </p>
        </div>

        <div className="grid grid-cols-1 min-h-0 flex-1 gap-3 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.35, ease: "easeOut" }}
            className="flex flex-col justify-center rounded-2xl border border-white/10 bg-obsidian p-4 text-white md:p-5"
          >
            <p className="text-xs text-zinc-500">1× Guest Pass</p>
            <p className="metric mt-2 text-4xl font-semibold tracking-tight text-[#84CC16] md:text-5xl">
              4826
            </p>
            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between text-[10px] text-zinc-500">
                <span>Expires 21:00 ET</span>
                <span>TTL</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-[#84CC16]"
                  initial={{ width: "100%" }}
                  animate={{ width: "28%" }}
                  transition={{ delay: 0.4, duration: 1.6, ease: "easeOut" }}
                />
              </div>
            </div>
            <span className="mt-4 w-fit rounded-full bg-[#84CC16] px-2.5 py-1 text-[10px] font-semibold text-obsidian">
              PIN issued
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.35, ease: "easeOut" }}
            className="rounded-2xl border border-zinc-200/70 bg-white p-4 md:p-5"
          >
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
              Expedibox
            </p>
            <p className="mt-3 text-sm font-semibold text-obsidian">
              Parcel ready · Locker A-14
            </p>
            <p className="mt-1 text-xs text-zinc-500">Amazon · just arrived</p>
            <div className="mt-4 rounded-xl bg-[#84CC16]/15 px-3 py-2 text-xs font-medium text-[#84CC16]">
              Pickup code sent to resident app
            </div>
          </motion.div>
        </div>

        <div className="rounded-2xl border border-zinc-200/70 bg-white px-3.5 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
            Live Access Log
          </p>
          <ul className="mt-2 space-y-1.5">
            {logs.map((log) => (
              <motion.li
                key={log.text}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: log.delay, duration: 0.3, ease: "easeOut" }}
                className="flex items-center gap-2 text-[11px]"
              >
                <span className="metric shrink-0 text-zinc-400">{log.time}</span>
                <span className="font-medium text-obsidian">{log.text}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </OsShell>
  );
}

function AccountingScene() {
  const amounts = [
    { label: "Cheques", value: "$4,280", n: 6, delay: 0.2 },
    { label: "Debit slips", value: "$1,150", n: 4, delay: 0.45 },
    { label: "Escrow", value: "$900", n: 2, delay: 0.7 },
  ];

  return (
    <OsShell moduleLabel="ERP Sync" activeNav={sceneNav.accounting}>
      <div className="flex h-full flex-col justify-between gap-3 p-3 md:p-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              OTC batch
            </p>
            <p className="text-sm font-semibold text-obsidian">
              Head Office · ERP sync
            </p>
          </div>
          <span className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[10px] text-zinc-500">
            ORB-2841
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {amounts.map((item) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: item.delay, duration: 0.35, ease: "easeOut" }}
              className="rounded-2xl border border-zinc-200/70 bg-white p-3"
            >
              <p className="text-xs text-zinc-500">{item.label}</p>
              <p className="metric mt-1 text-lg font-semibold text-obsidian">
                {item.value}
              </p>
              <p className="mt-1 text-[10px] text-zinc-400">{item.n} items</p>
            </motion.div>
          ))}
        </div>

        <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-obsidian">
                Bi-directional ERP Sync
              </p>
              <p className="text-xs text-zinc-500">
                MRI, AppFolio, Entrata & GL
              </p>
            </div>
            <motion.span
              initial={{ opacity: 0.35, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.7, duration: 0.3, ease: "easeOut" }}
              className="rounded-full bg-[#84CC16] px-3 py-1 text-xs font-semibold text-obsidian"
            >
              Reconciled · ERP Ledger Synced
            </motion.span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100">
            <motion.div
              className="h-full rounded-full bg-[#84CC16]"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ delay: 0.9, duration: 0.9, ease: "easeOut" }}
            />
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 0.25 }}
            className="mt-1.5 text-[10px] text-zinc-500"
          >
            Sync complete · 12 ledger lines
          </motion.p>
        </div>
      </div>
    </OsShell>
  );
}
