"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Locale-stable grouping so SSR and client never diverge. */
function formatCad(n: number) {
  const rounded = Math.round(n);
  const negative = rounded < 0;
  const digits = String(Math.abs(rounded));
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return negative ? `-${grouped}` : grouped;
}

export function SpringNumber({
  value,
  className,
  format = formatCad,
  prefix = "",
  suffix = "",
}: {
  value: number;
  className?: string;
  format?: (n: number) => string;
  prefix?: string;
  suffix?: string;
}) {
  const [mounted, setMounted] = useState(false);
  const motionValue = useMotionValue(value);
  const spring = useSpring(motionValue, { stiffness: 120, damping: 20 });
  const display = useTransform(
    spring,
    (latest) => `${prefix}${format(latest)}${suffix}`,
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    motionValue.set(value);
  }, [motionValue, value]);

  // SSR + first client paint: identical static text (no motion subscription).
  if (!mounted) {
    return (
      <span className={cn("metric tabular-nums", className)}>
        {prefix}
        {format(value)}
        {suffix}
      </span>
    );
  }

  return (
    <motion.span className={cn("metric tabular-nums", className)}>
      {display}
    </motion.span>
  );
}
