"use client";

import { motion } from "framer-motion";

export function ResidentsMobileVisual() {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-elevated p-4 md:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
          Resident App · live
        </p>
        <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-zinc-400">
          Unit 604
        </span>
      </div>

      <div className="mx-auto w-full max-w-[16rem]">
        <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-obsidian shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <p className="text-xs font-medium text-white">Vilar</p>
            <span className="size-1.5 rounded-full bg-[#65A30D]" />
          </div>

          <div className="space-y-3 p-4">
            <motion.div
              className="rounded-2xl border border-white/10 bg-elevated p-3.5"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <p className="text-[10px] uppercase tracking-[0.08em] text-zinc-500">
                OpenLobby
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                Guest pass unlock
              </p>
              <div className="mt-3 flex items-end justify-between gap-3">
                <motion.p
                  className="font-mono text-3xl font-semibold tracking-widest text-[#65A30D]"
                  animate={{ opacity: [0.55, 1, 0.55] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                >
                  4826
                </motion.p>
                <motion.span
                  className="rounded-full bg-[#65A30D] px-2.5 py-1 text-[10px] font-semibold text-obsidian"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    delay: 0.55,
                    type: "spring",
                    stiffness: 300,
                    damping: 16,
                  }}
                >
                  Unlocked
                </motion.span>
              </div>
            </motion.div>

            <motion.div
              className="rounded-2xl border border-[#65A30D]/30 bg-[#65A30D]/10 p-3.5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85 }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#65A30D]">
                    Delivery
                  </p>
                  <p className="mt-1 text-sm font-medium text-white">
                    Parcel ready · A-14
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Pickup code sent
                  </p>
                </div>
                <motion.span
                  className="mt-0.5 size-2 shrink-0 rounded-full bg-[#65A30D]"
                  animate={{ scale: [1, 1.35, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
