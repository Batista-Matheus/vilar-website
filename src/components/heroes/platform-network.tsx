"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const nodes = [
  { id: "manager", label: "Manager OS", x: 18, y: 18 },
  { id: "resident", label: "Resident", x: 82, y: 18 },
  { id: "vendor", label: "Vendor", x: 18, y: 82 },
  { id: "headoffice", label: "Head Office", x: 82, y: 82 },
] as const;

export function PlatformNetworkVisual() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-elevated p-4 md:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
          Property truth · live sync
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-obsidian px-2.5 py-1 text-[10px] text-[#84CC16]">
          <span className="size-1.5 animate-pulse rounded-full bg-[#84CC16]" />
          Synced
        </span>
      </div>

      <div className="relative aspect-[5/3.2] w-full sm:aspect-[16/10]">
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full"
          aria-hidden
        >
          {nodes.map((node, index) => (
            <g key={node.id}>
              <line
                x1="50"
                y1="50"
                x2={node.x}
                y2={node.y}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="0.6"
              />
              {mounted ? (
                <motion.circle
                  r="1.4"
                  fill="#84CC16"
                  initial={{ cx: 50, cy: 50, opacity: 0.2 }}
                  animate={{
                    cx: [50, node.x],
                    cy: [50, node.y],
                    opacity: [0.15, 1, 0.15],
                  }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: index * 0.35,
                  }}
                />
              ) : (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="1.4"
                  fill="#84CC16"
                  opacity="0.35"
                />
              )}
            </g>
          ))}
        </svg>

        <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
          <div className="rounded-2xl border border-[#84CC16]/40 bg-obsidian px-3 py-2 text-center shadow-[0_0_24px_rgba(132,204,22,0.2)]">
            <p className="text-[10px] uppercase tracking-[0.08em] text-zinc-500">
              Core
            </p>
            <p className="text-sm font-semibold text-white">Vilar Core</p>
          </div>
        </div>

        {nodes.map((node) => (
          <div
            key={node.id}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
          >
            <div className="rounded-xl border border-white/10 bg-obsidian/95 px-2.5 py-1.5 text-center backdrop-blur-sm">
              <p className="whitespace-nowrap text-[11px] font-medium text-zinc-200">
                {node.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
