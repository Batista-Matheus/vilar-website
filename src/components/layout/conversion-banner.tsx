"use client";

import { LyaOrb } from "@/components/brand/lya-orb";
import { useBooking } from "@/components/booking/booking-context";
import { SplitWords } from "@/components/motion/split-words";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { DEMO_URL } from "@/lib/links";

/** Closing call to action shared by every page. */
export function ConversionBanner({
  title = "Walk through Vilar AI on a live building.",
  subtitle = "A short walkthrough on a live building — Head Office, Manager OS and the Resident App.",
}: {
  title?: string;
  subtitle?: string;
}) {
  const { openBooking } = useBooking();

  return (
    <section className="relative overflow-hidden border-t border-white/[0.08] bg-obsidian py-24 text-[#FAFAFA] md:py-36">
      <div
        className="lya-halo -right-40 top-1/2 size-[36rem] -translate-y-1/2 md:right-[-6rem]"
        aria-hidden="true"
      />
      <div className="shell-page relative grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="tech-label mb-8 flex items-center gap-3 text-[#A1A1AA]">
            <LyaOrb size={22} />
            <span>Next step</span>
          </div>
          <SplitWords lines={[title]} className="display-lg text-balance" />
          <p data-rise className="mt-8 max-w-xl text-base leading-relaxed text-[#A1A1AA] md:text-lg">
            {subtitle}
          </p>
        </div>
        <div data-rise className="flex w-full flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-stretch">
          <Button size="lg" className="h-14 w-full justify-between px-6 text-base sm:w-auto lg:w-full" onClick={openBooking}>
            Book a Live Walkthrough
            <Icon name="arrow-right-up-linear" className="size-5" />
          </Button>
          <Button
            nativeButton={false}
            render={<a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />}
            size="lg"
            variant="outline-dark"
            className="h-14 w-full justify-between px-6 text-base sm:w-auto lg:w-full"
          >
            Explore Vilar AI
            <Icon name="play-linear" className="size-5" />
          </Button>
        </div>
      </div>
    </section>
  );
}
