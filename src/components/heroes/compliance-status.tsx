"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";

const checks = [
  {
    id: "master-key",
    title: "Master Key Audit",
    detail: "Last scan · today 08:14",
    delay: 0.15,
  },
  {
    id: "noe",
    title: "Notice of Entry",
    detail: "Unit 604 · delivered + ack",
    delay: 0.45,
  },
  {
    id: "aoda",
    title: "AODA checklist",
    detail: "Lobby path · signed off",
    delay: 0.75,
  },
] as const;

export function ComplianceStatusVisual() {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-elevated p-4 md:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
          Ontario compliance board
        </p>
        <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-[#84CC16]">
          3 / 3 verified
        </span>
      </div>

      <div className="space-y-2.5">
        {checks.map((item) => (
          <motion.div
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-obsidian px-3.5 py-3"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: item.delay, duration: 0.35 }}
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {item.title}
              </p>
              <p className="mt-0.5 truncate text-xs text-zinc-500">
                {item.detail}
              </p>
            </div>
            <motion.span
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#84CC16]/35 bg-[#84CC16]/10 px-2.5 py-1 text-[10px] font-semibold text-[#84CC16]"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                delay: item.delay + 0.25,
                type: "spring",
                stiffness: 320,
                damping: 16,
              }}
            >
              <Check className="size-3" strokeWidth={2.5} />
              Verified
            </motion.span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
