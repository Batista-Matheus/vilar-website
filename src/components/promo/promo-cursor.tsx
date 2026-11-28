"use client";

import { motion } from "framer-motion";

export function PromoCursor({
  x,
  y,
  clicking = false,
  dragging = false,
}: {
  x: number | string;
  y: number | string;
  clicking?: boolean;
  dragging?: boolean;
}) {
  return (
    <motion.div
      className="pointer-events-none absolute z-30"
      style={{ left: x, top: y }}
      animate={{
        left: x,
        top: y,
        scale: clicking ? 0.88 : dragging ? 1.05 : 1,
      }}
      transition={{ type: "spring", stiffness: 220, damping: 22, mass: 0.6 }}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
        aria-hidden
      >
        <path
          d="M5 3.5 19 12.2l-6.2 1.3L10.3 21 5 3.5Z"
          fill="#65A30D"
          stroke="#09090B"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
      {clicking || dragging ? (
        <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-[#65A30D] ring-2 ring-obsidian" />
      ) : null}
    </motion.div>
  );
}
