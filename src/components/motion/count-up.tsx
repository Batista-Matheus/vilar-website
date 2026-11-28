"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function CountUp({
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
  className,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20px" });
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { stiffness: 90, damping: 20 });
  const display = useTransform(spring, (latest) => {
    const fixed = decimals > 0 ? latest.toFixed(decimals) : Math.round(latest).toString();
    return `${prefix}${fixed}${suffix}`;
  });

  useEffect(() => {
    if (inView) motionValue.set(value);
  }, [inView, motionValue, value]);

  return (
    <motion.span ref={ref} className={cn("metric tabular-nums", className)}>
      {display}
    </motion.span>
  );
}

export function AnimatedMetric({
  value,
  label,
  className,
}: {
  value: string;
  label: string;
  className?: string;
}) {
  const numeric = value.match(/^(\d+(?:\.\d+)?)/);
  const suffix = value.replace(/^[\d.]+/, "");

  return (
    <div className={cn("text-center lg:text-left", className)}>
      <p className="text-2xl font-semibold tracking-tight text-obsidian md:text-3xl">
        {numeric ? (
          <CountUp value={Number(numeric[1])} suffix={suffix} />
        ) : (
          <span className="metric">{value}</span>
        )}
      </p>
      <p className="mt-1 text-sm text-zinc-500">{label}</p>
    </div>
  );
}
