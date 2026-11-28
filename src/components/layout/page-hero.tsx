"use client";

import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";

export function PageHero({
  eyebrow,
  title,
  description,
  visual,
}: {
  eyebrow: string;
  title: string;
  description: string;
  visual?: ReactNode;
}) {
  return (
    <section className="relative overflow-x-hidden bg-obsidian text-white">
      <div className="hero-grid absolute inset-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(132,204,22,0.18),transparent_55%)]" />
      <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-10 md:px-8 md:pb-16 md:pt-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="mb-2 text-sm font-medium text-brand">{eyebrow}</p>
            </Reveal>
            <Reveal delay={0.06}>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl md:text-[2.75rem] md:leading-[1.12]">
                {title}
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-400 md:text-lg">
                {description}
              </p>
            </Reveal>
          </div>
          {visual ? (
            <Reveal delay={0.1} className="lg:col-span-6">
              {visual}
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
