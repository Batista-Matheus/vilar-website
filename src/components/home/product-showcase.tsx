"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "manager", label: "Manager OS" },
  { id: "resident", label: "Resident App" },
  { id: "headoffice", label: "Head Office" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function ProductShowcase() {
  const [tab, setTab] = useState<TabId>("manager");

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(circle_at_center,rgba(132,204,22,0.16),transparent_65%)] blur-2xl" />
      <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-obsidian shadow-[0_40px_80px_-24px_rgba(0,0,0,0.7)]">
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-800 px-3 py-3 md:px-4">
          <div className="mr-2 hidden items-center gap-1.5 sm:flex">
            <span className="size-2.5 rounded-full bg-zinc-700" />
            <span className="size-2.5 rounded-full bg-zinc-700" />
            <span className="size-2.5 rounded-full bg-zinc-700" />
          </div>
          <LayoutGroup id="product-showcase-tabs">
            <div className="flex flex-1 gap-1 overflow-x-auto">
              {tabs.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "relative shrink-0 rounded-xl px-3 py-2 text-xs font-medium md:text-sm",
                      active
                        ? "text-obsidian"
                        : "text-zinc-400 hover:text-white",
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="showcase-active-pill"
                        className="absolute inset-0 rounded-xl bg-brand"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    ) : null}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        <div className="bg-zinc-surface p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28 }}
            >
              {tab === "manager" ? <ManagerPreview /> : null}
              {tab === "resident" ? <ResidentPreview /> : null}
              {tab === "headoffice" ? <HeadOfficePreview /> : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function ManagerPreview() {
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-400">
            Daily briefing
          </p>
          <h3 className="text-lg font-semibold tracking-tight text-obsidian md:text-xl">
            The Grove · 220 units
          </h3>
        </div>
        <span className="rounded-full bg-lime-500/10 px-3 py-1 text-xs font-medium text-lime-800 ring-1 ring-inset ring-lime-600/20">
          12 open work orders
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Occupancy", value: "96.4%" },
          { label: "Deliveries today", value: "18" },
          { label: "Quiet hours", value: "On track" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <p className="text-xs text-zinc-500">{kpi.label}</p>
            <p className="metric mt-1 text-xl font-semibold tracking-tight text-obsidian">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-2xl border border-zinc-200/70 bg-white p-4">
        <p className="mb-3 text-sm font-medium text-obsidian">Lobby access</p>
        <div className="space-y-2">
          {[
            ["604", "Delivery PIN verified", "bg-brand"],
            ["318", "Guest pass issued", "bg-zinc-400"],
            ["112", "Vendor check-in", "bg-amber-500"],
          ].map(([unit, event, tone]) => (
            <div
              key={unit}
              className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2.5"
            >
              <div className="flex items-center gap-3">
                <span className="metric font-medium text-obsidian">{unit}</span>
                <span className="text-sm text-zinc-600">{event}</span>
              </div>
              <span className={cn("size-2 rounded-full", tone)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ResidentPreview() {
  return (
    <div className="mx-auto max-w-sm rounded-[2rem] border border-zinc-200/70 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-zinc-500">Unit 604 · The Grove</p>
          <p className="font-semibold tracking-tight text-obsidian">Bom dia, Ana</p>
        </div>
        <span className="rounded-full bg-brand-tint px-2.5 py-1 text-[10px] font-medium text-brand-text">
          PT → EN
        </span>
      </div>
      <div className="space-y-2">
        {[
          { title: "OpenLobby PIN", meta: "Guest pass · expires 9 PM" },
          { title: "Parcel ready", meta: "Expedibox A-14" },
          {
            title: "Amenity booking",
            meta: "Custom rate & local tax rules",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-zinc-200/70 bg-zinc-50 px-4 py-3"
          >
            <p className="text-sm font-medium text-obsidian">{item.title}</p>
            <p className="text-xs text-zinc-500">{item.meta}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-2xl bg-obsidian p-4 text-white">
        <p className="text-xs text-zinc-400">Maintenance chat</p>
        <p className="mt-1 text-sm">
          “A torneira da cozinha está pingando desde ontem.”
        </p>
        <p className="mt-2 text-xs text-brand">Manager sees: Kitchen faucet leaking since yesterday.</p>
      </div>
    </div>
  );
}

function HeadOfficePreview() {
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-400">
            Portfolio
          </p>
          <h3 className="text-lg font-semibold tracking-tight text-obsidian md:text-xl">
            All Properties — The Tricar Group
          </h3>
        </div>
        <span className="rounded-full bg-lime-500/10 px-3 py-1 text-xs font-medium text-lime-800 ring-1 ring-inset ring-lime-600/20">
          2 buildings in scope
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Portfolio units", value: "412" },
          { label: "Pilot savings / 30d", value: "$18.4k" },
          { label: "Fire audits due", value: "3" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-zinc-200/70 bg-white p-4"
          >
            <p className="text-xs text-zinc-500">{kpi.label}</p>
            <p className="metric mt-1 text-xl font-semibold tracking-tight text-obsidian">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-3 overflow-hidden rounded-2xl border border-zinc-200/70 bg-white">
        <div className="grid grid-cols-3 border-b border-zinc-200/70 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-500">
          <span>Property</span>
          <span>Open WOs</span>
          <span>Renewals</span>
        </div>
        {[
          ["The Grove", "12", "7"],
          ["Oakridge Towers", "9", "4"],
        ].map((row) => (
          <div
            key={row[0]}
            className="grid grid-cols-3 border-b border-zinc-200/70 px-4 py-3 text-sm last:border-0"
          >
            <span className="font-medium text-obsidian">{row[0]}</span>
            <span className="metric text-zinc-600">{row[1]}</span>
            <span className="metric text-zinc-600">{row[2]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
