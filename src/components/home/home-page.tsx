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
import { PromoReel } from "@/components/promo/promo-reel";
import { usePromo } from "@/components/promo/promo-context";
import { Button } from "@/components/ui/button";

const benchmarks = [
  { value: "220+", label: "Units per Manager" },
  { value: "100%", label: "Auto-Translated Resident Threads" },
  { value: "10s", label: "LTB-Ready Notices" },
  { value: "Offline", label: "Garage/Elevator Sync" },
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
        <div
          className="pointer-events-none absolute inset-0 opacity-100"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse 70% 60% at 50% 40%, black, transparent)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_58%,rgba(101,163,13,0.18),transparent_70%)]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-14 md:px-8 md:pb-20 md:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <Reveal>
              <p className="mb-4 text-sm font-medium text-[#65A30D]">
                The Operating System for Modern Residential Buildings — Built in
                Canada
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
                <span className="text-white">Run every building on one </span>
                <span className="bg-gradient-to-r from-white via-zinc-200 to-lime-300 bg-clip-text text-transparent">
                  intelligent operating system.
                </span>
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

          <Reveal delay={0.3} className="relative mt-8 md:mt-10">
            <div className="pointer-events-none absolute -left-4 top-1/3 z-10 hidden xl:flex">
              <div className="rounded-2xl border border-white/15 bg-obsidian/90 px-3.5 py-3 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-sm">
                <p className="text-[10px] uppercase tracking-[0.08em] text-zinc-500">
                  OpenLobby
                </p>
                <p className="mt-1 text-xs font-medium text-white">
                  Guest pass verified
                </p>
                <span className="mt-2 inline-flex rounded-full bg-[#65A30D]/15 px-2 py-0.5 text-[10px] font-medium text-[#65A30D]">
                  Live
                </span>
              </div>
            </div>
            <div className="pointer-events-none absolute -right-4 top-[42%] z-10 hidden xl:flex">
              <div className="rounded-2xl border border-white/15 bg-obsidian/90 px-3.5 py-3 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-sm">
                <p className="text-[10px] uppercase tracking-[0.08em] text-zinc-500">
                  24h Notice of Entry
                </p>
                <p className="mt-1 text-xs font-medium text-white">Signed</p>
                <span className="mt-2 inline-flex rounded-full bg-[#65A30D]/15 px-2 py-0.5 text-[10px] font-medium text-[#65A30D]">
                  Acknowledged
                </span>
              </div>
            </div>
            <PromoReel onRequestTheater={openPromo} />
          </Reveal>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-white">
        <Stagger className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:px-8 lg:py-10">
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
              Click a language pill or type a quick phrase — watch the English
              manager ticket and translated resident reply update live.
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
              Translation, compliance paperwork, and No Wi-Fi / LTE coverage —
              designed for how Ontario buildings actually operate.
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
                copy: "Garage and elevator sync when connectivity returns.",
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
