"use client";

import { useBooking } from "@/components/booking/booking-context";
import { Button } from "@/components/ui/button";


export function ConversionBanner({
  title = "Walk through Vilar AI on a live building.",
  subtitle = "A short walkthrough on a live building — Head Office, Manager OS and the Resident App.",
}: {
  title?: string;
  subtitle?: string;
}) {
  const { openWalkthrough } = useBooking();

  return (
    <section
      className="v-end border-t border-white/[0.08] bg-obsidian py-16 text-[#FAFAFA] md:py-20"
      suppressHydrationWarning
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 md:flex-row md:items-center lg:px-8">
        <div className="max-w-xl">
          <p className="tech-label mb-3 text-[#84CC16]">
            <a className="underline underline-offset-4" href="/pilot">Explore the 60-day pilot</a>
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-display leading-monument md:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#A1A1AA]">
            {subtitle}
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button size="lg" className="w-full sm:w-auto" onClick={openWalkthrough}>
            Schedule a walkthrough
          </Button>
          <Button
            nativeButton={false}
            render={
              <a href="/demo/#workspace" />
            }
            size="lg"
            variant="outline-dark"
            className="w-full sm:w-auto"
          >
            Open interactive demo
          </Button>
        </div>
      </div>
    </section>
  );
}
