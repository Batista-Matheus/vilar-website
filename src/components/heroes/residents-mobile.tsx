"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useEffect, useState } from "react";

const languages = [
  {
    id: "en",
    label: "English",
    title: "24h Notice of Entry",
    detail: "Annual HVAC & Filter Service • Tomorrow, 10:00 AM – 1:00 PM",
    acknowledged: "Acknowledged by Resident",
  },
  {
    id: "zh",
    label: "中文",
    title: "24小时进入通知",
    detail: "年度暖通空调与滤网服务 • 明天 上午 10:00 – 下午 1:00",
    acknowledged: "住户已确认",
  },
  {
    id: "hi",
    label: "हिन्दी",
    title: "24 घंटे प्रवेश सूचना",
    detail: "वार्षिक HVAC और फ़िल्टर सेवा • कल, सुबह 10:00 – दोपहर 1:00",
    acknowledged: "निवासी द्वारा स्वीकार किया गया",
  },
  {
    id: "es",
    label: "Español",
    title: "Aviso de Entrada 24h",
    detail:
      "Servicio anual de HVAC y filtros • Mañana, 10:00 a.m. – 1:00 p.m.",
    acknowledged: "Confirmado por el residente",
  },
  {
    id: "fr",
    label: "Français",
    title: "Avis d'entrée 24 h",
    detail: "Entretien annuel CVC et filtres • Demain, 10 h – 13 h",
    acknowledged: "Accusé réception par le résident",
  },
  {
    id: "ar",
    label: "العربية",
    title: "إشعار دخول قبل 24 ساعة",
    detail:
      "صيانة التكييف والفلاتر السنوية • غدًا، 10:00 صباحًا – 1:00 ظهرًا",
    acknowledged: "تم التأكيد من قبل الساكن",
  },
  {
    id: "bn",
    label: "বাংলা",
    title: "২৪ ঘণ্টার প্রবেশ নোটিশ",
    detail:
      "বার্ষিক HVAC ও ফিল্টার সার্ভিস • আগামীকাল, সকাল ১০:০০ – দুপুর ১:০০",
    acknowledged: "বাসিন্দা স্বীকার করেছেন",
  },
  {
    id: "pt",
    label: "Português",
    title: "Aviso de Entrada 24h",
    detail: "Manutenção anual de HVAC e filtros • Amanhã, 10:00 – 13:00",
    acknowledged: "Confirmado pelo morador",
  },
  {
    id: "ru",
    label: "Русский",
    title: "Уведомление о входе за 24 часа",
    detail:
      "Ежегодное обслуживание HVAC и фильтров • Завтра, 10:00 – 13:00",
    acknowledged: "Подтверждено жильцом",
  },
  {
    id: "ur",
    label: "اردو",
    title: "24 گھنٹے کی داخلے کی نوٹس",
    detail: "سالانہ HVAC اور فلٹر سروس • کل، صبح 10:00 – دوپہر 1:00",
    acknowledged: "رہائشی نے تصدیق کی",
  },
] as const;

const CYCLE_MS = 2800;

export function ResidentsMobileVisual() {
  const [index, setIndex] = useState(0);
  const lang = languages[index];
  const rtl = lang.id === "ar" || lang.id === "ur";

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % languages.length);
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
              {languages.map((item, i) => {
                const active = i === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    className={`relative shrink-0 rounded-lg px-2 py-1 text-[10px] font-medium transition-colors ${
                      active
                        ? "text-obsidian"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="residents-lang-pill"
                        className="absolute inset-0 rounded-lg bg-[#84CC16]"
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
                  dir={rtl ? "rtl" : "ltr"}
                >
                  {lang.title}
                </p>
                <p
                  className="mt-1.5 text-xs leading-relaxed text-zinc-400"
                  dir={rtl ? "rtl" : "ltr"}
                >
                  {lang.detail}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <motion.div
              key={`ack-${lang.id}`}
              className="rounded-2xl border border-[#84CC16]/35 bg-[#84CC16]/10 px-3 py-3"
              initial={{ opacity: 0.4, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: 0.2,
                type: "spring",
                stiffness: 280,
                damping: 18,
              }}
            >
              <div className="flex items-center gap-2">
                <motion.span
                  className="size-2 shrink-0 rounded-full bg-[#84CC16]"
                  animate={{ scale: [1, 1.35, 1], opacity: [1, 0.55, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
                <p
                  className="text-[11px] font-semibold leading-snug text-[#84CC16]"
                  dir={rtl ? "rtl" : "ltr"}
                >
                  {lang.acknowledged}
                </p>
              </div>
            </motion.div>

            <div className="rounded-2xl border border-white/10 bg-elevated px-3 py-3">
              <p className="text-[10px] uppercase tracking-[0.08em] text-zinc-500">
                Amenity Booking
              </p>
              <p className="mt-1 text-xs font-medium text-white">
                Amenity Space · Confirmed
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
