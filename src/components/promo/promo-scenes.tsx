"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { PromoCursor } from "@/components/promo/promo-cursor";
import { OsShell } from "@/components/promo/os-shell";
import type { PromoSceneId } from "@/lib/promo";

const cameraByScene: Record<
  PromoSceneId,
  { origin: string; peak: number }
> = {
  translation: { origin: "70% 45%", peak: 1.18 },
  turnovers: { origin: "55% 55%", peak: 1.22 },
  openlobby: { origin: "30% 50%", peak: 1.2 },
  accounting: { origin: "75% 60%", peak: 1.16 },
};

export function PromoScene({
  scene,
  instanceId = "default",
  progress = 0,
}: {
  scene: PromoSceneId;
  instanceId?: string;
  progress?: number;
}) {
  const cam = cameraByScene[scene];
  // Zoom in mid-scene, ease back near the end
  const zoom =
    progress < 0.18
      ? 1 + (cam.peak - 1) * (progress / 0.18)
      : progress < 0.72
        ? cam.peak
        : cam.peak - (cam.peak - 1) * ((progress - 0.72) / 0.28);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={scene}
        className="absolute inset-0 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.28 }}
      >
        <motion.div
          className="h-full w-full"
          style={{ transformOrigin: cam.origin }}
          animate={{ scale: zoom }}
          transition={{ type: "spring", stiffness: 90, damping: 22 }}
        >
          {scene === "translation" ? <TranslationScene /> : null}
          {scene === "turnovers" ? (
            <TurnoverScene instanceId={instanceId} progress={progress} />
          ) : null}
          {scene === "openlobby" ? <OpenLobbyScene progress={progress} /> : null}
          {scene === "accounting" ? (
            <AccountingScene progress={progress} />
          ) : null}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function Typewriter({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <motion.p className={className}>
      {text.split("").map((char, index) => (
        <motion.span
          key={`${char}-${index}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.035 * index, duration: 0.01 }}
        >
          {char}
        </motion.span>
      ))}
    </motion.p>
  );
}

function TranslationScene() {
  const resident = "A torneira da cozinha está pingando منذ أمس.";
  return (
    <OsShell moduleLabel="Work Orders">
      <div className="relative flex h-full flex-col p-3 md:p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              Inbox · Live translate
            </p>
            <p className="text-sm font-semibold text-obsidian">
              Resident thread · Unit 604
            </p>
          </div>
          <span className="rounded-full bg-[#65A30D]/15 px-2.5 py-1 text-[10px] font-medium text-[#65A30D]">
            PT / AR → EN
          </span>
        </div>
        <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200/70 bg-white p-3.5">
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              Resident
            </p>
            <Typewriter
              text={resident}
              className="mt-3 text-sm leading-relaxed text-obsidian"
            />
            <p className="mt-3 text-xs text-zinc-500">No language dropdown</p>
          </div>
          <motion.div
            className="rounded-2xl border border-zinc-800 bg-obsidian p-3.5 text-white"
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.35, duration: 0.4 }}
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              Manager ticket · EN
            </p>
            <p className="mt-3 text-sm leading-relaxed">
              Kitchen faucet has been dripping since yesterday.
            </p>
            <motion.div
              className="mt-4 inline-flex rounded-xl bg-[#65A30D] px-3 py-2 text-xs font-semibold text-obsidian"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: 2.1,
                type: "spring",
                stiffness: 280,
                damping: 16,
              }}
            >
              WO-1842 opened · Unit 604
            </motion.div>
          </motion.div>
        </div>
        <PromoCursor x="62%" y="58%" clicking />
      </div>
    </OsShell>
  );
}

function UnitCard({
  unit,
  meta,
  accent = false,
  className,
}: {
  unit: string;
  meta: string;
  accent?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border p-2 text-[11px] shadow-sm ${
        accent
          ? "border-[#65A30D] bg-[#65A30D]/15"
          : "border-zinc-200/70 bg-white"
      } ${className ?? ""}`}
    >
      <p className="font-semibold tabular-nums text-obsidian">{unit}</p>
      <p className="mt-0.5 text-[10px] text-zinc-500">{meta}</p>
    </div>
  );
}

function TurnoverScene({
  instanceId,
  progress,
}: {
  instanceId: string;
  progress: number;
}) {
  const stage = progress < 0.32 ? 0 : progress < 0.64 ? 1 : 2;
  const stages = ["Inspection", "Cleaning", "Ready for Move-In"] as const;

  const cursorX = stage === 0 ? "18%" : stage === 1 ? "50%" : "82%";
  const cursorY = "48%";

  return (
    <OsShell moduleLabel="Turnovers">
      <div className="relative flex h-full flex-col p-3 md:p-4">
        <div className="mb-3 flex items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              Make-ready board
            </p>
            <p className="text-sm font-semibold text-obsidian">
              The Grove · 12 units in flight
            </p>
          </div>
          <span className="rounded-full bg-zinc-200/80 px-2.5 py-1 text-[10px] font-medium text-zinc-600">
            Drag to advance
          </span>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-3 gap-2 md:gap-3">
          {stages.map((label, index) => (
            <div
              key={label}
              className="flex min-h-0 flex-col rounded-2xl border border-zinc-200/70 bg-white/80 p-2 md:p-2.5"
            >
              <p className="mb-2 truncate text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                {label}
              </p>
              <div className="flex min-h-0 flex-1 flex-col gap-1.5">
                {index === 0 ? (
                  <>
                    <UnitCard unit="Unit 809" meta="Photos · 2 defects" />
                    {stage === 0 ? (
                      <motion.div
                        layoutId={`unit-1204-card-${instanceId}`}
                        className="rounded-xl border border-[#65A30D] bg-[#65A30D]/15 p-2 text-[11px] shadow-md"
                        animate={{ rotate: [-1.5, 0, -1.5] }}
                        transition={{
                          layout: {
                            type: "spring",
                            stiffness: 260,
                            damping: 22,
                          },
                          rotate: {
                            duration: 1.2,
                            repeat: Infinity,
                            ease: "easeInOut",
                          },
                        }}
                      >
                        <p className="font-semibold tabular-nums text-obsidian">
                          Unit 1204
                        </p>
                        <p className="mt-0.5 text-[10px] text-zinc-600">
                          AI: 1 defect flagged
                        </p>
                      </motion.div>
                    ) : null}
                    <UnitCard unit="Unit 415" meta="Waiting vendor" />
                  </>
                ) : null}
                {index === 1 ? (
                  <>
                    <UnitCard unit="Unit 902" meta="Deep clean" />
                    {stage === 1 ? (
                      <motion.div
                        layoutId={`unit-1204-card-${instanceId}`}
                        className="rounded-xl border border-[#65A30D] bg-[#65A30D]/15 p-2 text-[11px] shadow-md"
                        style={{ rotate: 2 }}
                        transition={{
                          type: "spring",
                          stiffness: 260,
                          damping: 22,
                        }}
                      >
                        <p className="font-semibold tabular-nums text-obsidian">
                          Unit 1204
                        </p>
                        <p className="mt-0.5 text-[10px] text-zinc-600">
                          Vendor cleaning
                        </p>
                      </motion.div>
                    ) : null}
                    <UnitCard unit="Unit 218" meta="Paint touch-up" />
                  </>
                ) : null}
                {index === 2 ? (
                  <>
                    <UnitCard unit="Unit 1106" meta="Lease packet ready" />
                    {stage === 2 ? (
                      <motion.div
                        layoutId={`unit-1204-card-${instanceId}`}
                        className="rounded-xl border border-[#65A30D] bg-[#65A30D]/15 p-2 text-[11px] shadow-md"
                        transition={{
                          type: "spring",
                          stiffness: 260,
                          damping: 22,
                        }}
                      >
                        <p className="font-semibold tabular-nums text-obsidian">
                          Unit 1204
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#65A30D]">
                          Lease ready
                        </p>
                      </motion.div>
                    ) : null}
                    <UnitCard unit="Unit 507" meta="Keys issued" />
                  </>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        <AnimatePresence>
          {stage === 2 ? (
            <motion.div
              className="absolute bottom-4 right-4 rounded-full bg-[#65A30D] px-3 py-1.5 text-[11px] font-semibold text-obsidian shadow-lg"
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              Move-in confirmed
            </motion.div>
          ) : null}
        </AnimatePresence>

        <PromoCursor
          x={cursorX}
          y={cursorY}
          dragging={stage < 2}
          clicking={stage === 2}
        />
      </div>
    </OsShell>
  );
}

function OpenLobbyScene({ progress }: { progress: number }) {
  const pinReveal = progress > 0.25;
  const parcel = progress > 0.55;

  return (
    <OsShell moduleLabel="OpenLobby">
      <div className="relative flex h-full flex-col p-3 md:p-4">
        <div className="mb-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
            Access & parcels
          </p>
          <p className="text-sm font-semibold text-obsidian">
            Live lobby · Unit 604
          </p>
        </div>
        <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-2">
          <motion.div
            className="flex flex-col justify-center rounded-2xl border border-white/10 bg-obsidian p-4 text-white md:p-5"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <p className="text-xs text-zinc-500">1× Guest Pass</p>
            <AnimatePresence>
              {pinReveal ? (
                <motion.p
                  className="metric mt-2 text-4xl font-semibold tracking-tight text-[#65A30D] md:text-5xl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 240, damping: 18 }}
                >
                  4826
                </motion.p>
              ) : (
                <p className="metric mt-2 text-4xl font-semibold tracking-tight text-zinc-700 md:text-5xl">
                  ••••
                </p>
              )}
            </AnimatePresence>
            <p className="mt-2 text-xs text-zinc-400">Expires 21:00 ET</p>
            {pinReveal ? (
              <motion.span
                className="mt-4 w-fit rounded-full bg-[#65A30D] px-2.5 py-1 text-[10px] font-semibold text-obsidian"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                PIN issued
              </motion.span>
            ) : null}
          </motion.div>
          <motion.div
            className="rounded-2xl border border-zinc-200/70 bg-white p-4 md:p-5"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: parcel ? 1 : 0.35, x: 0 }}
          >
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
              Expedibox
            </p>
            <p className="mt-3 text-sm font-semibold text-obsidian">
              Parcel ready · Locker A-14
            </p>
            <p className="mt-1 text-xs text-zinc-500">Amazon · just arrived</p>
            {parcel ? (
              <motion.div
                className="mt-4 rounded-xl bg-[#65A30D]/15 px-3 py-2 text-xs font-medium text-[#65A30D]"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                Pickup code sent to resident app
              </motion.div>
            ) : null}
          </motion.div>
        </div>
        <PromoCursor
          x={parcel ? "72%" : "28%"}
          y={parcel ? "62%" : "52%"}
          clicking={pinReveal}
        />
      </div>
    </OsShell>
  );
}

function AccountingScene({ progress }: { progress: number }) {
  const reconciled = progress > 0.55;

  return (
    <OsShell moduleLabel="Accounting">
      <div className="relative flex h-full flex-col p-3 md:p-4">
        <div className="mb-3 flex items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              OTC batch
            </p>
            <p className="text-sm font-semibold text-obsidian">
              Head Office · Yardi sync
            </p>
          </div>
          <span className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[10px] text-zinc-500">
            ORB-2841
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { label: "Cheques", value: "$4,280", n: 6 },
            { label: "Debit slips", value: "$1,150", n: 4 },
            { label: "Escrow", value: "$900", n: 2 },
          ].map((item, index) => (
            <motion.div
              key={item.label}
              className="rounded-2xl border border-zinc-200/70 bg-white p-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 * index }}
            >
              <p className="text-xs text-zinc-500">{item.label}</p>
              <p className="metric mt-1 text-lg font-semibold text-obsidian">
                {item.value}
              </p>
              <p className="mt-1 text-[10px] text-zinc-400">{item.n} items</p>
            </motion.div>
          ))}
        </div>
        <motion.div
          className="mt-3 flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white px-4 py-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
        >
          <div>
            <p className="text-sm font-medium text-obsidian">
              Syncing to Yardi / Head Office
            </p>
            <p className="text-xs text-zinc-500">
              Photo attestation · GL mapping
            </p>
          </div>
          <AnimatePresence mode="wait">
            {reconciled ? (
              <motion.span
                key="done"
                className="rounded-full bg-[#65A30D] px-3 py-1 text-xs font-semibold text-obsidian"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 16 }}
              >
                Reconciled
              </motion.span>
            ) : (
              <motion.span
                key="sync"
                className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-500"
              >
                Syncing…
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
        <PromoCursor x="84%" y="68%" clicking={reconciled} />
      </div>
    </OsShell>
  );
}
