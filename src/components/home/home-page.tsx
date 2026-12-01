"use client";

import Link from "next/link";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionTemplate,
  useMotionValue,
} from "framer-motion";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { TranslationDemo } from "@/components/automations/translation-demo";
import { useBooking } from "@/components/booking/booking-context";
import { Button } from "@/components/ui/button";
import { APP_URL } from "@/lib/links";
import { cn } from "@/lib/utils";

/* ────────────────────────────────────────────────────────────────────────── */
/* Shared motion helpers                                                     */
/* ────────────────────────────────────────────────────────────────────────── */

const EASE = [0.2, 0.8, 0.2, 1] as const;

const springy =
  "transition-[transform,background-color,color,border-color,box-shadow,filter] duration-[150ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-px active:not-aria-[haspopup]:scale-[0.97]";

const ghostDark =
  "border-white/[0.08] bg-white/5 text-[#FAFAFA] hover:bg-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]";

function BlurIn({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, filter: "blur(6px)", y: 10 }}
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={{ duration: 0.6, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

function RiseIn({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

function SectionIntro({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <motion.div
      className="max-w-2xl"
      initial={{ opacity: 0, clipPath: "inset(12% 0 0 0)" }}
      whileInView={{ opacity: 1, clipPath: "inset(0% 0 0 0)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <p className="tech-label text-[#65A30D]">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-5xl">
        {title}
      </h2>
      <p className="mt-4 max-w-prose text-base leading-relaxed text-[#A1A1AA]">
        {body}
      </p>
    </motion.div>
  );
}

function BentoCell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  }

  const glow = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, rgba(101, 163, 13, 0.16), transparent 55%)`;
  const ring = useMotionTemplate`radial-gradient(220px circle at ${mouseX}px ${mouseY}px, rgba(132, 204, 22, 0.45), transparent 55%)`;

  return (
    <div
      onMouseMove={handleMove}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]",
        className,
      )}
    >
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{ background: glow }}
      />
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{
          background: ring,
          padding: 1,
          maskImage:
            "linear-gradient(#000,#000) content-box, linear-gradient(#000,#000)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
        }}
      />
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 1 · Hero                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */

const consoleContexts = [
  {
    id: "head-office",
    label: "Head Office",
    title: "Head Office",
    site: "Vexora Residential Group",
    sub: "Portfolio controls",
    rows: [
      { tag: "Approval", title: "Invoice #4471 · Apex Mechanical", meta: "Matched to WO-1842 · Within authority" },
      { tag: "CapEx", title: "Boiler B2 · Alderwynn Place", meta: "Replacement window 2028 · Forecast updated" },
      { tag: "Analytics", title: "Zero-Touch Resolution", meta: "71% this month · +6 pts" },
    ],
  },
  {
    id: "manager-os",
    label: "Manager OS",
    title: "Manager OS",
    site: "Alderwynn Place · 220 Units",
    sub: "Operations console",
    rows: [
      { tag: "AI Triage", title: "Unit 1408 · HVAC leak", meta: "Translated from Mandarin · Notice drafted" },
      { tag: "Vendor Check-In", title: "Apex Mechanical · Key #M-04", meta: "Signed out 09:15 AM" },
      { tag: "Offline Sync", title: "Mechanical Room Mode", meta: "Encrypted queue ready" },
    ],
  },
  {
    id: "openlobby",
    label: "OpenLobby",
    title: "OpenLobby Access",
    site: "Corvath Heights · Lobby",
    sub: "Courier & visitor access",
    rows: [
      { tag: "Courier", title: "Parcel drop · Unit 902", meta: "Intercom answered by AI · Door released" },
      { tag: "Visitor", title: "Guest for Unit 1210", meta: "Resident approved in app · 2:41 PM" },
      { tag: "Audit", title: "Lobby door events", meta: "Logged · Immutable trail" },
    ],
  },
] as const;

function LiveConsole() {
  const [active, setActive] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(
      () => setActive((value) => (value + 1) % consoleContexts.length),
      5200,
    );
    return () => window.clearInterval(timer);
  }, [paused]);

  const ctx = consoleContexts[active];

  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="flex min-w-0 flex-col gap-2.5 border-b border-white/[0.08] px-3 py-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="relative flex size-2 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#65A30D] opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-[#65A30D]" />
          </span>
          <span className="tech-label truncate text-[#A1A1AA]">LIVE OS · VILAR AI</span>
        </div>
        <LayoutGroup id="hero-console">
          <div className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {consoleContexts.map((item, index) => {
              const isActive = index === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`0${index + 1}. ${item.title}`}
                  aria-pressed={isActive}
                  onClick={() => setActive(index)}
                  className={cn(
                    "relative shrink-0 whitespace-nowrap rounded-md px-2 py-1.5 font-mono text-[10px] tabular-nums transition-colors duration-150",
                    isActive ? "text-[#84CC16]" : "text-[#A1A1AA] hover:text-[#FAFAFA]",
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="hero-console-pill"
                      className="absolute inset-0 rounded-md bg-[#65A30D]/15"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                  <span className="relative z-10">
                    0{index + 1}. {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      <div className="relative min-w-0 p-3 sm:p-4 md:p-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={ctx.id}
            initial={{ opacity: 0, filter: "blur(4px)", y: 8 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            exit={{ opacity: 0, filter: "blur(4px)", y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <div className="mb-5 flex min-w-0 items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="tech-label text-[#A1A1AA]">Context</p>
                <p className="mt-1 font-display text-lg font-semibold tracking-display leading-monument text-[#FAFAFA] sm:text-xl">
                  {ctx.title}
                </p>
              </div>
              <div className="min-w-0 shrink text-right">
                <p className="truncate font-mono text-xs tabular-nums text-[#FAFAFA]">
                  {ctx.site}
                </p>
                <p className="tech-label mt-1 text-[#A1A1AA]">{ctx.sub}</p>
              </div>
            </div>
            <ul className="space-y-2">
              {ctx.rows.map((row, index) => (
                <motion.li
                  key={row.title}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EASE, delay: 0.08 + index * 0.08 }}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-obsidian/70 px-3.5 py-3 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]"
                >
                  <div className="min-w-0">
                    <p className="tech-label text-[#65A30D]">{row.tag}</p>
                    <p className="mt-0.5 truncate text-sm text-[#FAFAFA]">{row.title}</p>
                  </div>
                  <span className="max-w-[40%] shrink-0 text-right font-mono text-[10px] tabular-nums text-[#A1A1AA]">
                    {row.meta}
                  </span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Hero() {
  const { openBooking } = useBooking();

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-obsidian text-[#FAFAFA]"
      aria-labelledby="home-hero-h"
    >
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-80" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_72%_28%,rgba(101,163,13,0.14),transparent_65%)]" />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 pb-14 pt-10 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="min-w-0 lg:col-span-5">
          <BlurIn>
            <div className="mb-5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
              <span className="tech-label text-[#65A30D]">
                VILAR AI // BUILDING OPERATIONS OS
              </span>
              <span className="hidden text-white/20 sm:inline">/</span>
              <span className="tech-label hidden text-[#A1A1AA] sm:inline">
                Region: ca-central-1
              </span>
              <span className="hidden text-white/20 md:inline">/</span>
              <span className="tech-label hidden text-[#A1A1AA] md:inline">
                PIPEDA + AODA
              </span>
            </div>
          </BlurIn>

          <BlurIn delay={0.06}>
            <h1
              id="home-hero-h"
              className="max-w-full font-display text-[2rem] font-semibold leading-[0.98] tracking-[-0.04em] text-[#FAFAFA] sm:text-4xl md:text-5xl lg:text-[3.25rem]"
            >
              Building Operations OS
              <br />
              <span className="text-[#71717A]">for Canadian multifamily.</span>
            </h1>
          </BlurIn>

          <BlurIn delay={0.12}>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#A1A1AA] sm:mt-5 sm:text-base md:text-lg">
              Ten operational pillars — turnovers, Ontario compliance, vendor
              gates, financial controls, CapEx, moves, amenities, Rules
              Concierge, and portfolio analytics. Import a CSV and go live in
              five minutes, or connect your existing ERP. Hosted in
              ca-central-1.
            </p>
          </BlurIn>

          <BlurIn delay={0.18}>
            <div className="mt-6 flex w-full min-w-0 flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
              <Button
                nativeButton={false}
                render={<a href={APP_URL} target="_blank" rel="noopener noreferrer" />}
                size="lg"
                className={cn("w-full sm:w-auto", springy)}
              >
                Explore Interactive Demo
              </Button>
              <Button
                size="lg"
                className={cn("w-full border sm:w-auto", ghostDark, springy)}
                onClick={openBooking}
              >
                Start 30-Day Pilot
              </Button>
            </div>
          </BlurIn>

          <BlurIn delay={0.24}>
            <dl className="mt-8 grid min-w-0 grid-cols-3 gap-2 border-t border-white/[0.08] pt-5 sm:mt-10 sm:gap-3 sm:pt-6">
              {[
                ["ONBOARDING", "5 min CSV", "Or ERP · no lock-in"],
                ["PILLARS", "10 ops", "Turnover → Analytics"],
                ["SOVEREIGNTY", "Canada", "ca-central-1 · PIPEDA & AODA"],
              ].map(([term, value, sub]) => (
                <div key={term} className="min-w-0">
                  <dt className="tech-label text-[#A1A1AA]">{term}</dt>
                  <dd className="mt-1 font-mono text-xs tabular-nums text-[#FAFAFA] sm:text-sm">
                    {value}
                  </dd>
                  <dd className="mt-0.5 font-mono text-[10px] text-[#A1A1AA]">{sub}</dd>
                </div>
              ))}
            </dl>
          </BlurIn>
        </div>

        <motion.div
          className="min-w-0 lg:col-span-7"
          initial={{ opacity: 0, filter: "blur(8px)", y: 16 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
        >
          <LiveConsole />
        </motion.div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 2 · Scroll story                                                           */
/* ────────────────────────────────────────────────────────────────────────── */

const storySteps = [
  {
    id: "turnover",
    title: "Make-Ready turnovers with AI visual inspection",
    body: "Unit 604 moves Vacant → Make Ready → Inspect → Lease Ready on a live Kanban. Room photos are AI-graded; failed checks open work orders before a clipboard ever hits the desk.",
    tags: ["Make-Ready", "AI Vision", "Checklist"],
    panelTitle: "Turnover · Unit 604",
    panel: [
      ["Paint punch", "Done"],
      ["Vision inspect", "Pass 94%"],
      ["Lease Ready", "Queued"],
    ],
  },
  {
    id: "compliance",
    title: "Ontario Compliance + Vendor COI / WSIB Gate",
    body: "Fire Code, TSSA, Backflow, extinguishers, and RTA/LTB Notices chase certificates automatically. Expired COI or WSIB blocks vendor dispatch — Master Key checkouts stay auditable.",
    tags: ["Fire Code", "TSSA", "COI · WSIB"],
    panelTitle: "Compliance · Alderwynn Place",
    panel: [
      ["Backflow certificate", "Collected"],
      ["Apex Mechanical WSIB", "Valid to Mar"],
      ["Northline Elevator COI", "Dispatch blocked"],
    ],
  },
  {
    id: "finance",
    title: "Head Office controls, CapEx, and cost per unit",
    body: "Building budgets, authority-based approvals, and invoice-to-Work-Order matching give Vexora true cost per unit — while asset lifecycle feeds CapEx forecasts before surprises hit.",
    tags: ["Budgets", "WO match", "CapEx"],
    panelTitle: "Head Office · Vexora",
    panel: [
      ["Invoice ↔ WO-1842", "Matched"],
      ["Cost per unit · Q4", "CAD $412"],
      ["Boiler B2 replacement", "Forecast 2028"],
    ],
  },
  {
    id: "resident",
    title: "Moves, amenities, and House Rules Concierge",
    body: "Elevator bookings with deposits, guest suites with integrated payment, and an AI Concierge that answers from that building’s House Rules — not a generic script.",
    tags: ["Moves", "Amenities", "Rules AI"],
    panelTitle: "Residents · Corvath Heights",
    panel: [
      ["Service elevator · Sat 9–12", "Deposit held"],
      ["Guest suite · 2 nights", "Paid"],
      ["“Can I BBQ on my balcony?”", "Answered"],
    ],
  },
  {
    id: "onboarding",
    title: "Analytics + 5-minute CSV onboarding",
    body: "Track Zero-Touch Resolution Rate and anomalies across the portfolio. Import a spreadsheet and go live in five minutes — or connect your ERP. No lock-in either way.",
    tags: ["Zero-Touch", "CSV", "ERP optional"],
    panelTitle: "Onboarding · units.csv",
    panel: [
      ["220 units imported", "Done"],
      ["Residents matched", "98%"],
      ["Building live", "4 min 41 s"],
    ],
  },
] as const;

function ScrollStory() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(index)) setActive(index);
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const step = storySteps[active];
  const total = storySteps.length;

  return (
    <section className="border-t border-white/[0.08] bg-obsidian py-20 md:py-28">
      <div className="relative mx-auto max-w-6xl px-5 lg:px-8">
        <div className="mb-14 max-w-2xl">
          <p className="tech-label text-[#65A30D]">[ Vilar AI // Building Operations OS ]</p>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-5xl">
            Ten pillars. One operating system.
          </h2>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-[#A1A1AA]">
            Standalone from a CSV in five minutes — or wired into the ERP you
            already run. Hosted exclusively in ca-central-1.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-20 lg:col-span-5 lg:space-y-28 lg:py-6">
            {storySteps.map((item, index) => (
              <motion.div
                key={item.id}
                id={`scroll-${item.id}`}
                data-index={index}
                ref={(node: HTMLDivElement | null) => {
                  refs.current[index] = node;
                }}
                animate={{
                  opacity: index === active ? 1 : 0.4,
                  scale: index === active ? 1 : 0.995,
                }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <p className="tech-label text-[#65A30D]">
                  0{index + 1} / 0{total}
                </p>
                <h3 className="mt-3 font-display text-2xl font-semibold tracking-display leading-monument text-[#FAFAFA]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] md:text-base">
                  {item.body}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-white/[0.08] bg-[#111114] px-2.5 py-1 font-mono text-[10px] tabular-nums text-[#A1A1AA]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-28">
              <div className="panel-graphite overflow-hidden rounded-2xl p-6 md:p-8">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <p className="tech-label text-[#A1A1AA]">Live panel</p>
                  <div className="flex gap-1.5">
                    {storySteps.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={item.title}
                        className="h-1 w-6 overflow-hidden rounded-full bg-white/[0.08]"
                        onClick={() =>
                          document
                            .getElementById(`scroll-${item.id}`)
                            ?.scrollIntoView({ behavior: "smooth", block: "center" })
                        }
                      >
                        <motion.span
                          className="block h-full rounded-full bg-[#65A30D]"
                          animate={{ width: index <= active ? "100%" : "0%" }}
                          transition={{ duration: 0.4, ease: EASE }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, filter: "blur(4px)", y: 8 }}
                    animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                    exit={{ opacity: 0, filter: "blur(4px)", y: -8 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  >
                    <p className="font-display text-2xl font-semibold tracking-display leading-monument text-[#FAFAFA]">
                      {step.panelTitle}
                    </p>
                    <ul className="mt-6 space-y-2">
                      {step.panel.map(([label, status], index) => (
                        <motion.li
                          key={label}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, ease: EASE, delay: 0.06 + index * 0.07 }}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-obsidian/70 px-3.5 py-3"
                        >
                          <span className="text-sm text-[#FAFAFA]">{label}</span>
                          <span
                            className={cn(
                              "font-mono text-[10px] tabular-nums",
                              status.includes("blocked") ? "text-amber-400" : "text-[#84CC16]",
                            )}
                          >
                            {status}
                          </span>
                        </motion.li>
                      ))}
                    </ul>
                    <p className="tech-label mt-6 text-[#A1A1AA]">
                      Region: ca-central-1 · PIPEDA + AODA
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 3 · Pillars                                                                */
/* ────────────────────────────────────────────────────────────────────────── */

const pillars = [
  ["Unit Turnover (Make-Ready)", "Checklist-driven make-ready with AI visual inspection that grades room photos and opens work orders on defects."],
  ["Ontario Compliance Engine", "Fire Code, TSSA, Backflow, extinguishers, and RTA/LTB Notices — with automatic certificate collection and chase."],
  ["Vendor COI & WSIB Gate", "Expired COI or WSIB blocks dispatch automatically. Master Key checkouts stay on an immutable audit trail."],
  ["Head Office Financial Controls", "Building budgets, authority-based approvals, invoice-to-Work-Order matching, and true cost per unit."],
  ["Asset Lifecycle & CapEx Forecasting", "Track asset age, warranty, and replacement windows so CapEx is planned — not surprised."],
  ["Move-In / Move-Out Logistics", "Service elevator bookings, refundable deposits, and move checklists on one operations calendar."],
  ["Amenities & Guest Suite Booking", "Bookable amenities and guest suites with integrated payment, tax totals, and conflict locks."],
  ["Building Rules AI Concierge", "Instant resident answers grounded in that building’s House Rules — not generic chatbot filler."],
  ["Portfolio Analytics", "Zero-Touch Resolution Rate, SLA drift, and anomaly detection across every site you operate."],
  ["5-Minute CSV Onboarding", "Go live from a spreadsheet in five minutes — or sync your existing ERP. No lock-in either way."],
] as const;

function Pillars() {
  return (
    <section id="pillars" className="border-t border-white/[0.08] bg-obsidian py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <SectionIntro
          eyebrow="Operational pillars"
          title="Everything a building needs to run."
          body="Vilar AI is an independent Building Operations OS — import a CSV and operate in five minutes, or sync the ERP you already trust. No lock-in."
        />

        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-5">
          {pillars.map(([title, body], index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASE, delay: (index % 5) * 0.06 }}
            >
              <div className="flex h-full flex-col bg-[#111114] p-4 transition-colors duration-200 hover:bg-[#151518] md:p-5">
                <p className="font-mono text-[10px] tabular-nums text-[#65A30D]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 font-display text-sm font-semibold tracking-tight text-[#FAFAFA] md:text-[15px]">
                  {title}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#A1A1AA]">{body}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <RiseIn className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          <Link className="m-link tech-label text-[#FAFAFA]" href="/platform">
            Platform modules →
          </Link>
          <Link className="m-link tech-label text-[#A1A1AA]" href="/automations">
            AI &amp; automations →
          </Link>
        </RiseIn>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 4 · Operator surface (bento)                                               */
/* ────────────────────────────────────────────────────────────────────────── */

function OfflineCell() {
  const [offline, setOffline] = useState(false);

  return (
    <BentoCell className="p-5 md:col-span-6 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="tech-label text-[#A1A1AA]">Mechanical Room</p>
          <h3 className="mt-2 font-display text-xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-2xl">
            Offline mode
          </h3>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={offline}
          aria-label="Simulate offline mode"
          onClick={() => setOffline((value) => !value)}
          className={cn(
            "relative h-8 w-14 shrink-0 rounded-full border border-white/[0.08] transition-colors duration-[180ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]",
            offline ? "bg-[#65A30D]" : "bg-obsidian",
          )}
        >
          <motion.span
            className="absolute left-1 top-1 size-5 rounded-full bg-[#FAFAFA] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35)]"
            animate={{ x: offline ? 24 : 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 32 }}
          />
        </button>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
        Simulate Wi-Fi / LTE drop at Alderwynn Place. Work orders land in an
        encrypted local queue, then sync when the deck reconnects.
      </p>
      <div
        className={cn(
          "mt-4 rounded-xl border px-4 py-3 font-mono text-xs tabular-nums transition-colors duration-[180ms]",
          offline
            ? "border-[#65A30D]/40 bg-[#65A30D]/10 text-[#84CC16]"
            : "border-white/[0.08] bg-obsidian text-[#A1A1AA]",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={offline ? "off" : "on"}
            className="block"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {offline
              ? "Offline · 3 work orders queued · AES-256 local store"
              : "Online · ca-central-1 · Montréal · TLS 1.3"}
          </motion.span>
        </AnimatePresence>
      </div>
    </BentoCell>
  );
}

function KillSwitchCell() {
  const [killed, setKilled] = useState(false);

  const statuses = killed
    ? [
        ["Triage", "Paused"],
        ["Voice", "Human only"],
        ["Audit", "Immutable"],
      ]
    : [
        ["Triage", "Routing"],
        ["Voice", "Live"],
        ["Audit", "Immutable"],
      ];

  return (
    <BentoCell className="p-5 md:col-span-6 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="tech-label text-[#A1A1AA]">Operator control</p>
          <h3 className="mt-2 font-display text-xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-2xl">
            AI Kill Switch
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
            Industrial hardware feel — pause autonomous triage and voice
            routing for Vexora Residential Group instantly.
          </p>
        </div>
        <motion.button
          type="button"
          aria-pressed={killed}
          onClick={() => setKilled((value) => !value)}
          whileTap={{ scale: 0.96 }}
          className={cn(
            "min-w-[9rem] rounded-xl border px-4 py-3.5 text-left shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-[background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
            killed
              ? "border-red-500/50 bg-red-500/15 text-red-200"
              : "border-white/[0.08] bg-obsidian text-[#FAFAFA] hover:border-[#65A30D]/40",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={killed ? "killed" : "armed"}
              className="block"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              <span className="tech-label block opacity-70">
                {killed ? "Engaged" : "Armed"}
              </span>
              <span className="mt-1 block text-sm font-semibold">
                {killed ? "AI paused" : "Kill Switch"}
              </span>
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
      <div className="mt-auto grid gap-2 pt-5 sm:grid-cols-3">
        {statuses.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-white/[0.08] bg-obsidian px-3 py-2.5">
            <p className="tech-label text-[#A1A1AA]">{label}</p>
            <motion.p
              key={value}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={cn(
                "mt-1 font-mono text-xs tabular-nums",
                value === "Paused" || value === "Human only" ? "text-red-300" : "text-[#84CC16]",
              )}
            >
              {value}
            </motion.p>
          </div>
        ))}
      </div>
    </BentoCell>
  );
}

function OperatorSurface() {
  return (
    <section id="controls" className="border-t border-white/[0.08] bg-obsidian py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <SectionIntro
          eyebrow="Operator surface"
          title="Engineering you can feel."
          body="Six asymmetric cells — Offline Mechanical Room Mode, AI Kill Switch, Canadian sovereignty, RLS, live translation, and cloud trust — not decorative icon cards."
        />

        <RiseIn className="mt-12">
          <div className="grid items-stretch gap-3 md:grid-cols-12 md:gap-4">
            <OfflineCell />
            <KillSwitchCell />

            <BentoCell className="justify-between p-5 md:col-span-6 md:p-6">
              <div>
                <p className="tech-label text-[#A1A1AA]">Database engine</p>
                <h3 className="mt-2 font-display text-xl font-semibold tracking-display leading-monument text-[#FAFAFA]">
                  PostgreSQL RLS
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                  Vexora never sees another portfolio’s units — isolation
                  enforced at the SQL policy layer.
                </p>
              </div>
              <p className="tech-label mt-6 text-[#84CC16]">
                organization_id · building_id · unit_id
              </p>
            </BentoCell>

            <BentoCell className="justify-between p-5 md:col-span-6 md:p-6">
              <div>
                <p className="tech-label text-[#A1A1AA]">Cloud trust</p>
                <h3 className="mt-2 font-display text-xl font-semibold tracking-display leading-monument text-[#FAFAFA]">
                  SOC 2 · ISO 27001
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                  Certified cloud substrate under Vilar AI — encryption in
                  transit and at rest.
                </p>
              </div>
              <p className="tech-label mt-6 text-[#84CC16]">TLS 1.3 · AES-256</p>
            </BentoCell>

            <BentoCell className="p-5 md:col-span-7 md:p-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="tech-label text-[#A1A1AA]">
                    Resident thread · Corvath Heights
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-2xl">
                    Bidirectional translation
                  </h3>
                </div>
                <p className="tech-label text-[#A1A1AA]">Manager EN ←→ Resident native</p>
              </div>
              <div className="min-h-0 flex-1">
                <TranslationDemo />
              </div>
            </BentoCell>

            <BentoCell className="justify-between p-5 md:col-span-5 md:p-6">
              <div>
                <p className="tech-label text-[#A1A1AA]">Canadian Sovereignty</p>
                <h3 className="mt-2 font-display text-xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-2xl">
                  ca-central-1 telemetry
                </h3>
              </div>
              <dl className="mt-5 grid flex-1 grid-cols-2 content-stretch gap-2">
                {[
                  ["Hosted in Canada", "Montréal · AWS / Supabase"],
                  ["PIPEDA Compliant", "Private-sector privacy"],
                  ["AODA Ready", "Ontario accessibility"],
                  ["PostgreSQL RLS", "org · building · unit"],
                ].map(([term, value]) => (
                  <div
                    key={term}
                    className="flex flex-col justify-center rounded-xl border border-white/[0.08] bg-obsidian px-3.5 py-3"
                  >
                    <dt className="tech-label text-[#65A30D]">{term}</dt>
                    <dd className="mt-1 text-sm text-[#FAFAFA]">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-[#A1A1AA]">
                Built on SOC 2 Type II &amp; ISO 27001 certified cloud
                infrastructure.
              </p>
            </BentoCell>
          </div>
        </RiseIn>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 5 · Pricing strip                                                          */
/* ────────────────────────────────────────────────────────────────────────── */

const pricingRows = [
  { name: "AI Operations", price: "CAD $5.45", note: "150–300+ unit buildings" },
  { name: "Enterprise + Voice", price: "CAD $6.95", note: "Voice triage + portfolio controls" },
  { name: "Portfolio", price: "From CAD $3.95", note: "1,000+ units · volume commit" },
];

function PricingStrip() {
  return (
    <section id="pricing-strip" className="border-t border-white/[0.08] bg-[#111114] py-20 md:py-24">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <RiseIn className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="tech-label text-[#65A30D]">Commercial · CAD before tax</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-4xl">
              Transparent list pricing.
            </h2>
          </div>
          <Link className="m-link tech-label text-[#FAFAFA]" href="/pricing">
            Full calculator →
          </Link>
        </RiseIn>

        <div className="mt-12 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {pricingRows.map((row, index) => (
            <motion.div
              key={row.name}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASE, delay: index * 0.08 }}
            >
              <div className="grid items-baseline gap-3 py-6 md:grid-cols-[1.2fr_1fr_1fr]">
                <p className="font-display text-xl font-semibold tracking-display text-[#FAFAFA]">
                  {row.name}
                </p>
                <p className="font-mono text-sm tabular-nums text-[#84CC16]">
                  {row.price}
                  <span className="ml-2 text-[#A1A1AA]">/ unit / mo</span>
                </p>
                <p className="text-sm text-[#A1A1AA]">{row.note}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <p className="tech-label mt-6 text-[#A1A1AA]">
          Setup CAD $549 · 100% waived on annual · Enterprise + Voice CAD
          $6.95/unit
        </p>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 6 · Closing CTA                                                            */
/* ────────────────────────────────────────────────────────────────────────── */

function ClosingCta() {
  const { openBooking } = useBooking();

  return (
    <section className="border-t border-white/[0.08] bg-obsidian py-16 text-[#FAFAFA] md:py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 md:flex-row md:items-center lg:px-8">
        <div className="max-w-xl">
          <p className="tech-label mb-3 text-[#65A30D]">[ Vilar AI // Building OS ]</p>
          <h2 className="font-display text-3xl font-semibold tracking-display leading-monument md:text-4xl">
            Walk through Vilar AI on a live building.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#A1A1AA]">
            CSV in five minutes or ERP sync — Canadian billing, hosted in
            ca-central-1, PIPEDA + AODA.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button size="lg" className={springy} onClick={openBooking}>
            Book a Live Walkthrough
          </Button>
          <Button
            nativeButton={false}
            render={<a href={APP_URL} target="_blank" rel="noopener noreferrer" />}
            size="lg"
            className={cn("border", ghostDark, springy)}
          >
            Explore Vilar AI
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */

export function HomePage() {
  return (
    <>
      <Hero />
      <ScrollStory />
      <Pillars />
      <OperatorSurface />
      <PricingStrip />
      <ClosingCta />
    </>
  );
}
