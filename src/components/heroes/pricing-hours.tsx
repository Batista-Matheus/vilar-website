"use client";

import { useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { SpringNumber } from "@/components/motion/spring-number";

/** AI Operations list price — CAD / unit / month before tax */
export const AI_OPS_PER_UNIT = 5.45;
/** Minimum monthly commitment per building (CAD) */
export const MIN_BUILDING_COMMITMENT = 650;
/** Rough fragmented-stack cost (access + portal + triage + inspection) */
const FRAGMENTED_PER_UNIT = 9.25;

export function estimateAiOpsMonthly(units: number) {
  return Math.max(MIN_BUILDING_COMMITMENT, Math.round(units * AI_OPS_PER_UNIT));
}

function estimateFragmentedMonthly(units: number) {
  return Math.round(units * FRAGMENTED_PER_UNIT);
}

export function PricingHoursVisual({
  units: controlledUnits,
  onUnitsChange,
}: {
  units?: number;
  onUnitsChange?: (units: number) => void;
} = {}) {
  const [localUnits, setLocalUnits] = useState(200);
  const units = controlledUnits ?? localUnits;
  const setUnits = onUnitsChange ?? setLocalUnits;

  const vilar = useMemo(() => estimateAiOpsMonthly(units), [units]);
  const fragmented = useMemo(() => estimateFragmentedMonthly(units), [units]);
  const savings = Math.max(0, fragmented - vilar);

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-elevated p-4 md:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
          ROI estimate · CAD
        </p>
        <span className="rounded-full border border-[#84CC16]/40 bg-[#84CC16]/10 px-2.5 py-1 text-[10px] text-[#84CC16]">
          AI Ops · $5.45 / unit
        </span>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-500">Portfolio units</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-white">
              <SpringNumber value={units} />
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-zinc-500">Vilar AI Ops / mo</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-[#84CC16]">
              <SpringNumber value={vilar} prefix="$" />
            </p>
          </div>
        </div>

        <div className="mt-5">
          <Slider
            value={[units]}
            min={50}
            max={2000}
            step={10}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : units;
              setUnits(next);
            }}
            className="w-full"
          />
          <div className="mt-2 flex justify-between text-[10px] text-zinc-500">
            <span>50</span>
            <span>2,000+</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
            <p className="text-zinc-500">Fragmented tools</p>
            <p className="mt-1 font-semibold tabular-nums text-zinc-300">
              <SpringNumber value={fragmented} prefix="$" />
              <span className="ml-1 text-[10px] font-normal text-zinc-500">
                / mo
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-[#84CC16]/30 bg-[#84CC16]/10 px-3 py-2.5">
            <p className="text-[#84CC16]/80">Est. savings</p>
            <p className="mt-1 font-semibold tabular-nums text-[#84CC16]">
              <SpringNumber value={savings} prefix="$" />
              <span className="ml-1 text-[10px] font-normal text-[#84CC16]/70">
                / mo
              </span>
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-zinc-400">
          Example: 220 units × CAD $5.45 = CAD $1,199/mo. Default slider: 200
          units = CAD $1,090/mo. Compared against a fragmented stack (access
          control, resident portal, AI triage, inspection tools). Before
          applicable provincial tax.
        </p>
      </div>
    </div>
  );
}
