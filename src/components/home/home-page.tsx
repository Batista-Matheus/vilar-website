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
import { useBooking } from "@/components/booking/booking-context";
import { Button } from "@/components/ui/button";
import { DEMO_URL } from "@/lib/links";
import {
  ConciergeChat,
  RecordDiagram,
  ShiftBriefing,
  TurnoverChecklist,
  VendorGate,
} from "@/components/home/home-animations";
import { cn } from "@/lib/utils";

/* ────────────────────────────────────────────────────────────────────────── */
/* Shared motion helpers                                                     */
/* ────────────────────────────────────────────────────────────────────────── */

const EASE = [0.2, 0.8, 0.2, 1] as const;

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
      <p className="tech-label text-[#84CC16]">{eyebrow}</p>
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

  const glow = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, rgba(132, 204, 22, 0.16), transparent 55%)`;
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
    id: "headoffice",
    label: "Head Office",
    title: "Head Office",
    site: "Your portfolio",
    sub: "12 buildings · 2,840 units",
    rows: [
      { tag: "Portfolio SLA", title: "98.4% within 24h", meta: "Live" },
      { tag: "Active Turnovers", title: "19 units in make-ready", meta: "0 overdue keys" },
      { tag: "Executive Digest", title: "Cheques & debit slips reconciled", meta: "Ready" },
    ],
  },
  {
    id: "manager",
    label: "Manager OS",
    title: "Manager OS",
    site: "Tower A · 220 Units",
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
    site: "Main Entrance · Lobby",
    sub: "Access control",
    rows: [
      { tag: "Courier Pass", title: "PIN #4829 · Expedibox", meta: "Single-use · Expires in 12m" },
      { tag: "Self-Guided Tour", title: "Unit 604 · 2:00 PM", meta: "ID verified · Fob active" },
      { tag: "Move-In Elevator", title: "Service Cab B · Booked", meta: "$250 deposit logged" },
    ],
  },
] as const;

function LiveConsole() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(
      () => setActive((value) => (value + 1) % consoleContexts.length),
      4800,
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
          <span className="size-2 shrink-0 rounded-full bg-[#84CC16]" />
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
                      className="absolute inset-0 rounded-md bg-[#84CC16]/15"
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
              <div className="shrink-0">
                <p className="tech-label text-[#A1A1AA]">Context</p>
                <p className="mt-1 whitespace-nowrap font-display text-lg font-semibold tracking-display leading-monument text-[#FAFAFA] sm:text-xl">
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
                    <p className="tech-label text-[#84CC16]">{row.tag}</p>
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
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_72%_28%,rgba(132,204,22,0.14),transparent_65%)]" />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 pb-14 pt-10 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="min-w-0 lg:col-span-6">
          <BlurIn>
            <div className="mb-5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
              <span className="tech-label text-[#84CC16]">
                VILAR AI // BUILDING OPERATIONS OS
              </span>
            </div>
          </BlurIn>

          <BlurIn delay={0.06}>
            <h1
              id="home-hero-h"
              className="text-balance max-w-full font-display text-[2rem] font-semibold leading-[0.98] tracking-[-0.04em] text-[#FAFAFA] sm:text-4xl md:text-5xl lg:text-[3.25rem]"
            >
              Building Operations{"\u00a0"}OS
              <br />
              <span className="text-[#71717A]">for Canadian multifamily.</span>
            </h1>
          </BlurIn>

          <BlurIn delay={0.12}>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#A1A1AA] sm:mt-5 sm:text-base md:text-lg">
              One system for the whole building — work orders, turnovers,
              Ontario compliance, vendor gates, OpenLobby access and a
              resident app — shared by Head Office, building managers and
              residents.
            </p>
          </BlurIn>

          <BlurIn delay={0.18}>
            <div className="mt-6 flex w-full min-w-0 flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
              <Button
                nativeButton={false}
                render={<Link href="/demo" />}
                size="lg"
                className="w-full sm:w-auto"
              >
                Explore Interactive Demo
              </Button>
              <Button
                size="lg"
                variant="outline-dark"
                className="w-full sm:w-auto"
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
                ["WORKSPACES", "3 roles", "Head Office · Manager · Resident"],
                ["SOVEREIGNTY", "Canada", "ca-central-1 · PIPEDA & AODA"],
              ].map(([term, value, sub]) => (
                <div key={term} className="min-w-0">
                  <dt className="tech-label text-[#A1A1AA]">{term}</dt>
                  <dd className="mt-1 font-mono text-xs tabular-nums text-[#FAFAFA] sm:text-sm">
                    {value}
                  </dd>
                  <dd className="mt-0.5 hidden font-mono text-[10px] text-[#A1A1AA] sm:block">{sub}</dd>
                </div>
              ))}
            </dl>
          </BlurIn>
        </div>

        <motion.div
          className="min-w-0 lg:col-span-6"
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
    body: "Unit 604 moves from Notice Given to Ready for Move-In on a live board. Room photos are AI-graded; failed checks open work orders before a clipboard ever hits the desk.",
    tags: ["Make-Ready", "AI Vision", "Checklist"],
    panelTitle: "Turnover · Unit 604",
    visual: "turnover",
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
    panelTitle: "Compliance · Tower A",
    visual: "vendor",
    panel: [
      ["Extinguisher cert", "Due 14d"],
      ["Vendor COI", "Blocked"],
      ["Master F6", "Logged"],
    ],
  },
  {
    id: "finance",
    title: "Head Office controls, CapEx, and cost per unit",
    body: "Building budgets, authority-based approvals, and invoice-to-Work-Order matching give Head Office true cost per unit — while asset lifecycle feeds CapEx forecasts before surprises hit.",
    tags: ["Budgets", "WO match", "CapEx"],
    panelTitle: "Head Office · Portfolio",
    visual: null,
    panel: [
      ["Budget · Tower B", "82% used"],
      ["Invoice ↔ WO", "Matched"],
      ["CapEx window", "Q3 HVAC"],
    ],
  },
  {
    id: "resident",
    title: "Moves, amenities, and House Rules Concierge",
    body: "Elevator bookings with deposits, guest suites with integrated payment, and Lya, Vilar’s AI assistant, answering from that building’s House Rules — not a generic script.",
    tags: ["Moves", "Amenities", "Rules AI"],
    panelTitle: "Ask Lya · House Rules",
    visual: "concierge",
    panel: [
      ["Elevator · Sat", "Deposit held"],
      ["Guest suite", "Paid"],
      ["Rules Q&A", "Instant"],
    ],
  },
  {
    id: "briefing",
    title: "A shift briefing before the first coffee",
    body: "Ask Lya reads the building’s live data and lists what matters first — open emergencies, vendor arrivals and COI status, 24-hour notices, turnovers and Fire Code items due.",
    tags: ["Ask Lya", "Shift briefing", "Outlook drafts"],
    panelTitle: "Shift briefing · 7:00 AM",
    visual: "briefing",
    panel: [
      ["Unit 604 · kitchen leak", "Priority"],
      ["Forest City Mechanical", "ETA 10:30"],
      ["Fire Code checks", "8 due"],
    ],
  },
] as const;

const storyVisuals = {
  turnover: TurnoverChecklist,
  vendor: VendorGate,
  concierge: ConciergeChat,
  briefing: ShiftBriefing,
} as const;

type StoryStep = (typeof storySteps)[number];

function StoryPanelBody({ step }: { step: StoryStep }) {
  const Visual = step.visual ? storyVisuals[step.visual] : null;
  return (
    <>
      <p className="font-display text-xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-2xl">
        {step.panelTitle}
      </p>
      {Visual ? (
        <div className="mt-5 md:mt-6 lg:min-h-[18rem]">
          <Visual />
        </div>
      ) : (
        <ul className="mt-5 space-y-2 md:mt-6 lg:min-h-[18rem]">
          {step.panel.map(([label, status], index) => (
            <motion.li
              key={label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE, delay: 0.06 + index * 0.07 }}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-obsidian/70 px-3.5 py-3"
            >
              <span className="min-w-0 truncate text-sm text-[#FAFAFA]">{label}</span>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#84CC16]">
                {status}
              </span>
            </motion.li>
          ))}
        </ul>
      )}
      <p className="tech-label mt-5 text-[#A1A1AA] md:mt-6">Manager OS · live building</p>
    </>
  );
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return isDesktop;
}

function ScrollStory() {
  const [active, setActive] = useState(0);
  const isDesktop = useIsDesktop();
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
        <div className="mb-12 max-w-2xl md:mb-14">
          <p className="tech-label text-[#84CC16]">A day on Vilar</p>
          <h2 className="mt-4 text-balance font-display text-3xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-5xl">
            One shift in a low-, mid- or high-rise building.
          </h2>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-[#A1A1AA]">
            Five moments from a building manager’s day — and what Vilar does
            before anyone picks up a clipboard.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* lg:pb-56 keeps the sticky panel pinned while the last moment is read */}
          <div className="min-w-0 space-y-16 lg:col-span-5 lg:space-y-28 lg:pt-6 lg:pb-56">
            {storySteps.map((item, index) => {
              const dimmed = isDesktop && index !== active;
              return (
                <motion.div
                  key={item.id}
                  id={`scroll-${item.id}`}
                  data-index={index}
                  ref={(node: HTMLDivElement | null) => {
                    refs.current[index] = node;
                  }}
                  animate={{ opacity: dimmed ? 0.4 : 1, scale: dimmed ? 0.995 : 1 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <p className="tech-label text-[#84CC16]">
                    0{index + 1} / 0{total}
                  </p>
                  <h3 className="mt-3 text-balance font-display text-2xl font-semibold tracking-display leading-monument text-[#FAFAFA]">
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
                  {/* phones and tablets: each moment carries its own panel */}
                  <div className="panel-graphite mt-6 overflow-hidden rounded-2xl p-5 md:p-6 lg:hidden">
                    <StoryPanelBody step={item} />
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="hidden min-w-0 lg:col-span-7 lg:block">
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
                        className="flex h-6 w-6 items-center"
                        onClick={() =>
                          document
                            .getElementById(`scroll-${item.id}`)
                            ?.scrollIntoView({ behavior: "smooth", block: "center" })
                        }
                      >
                        <span className="block h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
                          <motion.span
                            className="block h-full rounded-full bg-[#84CC16]"
                            animate={{ width: index <= active ? "100%" : "0%" }}
                            transition={{ duration: 0.4, ease: EASE }}
                          />
                        </span>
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
                    <StoryPanelBody step={step} />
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
/* 3 · Workspaces                                                             */
/* ────────────────────────────────────────────────────────────────────────── */

const workspaces = [
  {
    role: "Head Office",
    title: "The whole portfolio on one screen",
    items: [
      "Occupancy, compliance score and open emergencies per building",
      "CapEx approvals, finance and the monthly Executive Digest",
      "Vendor Gate and property-by-property comparison",
    ],
    href: "/platform#head-office",
  },
  {
    role: "Manager OS",
    title: "Everything a building team opens in a day",
    items: [
      "Work orders, turnovers, preventive maintenance",
      "Compliance checks, entry notices, vendors and keys",
      "Amenities, moves, parking, lockers and supply stock",
    ],
    href: "/platform",
  },
  {
    role: "Resident App",
    title: "What residents actually need from the building",
    items: [
      "Maintenance requests in their own language",
      "OpenLobby PINs, guest passes and parcel alerts",
      "Amenity bookings, parking and building notices",
    ],
    href: "/residents",
  },
] as const;

function Workspaces() {
  return (
    <section id="workspaces" className="border-t border-white/[0.08] bg-obsidian py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <SectionIntro
          eyebrow="Three workspaces"
          title="One system. Three ways in."
          body="Head Office, building managers and residents each get their own view of the same building data — nobody re-types what someone else already entered."
        />

        <RiseIn className="mt-12">
          <RecordDiagram />
        </RiseIn>

        <div className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
          {workspaces.map((space, index) => (
            <motion.div
              key={space.role}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASE, delay: index * 0.08 }}
            >
              <div className="flex h-full flex-col bg-[#111114] p-5 transition-colors duration-200 hover:bg-[#151518] md:p-6">
                <p className="tech-label text-[#84CC16]">{space.role}</p>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#FAFAFA]">
                  {space.title}
                </h3>
                <ul className="mt-4 flex-1 space-y-2.5">
                  {space.items.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                      <span className="mt-2 size-1 shrink-0 rounded-full bg-[#84CC16]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={space.href}
                  className="m-link tech-label mt-4 self-start py-2 text-[#FAFAFA]"
                >
                  See {space.role} →
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 3b · Finance modes                                                         */
/* ────────────────────────────────────────────────────────────────────────── */

const financeModes = [
  {
    label: "With your ERP",
    title: "Keep the books where they are.",
    body: "Vilar runs operations, AI and compliance on top of your ERP and stays read-only on rent and accounting.",
    href: "/platform",
    cta: "See the platform",
  },
  {
    label: "Native · New",
    title: "No ERP? Vilar runs the rent roll.",
    body: "Rent posting, payments, arrears and a QuickBooks export — in the same OS as maintenance and leasing.",
    href: "/finance",
    cta: "See Rent & Ledger",
  },
] as const;

function FinanceModes() {
  return (
    <section id="finance" className="border-t border-white/[0.08] bg-obsidian py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <SectionIntro
          eyebrow="Two ways to run Vilar"
          title="With your ERP, or without one."
          body="Large portfolios keep their ERP for the books. Smaller operators can run rent and payments natively — same buildings, same workspace."
        />
        <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-2">
          {financeModes.map((mode, index) => (
            <motion.div
              key={mode.label}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASE, delay: index * 0.08 }}
            >
              <div className="flex h-full flex-col bg-[#111114] p-5 transition-colors duration-200 hover:bg-[#151518] md:p-8">
                <p className="tech-label text-[#84CC16]">{mode.label}</p>
                <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-[#FAFAFA]">
                  {mode.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#A1A1AA]">{mode.body}</p>
                <Link
                  href={mode.href}
                  className="m-link tech-label mt-6 self-start py-2 text-[#FAFAFA]"
                >
                  {mode.cta} →
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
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
            offline ? "bg-[#84CC16]" : "bg-obsidian",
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
        Simulate a Wi-Fi / LTE drop in the mechanical room. Work orders land in an
        encrypted local queue, then sync when the deck reconnects.
      </p>
      <div
        className={cn(
          "mt-4 rounded-xl border px-4 py-3 font-mono text-xs tabular-nums transition-colors duration-[180ms]",
          offline
            ? "border-[#84CC16]/40 bg-[#84CC16]/10 text-[#84CC16]"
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

function AiSwitchCell() {
  const [aiOn, setAiOn] = useState(true);
  const killed = !aiOn;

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
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="tech-label text-[#A1A1AA]">Operator control</p>
          <h3 className="mt-2 font-display text-xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-2xl">
            AI Switch
          </h3>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={aiOn}
          aria-label="AI Switch"
          onClick={() => setAiOn((value) => !value)}
          className={cn(
            "relative h-8 w-14 shrink-0 rounded-full border border-white/[0.08] transition-colors duration-[180ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]",
            aiOn ? "bg-[#84CC16]" : "bg-obsidian",
          )}
        >
          <motion.span
            className="absolute left-1 top-1 size-5 rounded-full bg-[#FAFAFA] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35)]"
            animate={{ x: aiOn ? 24 : 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 32 }}
          />
        </button>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
        One switch pauses AI triage and voice routing across the whole
        portfolio. Turn it back on when you are ready — nothing is lost.
      </p>
      <div className="mt-auto grid grid-cols-1 gap-2 pt-5 sm:grid-cols-3">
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
          title="Built for the basement, not the boardroom."
          body="Work keeps going when the signal drops, a person can turn the AI off with one switch, and the data never leaves Canada."
        />

        <RiseIn className="mt-12">
          <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-12 md:gap-4">
            <OfflineCell />
            <AiSwitchCell />

            <BentoCell className="p-5 md:col-span-12 md:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="tech-label text-[#A1A1AA]">Canadian Sovereignty</p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-2xl">
                    Hosted in Montréal. Isolated per building.
                  </h3>
                </div>
                <Link className="m-link tech-label py-2 text-[#FAFAFA]" href="/security">
                  Security &amp; trust →
                </Link>
              </div>
              <dl className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Region", "ca-central-1 · Montréal"],
                  ["Isolation", "PostgreSQL RLS · org · building · unit"],
                  ["Privacy", "PIPEDA · AODA ready"],
                  ["Encryption", "TLS 1.3 · AES-256"],
                ].map(([term, value]) => (
                  <div
                    key={term}
                    className="flex flex-col justify-center rounded-xl border border-white/[0.08] bg-obsidian px-3.5 py-3"
                  >
                    <dt className="tech-label text-[#84CC16]">{term}</dt>
                    <dd className="mt-1 text-sm text-[#FAFAFA]">{value}</dd>
                  </div>
                ))}
              </dl>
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
            <p className="tech-label text-[#84CC16]">Commercial · CAD before tax</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-4xl">
              Transparent list pricing.
            </h2>
          </div>
          <Link className="m-link tech-label py-2 text-[#FAFAFA]" href="/pricing">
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
              <div className="grid grid-cols-1 items-baseline gap-3 py-6 md:grid-cols-[1.2fr_1fr_1fr]">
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
          Enterprise + Voice CAD $6.95/unit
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
          <p className="tech-label mb-3 text-[#84CC16]">[ Vilar AI // Building OS ]</p>
          <h2 className="font-display text-3xl font-semibold tracking-display leading-monument md:text-4xl">
            Walk through Vilar AI on a live building.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#A1A1AA]">
            Start a 30-day pilot on one building — or book a walkthrough
            first and see it with your own units on screen.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button size="lg" onClick={openBooking}>
            Book a Live Walkthrough
          </Button>
          <Button
            nativeButton={false}
            render={<a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />}
            size="lg"
            variant="outline-dark"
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
      <Workspaces />
      <FinanceModes />
      <OperatorSurface />
      <PricingStrip />
      <ClosingCta />
    </>
  );
}
