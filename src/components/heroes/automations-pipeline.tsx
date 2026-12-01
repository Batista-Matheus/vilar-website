"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const steps = [
  {
    id: "inbox",
    label: "Inbox",
    title: "ana@resident.ca",
    detail: "Kitchen leak — Unit 318",
  },
  {
    id: "ai",
    label: "AI triage",
    title: "Classified · Maintenance",
    detail: "Priority: High · Route: Manager OS",
  },
  {
    id: "wo",
    label: "Work Order",
    title: "WO-1842 created",
    detail: "Vendor queue · SLA 4h",
  },
] as const;

function StepPanel({
  active,
  animate,
}: {
  active: (typeof steps)[number];
  animate: boolean;
}) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.08em] text-zinc-500">
        {active.label}
      </p>
      <p className="mt-2 text-sm font-semibold text-white">{active.title}</p>
      <p className="mt-1 text-xs text-zinc-400">{active.detail}</p>
      {active.id === "wo" ? (
        animate ? (
          <motion.div
            className="mt-4 inline-flex rounded-full bg-[#84CC16] px-3 py-1 text-[11px] font-semibold text-obsidian"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
          >
            Work Order ready
          </motion.div>
        ) : (
          <div className="mt-4 inline-flex rounded-full bg-[#84CC16] px-3 py-1 text-[11px] font-semibold text-obsidian">
            Work Order ready
          </div>
        )
      ) : (
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-zinc-800">
          {animate ? (
            <motion.div
              className="h-full rounded-full bg-[#84CC16]"
              initial={{ width: "12%" }}
              animate={{ width: active.id === "ai" ? "72%" : "38%" }}
              transition={{ duration: 1.6, ease: "easeInOut" }}
            />
          ) : (
            <div
              className="h-full rounded-full bg-[#84CC16]"
              style={{ width: active.id === "ai" ? "72%" : "38%" }}
            />
          )}
        </div>
      )}
    </div>
  );
}

export function AutomationsPipelineVisual() {
  const [step, setStep] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = window.setInterval(() => {
      setStep((current) => (current + 1) % steps.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  const active = steps[step];

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-elevated p-4 md:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
          AI triage pipeline
        </p>
        <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-[#84CC16]">
          Auto-route on
        </span>
      </div>

      <div className="mb-4 flex items-center gap-1.5">
        {steps.map((item, index) => (
          <div key={item.id} className="flex flex-1 items-center gap-1.5">
            <div
              className={`flex h-8 flex-1 items-center justify-center rounded-xl border text-[10px] font-medium transition-colors ${
                index <= step
                  ? "border-[#84CC16]/40 bg-[#84CC16]/10 text-[#84CC16]"
                  : "border-white/10 bg-obsidian text-zinc-500"
              }`}
            >
              {item.label}
            </div>
            {index < steps.length - 1 ? (
              <span
                className="hidden size-1.5 shrink-0 rounded-full bg-[#84CC16] sm:block"
                style={{ opacity: index < step ? 1 : 0.25 }}
              />
            ) : null}
          </div>
        ))}
      </div>

      <div className="relative min-h-[9.5rem] overflow-hidden rounded-2xl border border-white/10 bg-obsidian p-4">
        {!mounted ? (
          <StepPanel active={steps[0]} animate={false} />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
            >
              <StepPanel active={active} animate />
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
