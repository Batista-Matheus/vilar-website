"use client";

import { AnimatePresence, motion } from "framer-motion";
import { OsShell } from "@/components/promo/os-shell";
import type { PromoSceneId } from "@/lib/promo";

const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.3, ease: "easeOut" as const },
};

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
        {scene === "openlobby" ? <OpenLobbyScene /> : null}
        {scene === "accounting" ? <AccountingScene /> : null}
      </motion.div>
    </AnimatePresence>
  );
}

function UnitCard({
  unit,
  meta,
  accent = false,
}: {
  unit: string;
  meta: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-2 text-[11px] ${
        accent
          ? "border-[#65A30D]/50 bg-[#65A30D]/10"
          : "border-zinc-200/70 bg-white"
      }`}
    >
      <p className="font-semibold tabular-nums text-obsidian">{unit}</p>
      <p className="mt-0.5 text-[10px] text-zinc-500">{meta}</p>
    </div>
  );
}

function TranslationScene() {
  return (
    <OsShell moduleLabel="Work Orders">
      <div className="flex h-full flex-col p-3 md:p-4">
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
            <p className="mt-3 text-sm leading-relaxed text-obsidian">
              A torneira da cozinha está pingando منذ أمس.
            </p>
            <p className="mt-3 text-xs text-zinc-500">No language dropdown</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-obsidian p-3.5 text-white">
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              Manager ticket · EN
            </p>
            <p className="mt-3 text-sm leading-relaxed">
              Kitchen faucet has been dripping since yesterday.
            </p>
            <div className="mt-4 inline-flex rounded-xl bg-[#65A30D] px-3 py-2 text-xs font-semibold text-obsidian">
              WO-1842 opened · Unit 604
            </div>
          </div>
        </div>
      </div>
    </OsShell>
  );
}

function TurnoverScene() {
  const columns = [
    {
      label: "Inspection",
      cards: [
        { unit: "Unit 1204", meta: "AI: 1 defect", accent: true },
        { unit: "Unit 809", meta: "Photos · 2 defects" },
        { unit: "Unit 415", meta: "Waiting vendor" },
      ],
    },
    {
      label: "Cleaning",
      cards: [
        { unit: "Unit 902", meta: "Deep clean" },
        { unit: "Unit 218", meta: "Paint touch-up" },
        { unit: "Unit 1101", meta: "Vendor on site" },
      ],
    },
    {
      label: "Ready",
      cards: [
        { unit: "Unit 1106", meta: "Lease packet" },
        { unit: "Unit 507", meta: "Keys issued" },
        { unit: "Unit 330", meta: "Move-in booked" },
      ],
    },
  ] as const;

  return (
    <OsShell moduleLabel="Turnovers">
      <div className="flex h-full flex-col p-3 md:p-4">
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
            Live
          </span>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-3 gap-2 md:gap-3">
          {columns.map((column) => (
            <div
              key={column.label}
              className="flex min-h-0 flex-col rounded-2xl border border-zinc-200/70 bg-white/90 p-2 md:p-2.5"
            >
              <p className="mb-2 truncate text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                {column.label}
              </p>
              <div className="flex flex-col gap-1.5">
                {column.cards.map((card) => (
                  <UnitCard
                    key={card.unit}
                    unit={card.unit}
                    meta={card.meta}
                    accent={"accent" in card ? Boolean(card.accent) : false}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </OsShell>
  );
}

function OpenLobbyScene() {
  return (
    <OsShell moduleLabel="OpenLobby">
      <div className="flex h-full flex-col p-3 md:p-4">
        <div className="mb-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
            Access & parcels
          </p>
          <p className="text-sm font-semibold text-obsidian">
            Live lobby · Unit 604
          </p>
        </div>
        <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-2">
          <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-obsidian p-4 text-white md:p-5">
            <p className="text-xs text-zinc-500">1× Guest Pass</p>
            <p className="metric mt-2 text-4xl font-semibold tracking-tight text-[#65A30D] md:text-5xl">
              4826
            </p>
            <p className="mt-2 text-xs text-zinc-400">Expires 21:00 ET</p>
            <span className="mt-4 w-fit rounded-full bg-[#65A30D] px-2.5 py-1 text-[10px] font-semibold text-obsidian">
              PIN issued
            </span>
          </div>
          <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 md:p-5">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
              Expedibox
            </p>
            <p className="mt-3 text-sm font-semibold text-obsidian">
              Parcel ready · Locker A-14
            </p>
            <p className="mt-1 text-xs text-zinc-500">Amazon · just arrived</p>
            <div className="mt-4 rounded-xl bg-[#65A30D]/15 px-3 py-2 text-xs font-medium text-[#65A30D]">
              Pickup code sent to resident app
            </div>
          </div>
        </div>
      </div>
    </OsShell>
  );
}

function AccountingScene() {
  return (
    <OsShell moduleLabel="Accounting">
      <div className="flex h-full flex-col p-3 md:p-4">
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
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-zinc-200/70 bg-white p-3"
            >
              <p className="text-xs text-zinc-500">{item.label}</p>
              <p className="metric mt-1 text-lg font-semibold text-obsidian">
                {item.value}
              </p>
              <p className="mt-1 text-[10px] text-zinc-400">{item.n} items</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white px-4 py-3">
          <div>
            <p className="text-sm font-medium text-obsidian">
              Synced to Yardi / Head Office
            </p>
            <p className="text-xs text-zinc-500">
              Photo attestation · GL mapping
            </p>
          </div>
          <span className="rounded-full bg-[#65A30D] px-3 py-1 text-xs font-semibold text-obsidian">
            Reconciled
          </span>
        </div>
      </div>
    </OsShell>
  );
}
