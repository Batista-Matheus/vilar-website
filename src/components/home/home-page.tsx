"use client";

import {
  Building2,
  DoorOpen,
  Languages,
  ShieldCheck,
  WifiOff,
  FileText,
} from "lucide-react";
import { useBooking } from "@/components/booking/booking-context";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { ProductShowcase } from "@/components/home/product-showcase";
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

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="hero-grid absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(132,204,22,0.2),transparent_55%)]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-14 md:px-8 md:pb-20 md:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="animate-rise mb-4 text-sm font-medium text-brand">
              The Operating System for Modern Residential Buildings — Built in
              Canada
            </p>
            <h1 className="animate-rise delay-100 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
              Run every building on one intelligent operating system.
            </h1>
            <p className="animate-rise delay-200 mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 md:text-lg">
              Ontario residential operations with bidirectional resident
              translation, OpenLobby access, building accounting, and
              Yardi/ERP sync — for managers, residents, and head office.
            </p>
            <div className="animate-rise delay-300 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" onClick={openBooking}>
                Start 30-Day Pilot
              </Button>
              <Button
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
              </Button>
            </div>
          </div>

          <div className="animate-rise delay-400 mt-10 md:mt-16">
            <ProductShowcase />
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-8 lg:py-12">
          {benchmarks.map((item) => (
            <div key={item.label} className="text-center lg:text-left">
              <p className="metric text-2xl font-semibold tracking-tight text-obsidian md:text-3xl">
                {item.value}
              </p>
              <p className="mt-1 text-sm text-zinc-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-zinc-surface py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight text-obsidian md:text-4xl">
              Built for every role in the building.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600 md:text-lg">
              Vilar connects on-site execution, resident experience, and
              portfolio oversight on one property truth.
            </p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {pillars.map((pillar) => (
              <article
                key={pillar.title}
                className="rounded-3xl border border-zinc-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:p-8"
              >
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
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-white py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight text-obsidian md:text-4xl">
              Canadian-ready from day one.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600 md:text-lg">
              Translation, compliance paperwork, and offline mechanical rooms —
              designed for how Ontario buildings actually operate.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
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
                title: "Offline mechanical queue",
                copy: "Garage and elevator sync when connectivity returns.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-5"
              >
                <item.icon
                  className="mb-3 size-5 text-brand-text"
                  strokeWidth={1.75}
                />
                <h3 className="font-semibold tracking-tight text-obsidian">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-zinc-600">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ConversionBanner />
    </>
  );
}
