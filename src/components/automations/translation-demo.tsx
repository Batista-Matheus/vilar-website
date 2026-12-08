"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const samples = [
  {
    id: "en",
    short: "EN",
    label: "English",
    resident: "The kitchen faucet has been dripping since last night.",
    english: "The kitchen faucet has been dripping since last night.",
    replyEn: "Thanks — we've opened WO-1842 and will visit tomorrow 10–12.",
    replyNative: "Thanks — we've opened WO-1842 and will visit tomorrow 10–12.",
  },
  {
    id: "zh",
    short: "ZH",
    label: "中文",
    resident: "厨房水龙头从昨晚开始一直在滴水。",
    english: "The kitchen faucet has been dripping since last night.",
    replyEn: "Thanks — work order WO-1842 is open for unit 604.",
    replyNative: "谢谢 — 已为 604 单元创建工单 WO-1842。",
  },
  {
    id: "hi",
    short: "HI",
    label: "हिन्दी",
    resident: "कल रात से किचन का नल टपका रहा है।",
    english: "The kitchen faucet has been dripping since last night.",
    replyEn: "Thanks — we've opened WO-1842 for your unit.",
    replyNative: "धन्यवाद — हमने आपके यूनिट के लिए WO-1842 खोला है।",
  },
  {
    id: "es",
    short: "ES",
    label: "Español",
    resident: "El elevador del estacionamiento hace un ruido fuerte.",
    english: "The parking garage elevator is making a loud noise.",
    replyEn: "Logged as priority. Vendor dispatched for garage elevator.",
    replyNative:
      "Registrado como prioridad. Proveedor enviado al elevador del garage.",
  },
  {
    id: "fr",
    short: "FR",
    label: "Français",
    resident: "Le robinet de la cuisine goutte depuis hier soir.",
    english: "The kitchen faucet has been dripping since last night.",
    replyEn: "Thanks — WO-1842 is open. Visit window tomorrow 10–12.",
    replyNative: "Merci — OS-1842 ouverte. Visite demain de 10 h à 12 h.",
  },
  {
    id: "ar",
    short: "AR",
    label: "العربية",
    resident: "الصنبور في المطبخ يقطر منذ الليلة الماضية.",
    english: "The kitchen faucet has been dripping since last night.",
    replyEn: "Thanks — work order WO-1842 is open for unit 604.",
    replyNative: "شكرًا — تم فتح أمر العمل WO-1842 للوحدة 604.",
  },
  {
    id: "bn",
    short: "BN",
    label: "বাংলা",
    resident: "গতাল রাত থেকে রান্নাঘরের কল থেকে পানি পড়ছে।",
    english: "The kitchen faucet has been dripping since last night.",
    replyEn: "Thanks — we've opened WO-1842 for your unit.",
    replyNative: "ধন্যবাদ — আপনার ইউনিটের জন্য WO-1842 খোলা হয়েছে।",
  },
  {
    id: "pt",
    short: "PT",
    label: "Português",
    resident: "A torneira da cozinha está pingando desde ontem à noite.",
    english: "The kitchen faucet has been dripping since last night.",
    replyEn: "Thanks — we've opened WO-1842 and will visit tomorrow 10–12.",
    replyNative:
      "Obrigado — abrimos a OS-1842 e visitaremos amanhã das 10 às 12.",
  },
  {
    id: "ru",
    short: "RU",
    label: "Русский",
    resident: "Кухонный кран течёт со вчерашнего вечера.",
    english: "The kitchen faucet has been dripping since last night.",
    replyEn: "Thanks — WO-1842 is open for your unit.",
    replyNative: "Спасибо — мы открыли заявку WO-1842 по вашей квартире.",
  },
  {
    id: "ur",
    short: "UR",
    label: "اردو",
    resident: "کل رات سے کچن کا نل ٹپک رہا ہے۔",
    english: "The kitchen faucet has been dripping since last night.",
    replyEn: "Thanks — we've opened WO-1842 for your unit.",
    replyNative: "شکریہ — ہم نے آپ کی یونٹ کے لیے WO-1842 کھول دیا ہے۔",
  },
];

function detectSample(phrase: string) {
  const lower = phrase.toLowerCase();
  if (/[\u0600-\u06FF]/.test(phrase)) {
    if (/ٹپک|نل|کچن/.test(phrase)) return samples.find((s) => s.id === "ur");
    return samples.find((s) => s.id === "ar");
  }
  if (/[\u4e00-\u9fff]/.test(phrase) || /包裹|取件|快递|厨房/.test(phrase)) {
    return samples.find((s) => s.id === "zh");
  }
  if (/[\u0900-\u097F]/.test(phrase)) return samples.find((s) => s.id === "hi");
  if (/[\u0980-\u09FF]/.test(phrase)) return samples.find((s) => s.id === "bn");
  if (/[\u0400-\u04FF]/.test(phrase)) return samples.find((s) => s.id === "ru");
  if (
    /torneira|pingando|obrigado|cozinha|vazamento|aquecedor/.test(lower) ||
    /[ãáàâéêíóôõúç]/.test(lower)
  ) {
    return samples.find((s) => s.id === "pt");
  }
  if (
    /elevador|ruido|ruído|estacionamiento|gracias|fuga|calefacci/.test(lower)
  ) {
    return samples.find((s) => s.id === "es");
  }
  if (/robinet|goutte|cuisine|merci/.test(lower)) {
    return samples.find((s) => s.id === "fr");
  }
  if (/faucet|dripping|kitchen/.test(lower)) {
    return samples.find((s) => s.id === "en");
  }
  return null;
}

