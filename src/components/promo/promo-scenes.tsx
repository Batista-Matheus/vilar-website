"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { PromoSceneId } from "@/lib/promo";

export function PromoScene({
  scene,
  instanceId = "default",
}: {
  scene: PromoSceneId;
  instanceId?: string;
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={scene}
        className="absolute inset-0 overflow-hidden"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.35 }}
      >
        {scene === "translation" ? <TranslationScene /> : null}
        {scene === "turnovers" ? (
          <TurnoverScene instanceId={instanceId} />
        ) : null}
        {scene === "openlobby" ? <OpenLobbyScene /> : null}
        {scene === "accounting" ? <AccountingScene /> : null}
      </motion.div>
    </AnimatePresence>
  );
}

function Frame({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-col bg-zinc-surface p-4 md:p-6">
      <div className="mb-3 flex items-center gap-2 text-xs text-zinc-500">
        <span className="size-2 rounded-full bg-zinc-400" />
        <span className="size-2 rounded-full bg-zinc-400" />
        <span className="size-2 rounded-full bg-zinc-400" />
        <span className="ml-2 truncate">{title}</span>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}

function TranslationScene() {
  const resident = "A torneira da cozinha está pingando منذ أمس.";
  return (
    <Frame title="Resident → Manager · Live translate">
      <div className="grid h-full gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/70 bg-white p-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
            Resident · PT / AR
          </p>
          <Typewriter text={resident} className="mt-3 text-sm text-obsidian" />
          <p className="mt-3 text-xs text-zinc-500">No language dropdown</p>
        </div>
        <motion.div
          className="rounded-2xl border border-zinc-800 bg-obsidian p-4 text-white"
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.4, duration: 0.45 }}
        >
          <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
            Manager ticket · EN
          </p>
          <p className="mt-3 text-sm">
            Kitchen faucet has been dripping since yesterday.
          </p>
          <motion.div
            className="mt-4 rounded-xl bg-brand px-3 py-2 text-xs font-medium text-obsidian"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 2.2, type: "spring", stiffness: 260, damping: 18 }}
          >
            WO-1842 opened · Unit 604
          </motion.div>
        </motion.div>
      </div>
    </Frame>
  );
}

function TurnoverScene({ instanceId }: { instanceId: string }) {
  const stages = ["Inspection", "Cleaning", "Ready for Move-In"];
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStage(1), 1600),
      window.setTimeout(() => setStage(2), 3200),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  const meta =
    stage === 0
      ? "AI: 1 defect flagged"
      : stage === 1
        ? "Vendor cleaning"
        : "Lease ready";

  return (
    <Frame title="Manager OS · Turnovers · Unit 1204">
      <div className="grid h-full grid-cols-3 gap-2 md:gap-3">
        {stages.map((label, index) => (
          <div
            key={label}
            className="rounded-2xl border border-zinc-200/70 bg-white p-2 md:p-3"
          >
            <p className="mb-2 truncate text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
              {label}
            </p>
            <div className="relative min-h-20 md:min-h-32">
              {stage === index ? (
                <motion.div
                  layoutId={`unit-1204-card-${instanceId}`}
                  className="rounded-xl border border-brand bg-brand-tint p-2.5 text-xs shadow-sm"
                  transition={{ type: "spring", stiffness: 280, damping: 24 }}
                >
                  <p className="font-medium tabular-nums text-obsidian">
                    Unit 1204
                  </p>
                  <p className="mt-1 text-[10px] text-zinc-600">{meta}</p>
                </motion.div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function OpenLobbyScene() {
  return (
    <Frame title="OpenLobby · Live access">
      <div className="grid h-full gap-3 md:grid-cols-2">
        <motion.div
          className="flex flex-col justify-center rounded-2xl border border-zinc-800 bg-obsidian p-5 text-white"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-xs text-zinc-500">1× Guest Pass</p>
          <motion.p
            className="metric mt-2 text-4xl font-semibold tracking-tight text-brand md:text-5xl"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, type: "spring", stiffness: 220, damping: 18 }}
          >
            4826
          </motion.p>
          <p className="mt-2 text-xs text-zinc-400">Unit 604 · expires 21:00 ET</p>
        </motion.div>
        <motion.div
          className="rounded-2xl border border-zinc-200/70 bg-white p-5"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.6, duration: 0.4 }}
        >
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
            Expedibox alert
          </p>
          <p className="mt-3 text-sm font-semibold text-obsidian">
            Parcel ready · Locker A-14
          </p>
          <motion.div
            className="mt-4 rounded-xl bg-brand-tint px-3 py-2 text-xs font-medium text-brand-text"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 2.3, type: "spring" }}
          >
            Pickup code sent to resident app
          </motion.div>
        </motion.div>
      </div>
    </Frame>
  );
}

function AccountingScene() {
  return (
    <Frame title="Accounting · Batch → Head Office">
      <div className="flex h-full flex-col justify-center gap-3">
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { label: "Cheques", value: "$4,280" },
            { label: "Debit slips", value: "$1,150" },
            { label: "Escrow", value: "$900" },
          ].map((item, index) => (
            <motion.div
              key={item.label}
              className="rounded-2xl border border-zinc-200/70 bg-white p-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 * index, duration: 0.35 }}
            >
              <p className="text-xs text-zinc-500">{item.label}</p>
              <p className="metric mt-1 text-lg font-semibold text-obsidian">
                {item.value}
              </p>
            </motion.div>
          ))}
        </div>
        <motion.div
          className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white px-4 py-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
        >
          <div>
            <p className="text-sm font-medium text-obsidian">Batch ORB-2841</p>
            <p className="text-xs text-zinc-500">Syncing to Yardi / Head Office…</p>
          </div>
          <motion.span
            className="rounded-full bg-brand px-3 py-1 text-xs font-semibold text-obsidian"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 2.6, type: "spring", stiffness: 280, damping: 16 }}
          >
            Reconciled
          </motion.span>
        </motion.div>
      </div>
    </Frame>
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
          transition={{ delay: 0.04 * index, duration: 0.01 }}
        >
          {char}
        </motion.span>
      ))}
    </motion.p>
  );
}
