"use client";

import { useBooking } from "@/components/booking/booking-context";
import { Reveal } from "@/components/motion/reveal";
import { SpringButton } from "@/components/motion/spring-button";

export function ConversionBanner({
  title = "Run your next building on Vilar.",
  subtitle = "Start a 30-day pilot with Yardi import included — zero setup fee, Canadian billing.",
}: {
  title?: string;
  subtitle?: string;
}) {
  const { openBooking } = useBooking();

  return (
    <section className="bg-obsidian py-16 text-white md:py-20">
      <Reveal className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 md:flex-row md:items-center lg:px-8">
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-400">
            {subtitle}
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <SpringButton size="lg" onClick={openBooking}>
            Start 30-Day Pilot
          </SpringButton>
          <SpringButton
            nativeButton={false}
            render={
              <a
                href="https://vilar-os.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
              />
            }
            size="lg"
            variant="outline-dark"
          >
            Live Interactive Demo
          </SpringButton>
        </div>
      </Reveal>
    </section>
  );
}
