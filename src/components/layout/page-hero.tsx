import { availability as moduleLabel, moduleRates } from "@/lib/lya-pricing";
import { Showroom } from "./showroom";
import { AfterHero, HeroLinks } from "@/components/experience";
import type { ReactNode } from "react";
import {
  HeroItem,
  HeroStagger,
  HeroVisual,
} from "@/components/motion/hero-enter";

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
  const topic = eyebrow.replace("[ Vilar AI // ", "").replace(" ]", "");
  const extra = moduleRates.find((m) => m.topic === topic);
  const availability = extra
    ? moduleLabel(extra.cents)
    : topic === "Residents" ? "Included in Lya Pro and Vilar OS" : topic === "Vendors & Contractors"
      ? "Lya Pro · Vilar OS"
      : topic === "Rent & Ledger"
        ? "Vilar OS"
        : topic === "AI Triage"
          ? "All three plans"
          : "";
  return (
    <>
      <section
        data-topic={eyebrow}
        className="v-hero relative overflow-x-hidden bg-obsidian text-[#FAFAFA]"
        data-enter
        suppressHydrationWarning
      >
        <div className="v-arch absolute inset-0" suppressHydrationWarning />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(132,204,22,0.14),transparent_55%)]"
          suppressHydrationWarning
        />
        <div
          className="relative mx-auto max-w-6xl px-5 pb-12 pt-10 md:px-8 md:pb-16 md:pt-12"
          suppressHydrationWarning
        >
          <div
            className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10"
            suppressHydrationWarning
          >
            <HeroStagger className="lg:col-span-6">
              <HeroItem>
                <p className="tech-label mb-3 text-[#84CC16]">
                  {topic}
                  {extra ? (
                    <a
                      className="block mt-2 text-zinc-300 hover:underline"
                      href="/pricing#modules"
                    >
                      {availability}
                    </a>
                  ) : (
                    availability && (
                      <span className="block mt-2 text-zinc-300">
                        {availability}
                      </span>
                    )
                  )}
                </p>
              </HeroItem>
              <HeroItem>
                <h1 className="font-display text-3xl font-semibold tracking-display leading-monument sm:text-4xl md:text-[2.75rem]">
                  {title.slice(0, title.lastIndexOf(" ") + 1)}
                  <span>{title.slice(title.lastIndexOf(" ") + 1)}</span>
                </h1>
              </HeroItem>
              <HeroItem>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-[#A1A1AA] md:text-lg">
                  {description}
                </p>
              </HeroItem>
              <HeroItem>
                <HeroLinks />
              </HeroItem>
            </HeroStagger>
            {
              <HeroVisual className="lg:col-span-6">
                <Showroom>{visual}</Showroom>
              </HeroVisual>
            }
          </div>
        </div>
      </section>
      <AfterHero />
    </>
  );
}
