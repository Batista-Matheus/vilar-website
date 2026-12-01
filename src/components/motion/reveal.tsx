"use client";

import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  y?: number;
  variant?: "rise" | "fade" | "clip" | "blur";
  className?: string;
};

export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  variant = "rise",
  ...props
}: RevealProps) {
  const reduce = useReducedMotion();
  const initial =
    reduce || variant === "fade"
      ? { opacity: 0 }
      : variant === "clip"
        ? { opacity: 0, clipPath: "inset(12% 0 0 0)" }
        : variant === "blur"
          ? { opacity: 0, y: y * 0.4, filter: "blur(8px)" }
          : { opacity: 0, y };
  const shown =
    reduce || variant === "fade"
      ? { opacity: 1 }
      : variant === "clip"
        ? { opacity: 1, clipPath: "inset(0% 0 0 0)" }
        : variant === "blur"
          ? { opacity: 1, y: 0, filter: "blur(0px)" }
          : { opacity: 1, y: 0 };

  return (
    <motion.div
      className={cn(className)}
      initial={initial}
      whileInView={shown}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{
        duration: reduce ? 0.25 : variant === "blur" ? 0.7 : 0.65,
        ease: EASE,
        delay,
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({
  children,
  className,
  stagger = 0.09,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={cn(className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10% 0px" }}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduce ? 0 : stagger,
            delayChildren: reduce ? 0 : 0.04,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={cn(className)}
      variants={{
        hidden: { opacity: 0, y: reduce ? 0 : 22 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: reduce ? 0.25 : 0.55, ease: EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
