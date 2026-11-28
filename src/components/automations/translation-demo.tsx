"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const samples = [
  {
    id: "pt",
    label: "Português",
    resident: "A torneira da cozinha está pingando desde ontem à noite.",
    english: "The kitchen faucet has been dripping since last night.",
    replyEn: "Thanks — we've opened WO-1842 and will visit tomorrow 10–12.",
    replyNative:
      "Obrigado — abrimos a OS-1842 e visitaremos amanhã das 10 às 12.",
  },
  {
    id: "es",
    label: "Español",
    resident: "El elevador del estacionamiento hace un ruido fuerte.",
    english: "The parking garage elevator is making a loud noise.",
    replyEn: "Logged as priority. Vendor dispatched for garage elevator.",
    replyNative:
      "Registrado como prioridad. Proveedor enviado al elevador del garage.",
  },
  {
    id: "zh",
    label: "中文",
    resident: "包裹已经到快递柜了，请告诉我取件码。",
    english: "My parcel is in the locker — please send the pickup code.",
    replyEn: "Parcel A-14 is ready. Pickup code sent to your resident app.",
    replyNative: "包裹 A-14 已就绪。取件码已发送到您的住户应用。",
  },
];

export function TranslationDemo() {
  const [active, setActive] = useState(samples[0]);
  const [showNativeReply, setShowNativeReply] = useState(false);

  return (
    <div className="rounded-3xl border border-zinc-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:p-6">
      <div className="mb-4 flex flex-wrap gap-2">
        {samples.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => {
              setActive(sample);
              setShowNativeReply(false);
            }}
            className={cn(
              "rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150",
              active.id === sample.id
                ? "bg-brand text-obsidian"
                : "bg-zinc-surface text-zinc-600 hover:bg-zinc-100",
            )}
          >
            {sample.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-4">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
            Resident types naturally
          </p>
          <p className="mt-3 text-sm leading-relaxed text-obsidian">
            {active.resident}
          </p>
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
          <p className="mt-3 text-sm leading-relaxed">{active.english}</p>
          <div className="mt-4 rounded-xl border border-zinc-800 bg-elevated p-3">
            <p className="text-xs text-zinc-500">Auto-translated reply</p>
            <p className="mt-1 text-sm text-zinc-200">
              {showNativeReply ? active.replyNative : active.replyEn}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