function heuristicEnglish(phrase: string) {
  const lower = phrase.toLowerCase();
  if (/faucet|drip|leak|kitchen/.test(lower)) {
    return "The kitchen faucet has been dripping / leaking.";
  }
  if (/elevator|garage|noise|loud/.test(lower)) {
    return "The parking garage elevator is making a loud noise.";
  }
  if (/parcel|locker|pickup|package|expedibox/.test(lower)) {
    return "My parcel is in the locker — please send the pickup code.";
  }
  if (/heat|hot water|furnace|boiler/.test(lower)) {
    return "No heat / hot water reported — please dispatch maintenance.";
  }
  return `Work order request: “${phrase.trim()}”`;
}

function synthesizeEnglish(phrase: string) {
  const hit = detectSample(phrase);
  if (hit) return hit.english;
  if (!phrase.trim()) return "Waiting for resident message…";
  return heuristicEnglish(phrase);
}

function synthesizeReply(phrase: string, native: boolean) {
  const hit = detectSample(phrase);
  if (hit) return native ? hit.replyNative : hit.replyEn;
  const lower = phrase.toLowerCase();
  if (/parcel|locker|包裹|取件|expedibox/.test(lower)) {
    return native
      ? "包裹已登记。取件码已发送到住户应用。"
      : "Parcel logged. Pickup code sent to the resident app.";
  }
  return native
    ? "Recebemos sua solicitação e abrimos um chamado."
    : "Thanks — we logged your request and opened a work order.";
}

export function TranslationDemo() {
  const [activeId, setActiveId] = useState(samples[0].id);
  const [customPhrase, setCustomPhrase] = useState("");
  const [showNativeReply, setShowNativeReply] = useState(false);

  const active = samples.find((s) => s.id === activeId) ?? samples[0];
  const phrase = customPhrase.trim() ? customPhrase : active.resident;

  const english = useMemo(() => synthesizeEnglish(phrase), [phrase]);
  const reply = useMemo(
    () => synthesizeReply(phrase, showNativeReply),
    [phrase, showNativeReply],
  );

  return (
    <div className="rounded-3xl border border-zinc-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:p-6">
      <LayoutGroup id="translation-pills">
        <div className="mb-4 flex flex-wrap gap-2">
          {samples.map((sample) => {
            const selected = activeId === sample.id && !customPhrase.trim();
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setActiveId(sample.id);
                  setCustomPhrase("");
                  setShowNativeReply(false);
                }}
                className={cn(
                  "relative rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                  selected ? "text-obsidian" : "text-zinc-600 hover:text-obsidian",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="translation-active-pill"
                    className="absolute inset-0 rounded-xl bg-brand"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                ) : (
                  <span className="absolute inset-0 rounded-xl bg-zinc-surface" />
                )}
                <span className="relative z-10">
                  {sample.short}
                  <span className="ml-1.5 hidden sm:inline">{sample.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <div className="mb-4">
        <label className="mb-2 block text-xs font-medium text-zinc-500">
          Or type a quick test phrase
        </label>
        <Input
          value={customPhrase}
          onChange={(event) => setCustomPhrase(event.target.value)}
          placeholder="Try English, 中文, हिन्दी, Español, Français, العربية, বাংলা, Português, Русский, or اردو…"
          className="h-11 rounded-xl"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-4">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
            Resident types naturally
          </p>
          <AnimatePresence mode="wait">
            <motion.p
              key={phrase}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="mt-3 text-sm leading-relaxed text-obsidian"
            >
              {phrase}
            </motion.p>
          </AnimatePresence>
          <p className="mt-3 text-xs text-zinc-500">
            No language dropdown required.
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/70 bg-obsidian p-4 text-white">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
              Manager sees English
            </p>
            <Button
              size="sm"
              variant="outline-dark"
              onClick={() => setShowNativeReply((v) => !v)}
            >
              {showNativeReply ? "Show English" : "Switch language"}
            </Button>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={english}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="mt-3 text-sm leading-relaxed"
            >
              {english}
            </motion.p>
          </AnimatePresence>
          <motion.div
            layout
            className="mt-4 rounded-xl border border-zinc-800 bg-elevated p-3"
          >
            <p className="text-xs text-zinc-500">Auto-translated reply</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={reply}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-1 text-sm text-zinc-200"
              >
                {reply}
              </motion.p>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
