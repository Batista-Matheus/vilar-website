"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  NOTICE_OF_ENTRY_BY_LANG,
  TOP_LANGUAGES,
  type LanguageId,
} from "@/lib/languages";

const CYCLE_MS = 2800;

export function ResidentsMobileVisual() {
  const [index, setIndex] = useState(0);
  const lang = TOP_LANGUAGES[index];
  const notice = NOTICE_OF_ENTRY_BY_LANG[lang.id as LanguageId];

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % TOP_LANGUAGES.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="rounded-3xl border border-white/10 bg-elevated p-4 md:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
          Resident App · live
        </p>
        <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-zinc-400">
          Unit 604
        </span>
      </div>

      <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-obsidian">
        <div className="border-b border-white/10 px-3 py-2.5">
          <LayoutGroup id="residents-hero-langs">
            <div className="flex gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {TOP_LANGUAGES.map((item, i) => {
                const active = i === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    className={`relative shrink-0 rounded-lg px-2 py-1 text-[10px] font-medium transition-colors ${
                      active ? "text-obsidian" : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="residents-lang-pill"
                        className="absolute inset-0 rounded-lg bg-[#65A30D]"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    ) : null}
                    <span className="relative z-10">{item.nativeLabel}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        <div className="space-y-3 p-3.5 md:p-4">
          <div className="rounded-2xl border border-white/10 bg-elevated p-3.5">
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
              Notice of Entry
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={lang.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28 }}
              >
                <p
                  className="mt-2 text-sm font-semibold leading-snug text-white"
                  dir={lang.id === "ar" || lang.id === "ur" ? "rtl" : "ltr"}
                >
                  {notice.title}
                </p>
                <p
                  className="mt-1.5 text-xs leading-relaxed text-zinc-400"
                  dir={lang.id === "ar" || lang.id === "ur" ? "rtl" : "ltr"}
                >
                  {notice.detail}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <motion.div
              key={`ack-${lang.id}`}
              className="rounded-2xl border border-[#65A30D]/35 bg-[#65A30D]/10 px-3 py-3"
              initial={{ opacity: 0.4, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 280, damping: 18 }}
            >
              <div className="flex items-center gap-2">
                <motion.span
                  className="size-2 shrink-0 rounded-full bg-[#65A30D]"
                  animate={{ scale: [1, 1.35, 1], opacity: [1, 0.55, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
                <p
                  className="text-[11px] font-semibold leading-snug text-[#65A30D]"
                  dir={lang.id === "ar" || lang.id === "ur" ? "rtl" : "ltr"}
                >
                  {notice.acknowledged}
                </p>
              </div>
            </motion.div>

            <div className="rounded-2xl border border-white/10 bg-elevated px-3 py-3">
              <p className="text-[10px] uppercase tracking-[0.08em] text-zinc-500">
                Amenity Booking
              </p>
              <p className="mt-1 text-xs font-medium text-white">
                Guest Suite · Confirmed
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
