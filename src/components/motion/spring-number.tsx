"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export function SpringNumber({
  value,
  className,
  format = (n: number) => Math.round(n).toLocaleString("en-CA"),
  prefix = "",
  suffix = "",
}: {
  value: number;
  className?: string;
  format?: (n: number) => string;
  prefix?: string;
  suffix?: string;
}) {
  const motionValue = useMotionValue(value);
  const spring = useSpring(motionValue, { stiffness: 120, damping: 20 });
  const display = useTransform(spring, (latest) => `${prefix}${format(latest)}${suffix}`);

  useEffect(() => {
    motionValue.set(value);
  }, [motionValue, value]);

  return (
    <motion.span className={cn("metric tabular-nums", className)}>
      {display}
    </motion.span>
  );
}
