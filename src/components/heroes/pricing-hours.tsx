"use client";

import { useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { SpringNumber } from "@/components/motion/spring-number";

function hoursSaved(units: number) {
  // Rough ops model: ~0.35 manager-hours/unit/month recovered via automation
  return Math.round(units * 0.35);
}

export function PricingHoursVisual({
  units: controlledUnits,
  onUnitsChange,
}: {
  units?: number;
  onUnitsChange?: (units: number) => void;
} = {}) {
  const [localUnits, setLocalUnits] = useState(220);
  const units = controlledUnits ?? localUnits;
  const setUnits = onUnitsChange ?? setLocalUnits;
  const hours = useMemo(() => hoursSaved(units), [units]);

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-elevated p-4 md:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
          Ops time recovered
        </p>
        <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-[#65A30D]">
          Live estimate
        </span>
      </div>

      <div className="rounded-2xl border border-white/10 bg-obsidian p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-500">Portfolio units</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-white">
              <SpringNumber value={units} />
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-zinc-500">Hours saved / month</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-[#65A30D]">
              <SpringNumber value={hours} />
              <span className="ml-1 text-sm font-medium text-[#65A30D]/80">
                h
              </span>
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

        <p className="mt-4 text-xs leading-relaxed text-zinc-400">
          Based on translation, triage, and LTB paperwork automation across your
          portfolio.
        </p>
      </div>
    </div>
  );
}
