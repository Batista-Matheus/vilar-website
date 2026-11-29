"use client";

import { motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

function SafeReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // SSR + first client paint stay identical (fully visible).
  // Motion starts only after hydration.
  if (!mounted) {
    return <div className={cn(className)}>{children}</div>;
  }

  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export function FeatureBlock({
  eyebrow,
  title,
  description,
  bullets,
  reverse = false,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  reverse?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-zinc-200/70 py-16 md:py-24">
      <div
        className={cn(
          "mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-2 lg:gap-16 lg:px-8",
          reverse && "lg:[&>*:first-child]:order-2",
        )}
      >
        <SafeReveal>
          <p className="mb-2 text-sm font-medium text-brand-text">{eyebrow}</p>
          <h2 className="text-3xl font-semibold tracking-tight text-obsidian md:text-4xl">
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-600">
            {description}
          </p>
          <ul className="mt-6 space-y-3">
            {bullets.map((bullet) => (
              <li key={bullet} className="flex gap-3 text-sm text-zinc-700">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </SafeReveal>
        <SafeReveal delay={0.1}>{children}</SafeReveal>
      </div>
    </section>
  );
}

export function MockFrame({
  title,
  children,
  dark = false,
}: {
  title: string;
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-3xl border shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
        dark
          ? "border-zinc-800 bg-obsidian text-white"
          : "border-zinc-200/70 bg-white text-obsidian",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2 border-b px-4 py-3 text-xs",
          dark
            ? "border-zinc-800 text-zinc-500"
            : "border-zinc-200/70 text-zinc-500",
        )}
      >
        <span className="size-2 rounded-full bg-zinc-400/60" />
        <span className="size-2 rounded-full bg-zinc-400/60" />
        <span className="size-2 rounded-full bg-zinc-400/60" />
        <span className="ml-2 truncate">{title}</span>
      </div>
      <div className="p-4 md:p-5">{children}</div>
    </div>
  );
}
