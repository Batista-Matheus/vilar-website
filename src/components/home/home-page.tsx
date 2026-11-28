"use client";

import {
  Building2,
  DoorOpen,
  FileText,
  Languages,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { TranslationDemo } from "@/components/automations/translation-demo";
import { useBooking } from "@/components/booking/booking-context";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { AnimatedMetric } from "@/components/motion/count-up";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { SpringButton } from "@/components/motion/spring-button";
import { ProductShowcase } from "@/components/home/product-showcase";
import { PromoReel } from "@/components/promo/promo-reel";
import { usePromo } from "@/components/promo/promo-context";
import { Button } from "@/components/ui/button";

const benchmarks = [
  { value: "220+", label: "Units per Manager" },
  { value: "100%", label: "Auto-Translated Resident Threads" },
  { value: "10s", label: "LTB-Ready Notices" },
  { value: "Offline", label: "No Wi-Fi / LTE Sync" },
];

const pillars = [
  {
    title: "On-Site Building Managers",
    copy: "One briefing for work orders, OpenLobby access, calendar, Quiet Hours, and Ontario notices — without chasing five apps.",
    icon: Building2,
  },
  {
    title: "Residents",
    copy: "Native-language maintenance chat, amenity booking, parcel alerts, and guest passes that just work on the phone.",
    icon: DoorOpen,
  },
  {
    title: "Head Office / Portfolio Directors",
    copy: "Portfolio KPIs, invoice audit, fire/AODA tracking, renewal radar, and Yardi/ERP sync across every building.",
    icon: ShieldCheck,
  },
];

export function HomePage() {
  const { openBooking } = useBooking();
  const { openPromo } = usePromo();

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="hero-grid absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(132,204,22,0.2),transparent_55%)]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-14 md:px-8 md:pb-20 md:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <Reveal>
              <p className="mb-4 text-sm font-medium text-brand">
                The Operating System for Modern Residential Buildings — Built in
                Canada
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
                Run every building on one intelligent operating system.
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 md:text-lg">
                Ontario residential operations with bidirectional resident
                translation, OpenLobby access, building accounting, and
                Yardi/ERP sync — for managers, residents, and head office.
              </p>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <SpringButton size="lg" onClick={openBooking}>
                  Start 30-Day Pilot
                </SpringButton>
                <SpringButton
                  size="lg"
                  variant="outline-dark"
                  onClick={openPromo}
                >
                  Watch 20s Promo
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
                  variant="ghost-dark"
                >
                  Live Interactive Demo
                </SpringButton>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.3} className="mt-10 md:mt-14">
            <PromoReel />
          </Reveal>

          <Reveal delay={0.12} className="mt-10 md:mt-14">
            <ProductShowcase />
          </Reveal>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-white">
        <Stagger className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-8 lg:py-12">
          {benchmarks.map((item) => (
            <StaggerItem key={item.label}>
              <AnimatedMetric value={item.value} label={item.label} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="border-b border-zinc-200/70 bg-zinc-surface py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <Reveal className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight text-obsidian md:text-4xl">
              Built for every role in the building.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600 md:text-lg">
              Vilar connects on-site execution, resident experience, and
              portfolio oversight on one property truth.
            </p>
          </Reveal>
          <Stagger className="mt-12 grid gap-8 md:grid-cols-3">
            {pillars.map((pillar) => (
              <StaggerItem key={pillar.title}>
                <article className="rounded-3xl border border-zinc-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:p-8">
                  <div className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-brand-tint text-brand-text">
                    <pillar.icon className="size-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight text-obsidian">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 md:text-base">
                    {pillar.copy}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-white py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <Reveal className="mb-10 max-w-2xl">
            <p className="mb-2 text-sm font-medium text-brand-text">
              Hands-on mini-demo
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-obsidian md:text-4xl">
              Zero-friction bidirectional translation.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600 md:text-lg">
              Click a top-10 language pill or type a quick phrase — watch the
              English manager ticket and translated resident reply update live.
            </p>
          </Reveal>
          <Reveal>
            <TranslationDemo />
          </Reveal>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-obsidian py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <Reveal className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
              Canadian-ready from day one.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400 md:text-lg">
              Translation, compliance paperwork, and No Wi-Fi / LTE coverage
              queues — designed for how Ontario buildings actually operate.
            </p>
          </Reveal>
          <Stagger className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Languages,
                title: "Zero-friction translation",
                copy: "Residents write naturally. Managers get English by default.",
              },
              {
                icon: FileText,
                title: "LTB-ready workflows",
                copy: "N1, N5, N9 and 24h Notice of Entry in seconds.",
              },
              {
                icon: WifiOff,
                title: "No Wi-Fi / LTE coverage",
                copy: "Local queue in the mechanical room — syncs automatically when signal returns.",
              },
            ].map((item) => (
              <StaggerItem key={item.title}>
                <SpotlightCard className="p-5">
                  <item.icon
                    className="mb-3 size-5 text-brand"
                    strokeWidth={1.75}
                  />
                  <h3 className="font-semibold tracking-tight text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">{item.copy}</p>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-8">
            <Button variant="outline-dark" onClick={openPromo}>
              Replay 20s promo
            </Button>
          </Reveal>
        </div>
      </section>

      <ConversionBanner />
    </>
  );
}
