"use client";

/*
 * Home — Awwwards redesign.
 *
 * Direction: the building read like a control room at night. One oversized
 * statement, the real Manager OS window lit from behind by Lya, then a
 * story told as a single shift (07:00 → 17:30).
 *
 * Motion: section headings, statements, blocks and hairlines are choreographed
 * site-wide by PageChoreography through data-* hooks. This file only adds what
 * is specific to the home: the pointer tilt and scroll drift of the product
 * window, and the shift timeline. Everything renders complete without JS and
 * under prefers-reduced-motion.
 */

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LyaOrb } from "@/components/brand/lya-orb";
import { useBooking } from "@/components/booking/booking-context";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { gsap, MOTION_QUERIES, ScrollTrigger, useGSAP } from "@/components/motion/gsap";
import { SplitWords } from "@/components/motion/split-words";
import {
  ConciergeChat,
  RecordDiagram,
  ShiftBriefing,
  TurnoverChecklist,
  VendorGate,
} from "@/components/home/home-animations";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import type { SolarIconName } from "@/lib/solar-icons";
import { cn } from "@/lib/utils";

/* ────────────────────────────────────────────────────────────────────────── */
/* Shared pieces                                                              */
/* ────────────────────────────────────────────────────────────────────────── */

function Chapter({ index, label }: { index: string; label: string }) {
  return (
    <p data-rise className="tech-label flex items-center gap-4 text-(--fg-3)">
      <span className="text-(--accent-text)">{index}</span>
      <span className="h-px w-10 bg-(--line-strong)" aria-hidden="true" />
      {label}
    </p>
  );
}

function Rule() {
  return <span className="rule" data-rule aria-hidden="true" />;
}

function ArrowLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="arrow-link tech-label py-2">
      <span className="m-link">{children}</span>
      <Icon name="arrow-right-up-linear" className="arrow-link-icon size-3.5 text-(--accent-text)" />
    </Link>
  );
}

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "relative h-10 w-[4.5rem] shrink-0 rounded-full border transition-colors duration-150",
        checked ? "border-[#84CC16] bg-[#84CC16]" : "border-(--line-strong) bg-(--switch-off)",
      )}
    >
      <span
        className={cn(
          "absolute start-1 top-1 size-8 rounded-full bg-[#FAFAFA] shadow-[0_2px_8px_rgba(0,0,0,0.35)] transition-transform duration-250 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
          checked && "translate-x-8 rtl:-translate-x-8",
        )}
      />
    </button>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 1 · Hero                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */

const consoleContexts = [
  {
    id: "manager",
    label: "Manager OS",
    icon: "buildings-2-linear",
    site: "Tower A · 220 units",
    sub: "Operations console",
    rows: [
      { tag: "AI Triage", title: "Unit 1408 · HVAC leak", meta: "Translated from Mandarin · Notice drafted" },
      { tag: "Vendor Check-In", title: "Apex Mechanical · Key #M-04", meta: "Signed out 09:15 AM" },
      { tag: "Offline Sync", title: "Mechanical Room Mode", meta: "Encrypted queue ready" },
    ],
  },
  {
    id: "headoffice",
    label: "Head Office",
    icon: "database-linear",
    site: "Your portfolio",
    sub: "12 buildings · 2,840 units",
    rows: [
      { tag: "Portfolio SLA", title: "98.4% within 24h", meta: "Live" },
      { tag: "Active Turnovers", title: "19 units in make-ready", meta: "0 overdue keys" },
      { tag: "Executive Digest", title: "Cheques & debit slips reconciled", meta: "Ready" },
    ],
  },
  {
    id: "openlobby",
    label: "OpenLobby",
    icon: "lock-keyhole-minimalistic-linear",
    site: "Main Entrance · Lobby",
    sub: "Access control",
    rows: [
      { tag: "Courier Pass", title: "PIN #4829 · Expedibox", meta: "Single-use · Expires in 12m" },
      { tag: "Self-Guided Tour", title: "Unit 604 · 2:00 PM", meta: "ID verified · Fob active" },
      { tag: "Move-In Elevator", title: "Service Cab B · Booked", meta: "$250 deposit logged" },
    ],
  },
] as const satisfies readonly {
  id: string;
  label: string;
  icon: SolarIconName;
  site: string;
  sub: string;
  rows: readonly { tag: string; title: string; meta: string }[];
}[];

function OsWindow() {
  const [active, setActive] = useState(0);
  // `hovering` pauses while a pointer or focus is inside; `stopped` is the visible pause control (WCAG 2.2.2).
  const [hovering, setHovering] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [visible, setVisible] = useState(true);
  const [canAnimate, setCanAnimate] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Rotate contexts only while on screen, the tab is visible and motion is allowed.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(node);
    const query = window.matchMedia(MOTION_QUERIES.reduce);
    const sync = () => setCanAnimate(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      query.removeEventListener("change", sync);
    };
  }, []);

  const rotating = canAnimate && !stopped;

  useEffect(() => {
    if (!rotating || hovering || !visible) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setActive((value) => (value + 1) % consoleContexts.length);
      }
    }, 5200);
    return () => window.clearInterval(timer);
  }, [rotating, hovering, visible]);

  // APG tabs: arrow keys move between tabs, Home/End jump to the ends.
  const onTabKey = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = consoleContexts.length - 1;
    const next =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? index === last ? 0 : index + 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? index === 0 ? last : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    setStopped(true);
    setActive(next);
    tabs.current[next]?.focus();
  };

  const ctx = consoleContexts[active];

  return (
    <div
      ref={ref}
      className="os-window overflow-hidden rounded-[1.25rem]"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
    >
      {/* window bar */}
      <div className="flex items-center justify-between gap-3 border-b border-(--line) px-4 py-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2.5 shrink-0 rounded-full bg-white/10" />
          <span className="size-2.5 shrink-0 rounded-full bg-white/10" />
          <span className="size-2.5 shrink-0 rounded-full bg-white/10" />
        </div>
        <p className="tech-label truncate text-(--fg-3)">app.vilar.ca</p>
        {canAnimate ? (
          <button
            type="button"
            onClick={() => setStopped((value) => !value)}
            className="flex min-h-8 items-center gap-2 rounded-md px-2 font-mono text-[10px] text-(--accent-text) transition-colors duration-150 hover:bg-white/[0.06]"
          >
            <span className="signal-dot" aria-hidden="true" />
            {stopped ? "Play tour" : "Pause tour"}
          </button>
        ) : (
          <span className="flex items-center gap-2 font-mono text-[10px] text-(--accent-text)">
            <span className="signal-dot" aria-hidden="true" /> LIVE
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[11rem_minmax(0,1fr)]">
        {/* context rail */}
        <div
          role="tablist"
          aria-label="Workspace"
          aria-orientation="vertical"
          className="flex gap-1 overflow-x-auto border-b border-(--line) p-2 [scrollbar-width:none] sm:flex-col sm:border-b-0 sm:border-e sm:p-3"
        >
          {consoleContexts.map((item, index) => {
            const isActive = index === active;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabs.current[index] = node;
                }}
                id={`os-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="os-window-panel"
                tabIndex={isActive ? 0 : -1}
                onKeyDown={(event) => onTabKey(event, index)}
                onClick={() => {
                  setStopped(true);
                  setActive(index);
                }}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-start text-[13px] transition-colors duration-150",
                  isActive
                    ? "bg-[#84CC16]/12 text-(--fg)"
                    : "text-(--fg-3) hover:bg-white/[0.04] hover:text-(--fg)",
                )}
              >
                <Icon
                  name={item.icon}
                  className={cn("size-4", isActive ? "text-(--accent-text)" : "text-current")}
                />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* panel */}
        <div
          id="os-window-panel"
          role="tabpanel"
          aria-labelledby={`os-tab-${ctx.id}`}
          className="min-w-0 p-4 sm:p-6"
        >
          <div key={ctx.id} className="row-in">
            <p className="tech-label text-(--fg-3)">{ctx.sub}</p>
            <p className="mt-2 mb-6 text-balance font-display text-2xl font-semibold leading-[1.1] tracking-[-0.04em] text-(--fg) sm:text-3xl">
              {ctx.site}
            </p>
            <ul className="divide-y divide-(--line) border-y border-(--line)">
              {ctx.rows.map((row, index) => (
                <li
                  key={row.title}
                  className="row-in grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[8.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4"
                  style={{ "--d": index + 1 } as React.CSSProperties}
                >
                  <span className="tech-label text-(--accent-text)">{row.tag}</span>
                  <span className="min-w-0 text-sm text-(--fg)">{row.title}</span>
                  <span className="font-mono text-[10px] text-(--fg-3) sm:text-end">{row.meta}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* status bar */}
      <div className="flex items-center justify-between gap-3 border-t border-(--line) px-4 py-2.5 font-mono text-[10px] text-(--fg-3)">
        <span>ca-central-1 · Montréal</span>
        <span className="hidden sm:inline">TLS 1.3 · AES-256</span>
      </div>
    </div>
  );
}

function Hero() {
  const { openBooking } = useBooking();
  const scope = useRef<HTMLElement>(null);
  const tilt = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Pointer tilt: additive, fine pointers only, always returns to rest.
      mm.add(`${MOTION_QUERIES.motion} and ${MOTION_QUERIES.finePointer} and ${MOTION_QUERIES.desktop}`, () => {
        const node = tilt.current;
        const area = scope.current;
        if (!node || !area) return;
        gsap.set(node, { transformPerspective: 1400, transformOrigin: "50% 60%" });
        const rx = gsap.quickTo(node, "rotationX", { duration: 0.9, ease: "power3.out" });
        const ry = gsap.quickTo(node, "rotationY", { duration: 0.9, ease: "power3.out" });
        let frame = 0;
        const onMove = (event: PointerEvent) => {
          if (frame) return;
          frame = requestAnimationFrame(() => {
            frame = 0;
            const x = event.clientX / window.innerWidth - 0.5;
            const y = event.clientY / window.innerHeight - 0.5;
            ry(x * 7);
            rx(-y * 5);
          });
        };
        const reset = () => {
          rx(0);
          ry(0);
        };
        const onVisibility = () => document.visibilityState !== "visible" && reset();
        area.addEventListener("pointermove", onMove);
        area.addEventListener("pointerleave", reset);
        window.addEventListener("blur", reset);
        document.addEventListener("visibilitychange", onVisibility);
        return () => {
          cancelAnimationFrame(frame);
          area.removeEventListener("pointermove", onMove);
          area.removeEventListener("pointerleave", reset);
          window.removeEventListener("blur", reset);
          document.removeEventListener("visibilitychange", onVisibility);
        };
      });

      // Scroll drift: the headline lifts away as the window rises over it.
      mm.add(MOTION_QUERIES.motion, () => {
        gsap.to("[data-hero-drift='slow']", {
          yPercent: -18,
          ease: "none",
          scrollTrigger: { trigger: scope.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-drift='fast']", {
          y: -90,
          ease: "none",
          scrollTrigger: { trigger: scope.current, start: "top top", end: "bottom top", scrub: true },
        });
      });

      return () => mm.revert();
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      className="tone-dark relative overflow-x-clip"
      aria-labelledby="home-hero-h"
    >
      <div className="shell relative pb-20 pt-10 md:pb-28 md:pt-14">
        <div
          data-hero-item
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2"
        >
          <p className="tech-label flex items-center gap-3 text-(--fg-2)">
            <span className="signal-dot" aria-hidden="true" />
            Building Operations OS · Built in Canada
          </p>
          <p className="tech-label hidden text-(--fg-3) md:block">
            Head Office · Manager OS · Resident App
          </p>
        </div>

        <div data-hero-drift="slow">
          <SplitWords
            as="h1"
            id="home-hero-h"
            hero
            lines={[
              "One operating system",
              { text: "for the whole building.", className: "text-(--fg-4)" },
            ]}
            className="display-xl mt-10 md:mt-14"
          />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 md:mt-20 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col gap-8 lg:col-span-4 lg:pt-6">
            <p data-hero-item className="max-w-md text-base leading-relaxed text-(--fg-2) md:text-lg">
              Work orders, turnovers, Ontario compliance, vendor gates,
              OpenLobby access and a resident app — shared by Head Office,
              building managers and residents of Canadian multifamily buildings.
            </p>
            <div data-hero-item className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-start">
              <Button
                nativeButton={false}
                render={<Link href="/demo" />}
                size="lg"
                className="h-14 w-full justify-between gap-6 px-6 text-base sm:w-auto"
              >
                Explore Interactive Demo
                <Icon name="arrow-right-linear" className="size-5" />
              </Button>
              <Button
                size="lg"
                variant="outline-dark"
                className="h-14 w-full justify-between gap-6 px-6 text-base sm:w-auto"
                onClick={openBooking}
              >
                Start 30-Day Pilot
                <Icon name="arrow-right-up-linear" className="size-5" />
              </Button>
            </div>
          </div>

          <div className="relative min-w-0 lg:col-span-8" data-hero-drift="fast">
            <div
              className="lya-halo -right-24 -top-28 size-[30rem] md:-right-10 md:size-[40rem]"
              aria-hidden="true"
            />
            <div data-hero-visual className="relative">
              <div ref={tilt} className="will-change-transform">
                <OsWindow />
              </div>
              <div className="absolute -bottom-7 start-4 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-full border border-(--line-strong) bg-[#0d0d10]/90 py-2 ps-2 pe-5 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur-md md:start-[-2rem]">
                <LyaOrb size={36} state="speaking" />
                <p className="min-w-0 text-[13px] leading-snug text-[#D4D4D8]">
                  <span className="text-(--fg)">Lya</span> drafted the 24-hour entry
                  notice for Unit 1408.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 2 · Manifesto                                                              */
/* ────────────────────────────────────────────────────────────────────────── */

const facts = [
  ["Onboarding", "5 min", "From a CSV, or synced with your ERP. No lock-in."],
  ["Workspaces", "3 roles", "Head Office, Manager OS and the Resident App."],
  ["Sovereignty", "Canada", "Hosted in ca-central-1 · PIPEDA & AODA ready."],
] as const;

function Manifesto() {
  return (
    <section className="tone-light py-20 md:py-28">
      <div className="shell">
        <Chapter index="01" label="The idea" />
        <SplitWords
          as="p"
          scrub
          lines={[
            "Every request, unit, vendor and notice lives on one record of the building. Nobody re-types what someone else already entered.",
          ]}
          className="statement mt-10 max-w-[22ch] md:mt-14 lg:max-w-[24ch]"
        />

        <dl className="mt-20 grid grid-cols-1 gap-10 md:mt-28 md:grid-cols-3 md:gap-12">
          {facts.map(([term, value, note]) => (
            <div
              key={term}
              data-rise
              className="min-w-0"
            >
              <dt className="tech-label text-(--fg-3)">{term}</dt>
              <dd className="display-md mt-5 text-(--fg)">{value}</dd>
              <dd className="mt-3 max-w-sm text-sm leading-relaxed text-(--fg-2)">{note}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 3 · One shift                                                              */
/* ────────────────────────────────────────────────────────────────────────── */

const shift = [
  {
    id: "briefing",
    time: "07:00",
    title: "A shift briefing before the first coffee",
    body: "Ask Lya reads the building’s live data and lists what matters first — open emergencies, vendor arrivals and COI status, 24-hour notices, turnovers and Fire Code items due.",
    tags: ["Ask Lya", "Shift briefing", "Outlook drafts"],
    panelTitle: "Shift briefing · 7:00 AM",
    visual: "briefing",
    panel: [],
  },
  {
    id: "turnover",
    time: "09:15",
    title: "Make-ready turnovers with AI visual inspection",
    body: "Unit 604 moves from Notice Given to Ready for Move-In on a live board. Room photos are AI-graded; failed checks open work orders before a clipboard ever hits the desk.",
    tags: ["Make-Ready", "AI Vision", "Checklist"],
    panelTitle: "Turnover · Unit 604",
    visual: "turnover",
    panel: [],
  },
  {
    id: "compliance",
    time: "11:30",
    title: "Ontario compliance and the vendor gate",
    body: "Fire Code, TSSA, backflow, extinguishers and RTA/LTB notices chase certificates automatically. An expired COI or WSIB blocks vendor dispatch — master key checkouts stay auditable.",
    tags: ["Fire Code", "TSSA", "COI · WSIB"],
    panelTitle: "Compliance · Tower A",
    visual: "vendor",
    panel: [],
  },
  {
    id: "resident",
    time: "14:00",
    title: "Moves, amenities and the House Rules concierge",
    body: "Elevator bookings with deposits, guest suites with integrated payment, and Lya answering from that building’s House Rules — not a generic script.",
    tags: ["Moves", "Amenities", "Rules AI"],
    panelTitle: "Ask Lya · House Rules",
    visual: "concierge",
    panel: [],
  },
  {
    id: "finance",
    time: "17:30",
    title: "Head Office closes the day on cost per unit",
    body: "Building budgets, authority-based approvals and invoice-to-work-order matching give Head Office true cost per unit — while asset lifecycle feeds CapEx forecasts before surprises hit.",
    tags: ["Budgets", "WO match", "CapEx"],
    panelTitle: "Head Office · Portfolio",
    visual: null,
    panel: [
      ["Budget · Tower B", "82% used"],
      ["Invoice ↔ WO", "Matched"],
      ["CapEx window", "Q3 HVAC"],
    ],
  },
] as const;

const shiftVisuals = {
  turnover: TurnoverChecklist,
  vendor: VendorGate,
  concierge: ConciergeChat,
  briefing: ShiftBriefing,
} as const;

type ShiftStep = (typeof shift)[number];

function ShiftPanel({ step }: { step: ShiftStep }) {
  const Visual = step.visual ? shiftVisuals[step.visual] : null;
  return (
    <>
      <p className="font-display text-xl font-semibold tracking-[-0.03em] text-(--fg) md:text-2xl">
        {step.panelTitle}
      </p>
      <div className="mt-6 lg:min-h-[19rem]">
        {Visual ? (
          <Visual />
        ) : (
          <ul className="divide-y divide-(--line) border-y border-(--line)">
            {step.panel.map(([label, status], index) => (
              <li
                key={label}
                className="row-in flex items-center justify-between gap-3 py-3.5"
                style={{ "--d": index + 1 } as React.CSSProperties}
              >
                <span className="min-w-0 text-sm text-(--fg)">{label}</span>
                <span className="shrink-0 font-mono text-[11px] text-(--accent-text)">{status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function OneShift() {
  const [active, setActive] = useState(0);
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Which moment is being read: plain state, so it also runs under reduced motion.
      const steps = gsap.utils.toArray<HTMLElement>("[data-shift-step]");
      steps.forEach((node, index) => {
        ScrollTrigger.create({
          trigger: node,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(index),
        });
      });

      const mm = gsap.matchMedia();
      mm.add(`${MOTION_QUERIES.motion} and ${MOTION_QUERIES.desktop}`, () => {
        gsap.fromTo(
          "[data-shift-progress]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: "top center",
            scrollTrigger: {
              trigger: "[data-shift-list]",
              start: "top 55%",
              end: "bottom 55%",
              scrub: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope },
  );

  const goTo = useCallback((id: string) => {
    document.getElementById(`shift-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const step = shift[active];

  return (
    <section ref={scope} className="tone-gray py-20 md:py-28">
      <div className="shell">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Chapter index="02" label="A day on Vilar" />
            <SplitWords lines={["One shift,", "start to finish."]} className="display-lg mt-8" />
          </div>
          <p data-rise className="max-w-sm text-base leading-relaxed text-(--fg-2) lg:col-span-4">
            Five moments from a building manager’s day in a low-, mid- or
            high-rise — and what Vilar does before anyone picks up a clipboard.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-12 md:mt-24 lg:grid-cols-12 lg:gap-16">
          <div data-shift-list className="relative min-w-0 lg:col-span-5 lg:pb-[30vh]">
            {/* progress rail */}
            <span
              aria-hidden="true"
              className="absolute bottom-[30vh] start-0 top-0 hidden w-px bg-(--line) lg:block"
            >
              <span data-shift-progress className="block h-full w-full origin-top bg-[#84CC16]" />
            </span>

            <ol className="space-y-20 lg:space-y-[28vh] lg:ps-10">
              {shift.map((item, index) => (
                <li
                  key={item.id}
                  id={`shift-${item.id}`}
                  data-shift-step
                  data-active={index === active ? "" : undefined}
                  className="group"
                >
                  <p className="font-mono text-sm tabular-nums text-(--accent-text) lg:text-(--fg-3) lg:group-data-[active]:text-(--accent-text)">
                    <time>{item.time}</time>
                  </p>
                  <h3 className="mt-4 text-balance font-display text-2xl font-semibold leading-[1.1] tracking-[-0.035em] text-(--fg) transition-colors duration-150 lg:text-(--fg-3) lg:group-data-[active]:text-(--fg) md:text-[2rem]">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-(--fg-2) md:text-base">{item.body}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-(--line-strong) px-3 py-1 font-mono text-[10px] text-(--fg-2)"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                  {/* phones and tablets: each moment carries its own panel */}
                  <div className="os-window mt-8 rounded-2xl p-5 md:p-6 lg:hidden">
                    <ShiftPanel step={item} />
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="hidden min-w-0 lg:col-span-7 lg:block">
            <div className="sticky top-28">
              <div className="os-window rounded-[1.25rem] p-8">
                <div className="mb-8 flex items-center justify-between gap-4">
                  <p className="display-md tabular-nums text-(--fg)">
                    {step.time}
                  </p>
                  <div className="flex gap-1.5">
                    {shift.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={`${item.time} · ${item.title}`}
                        aria-current={index === active ? "step" : undefined}
                        className="flex h-8 w-8 items-center"
                        onClick={() => goTo(item.id)}
                      >
                        <span
                          className={cn(
                            "block h-1 w-full rounded-full transition-colors duration-300",
                            index <= active ? "bg-[#84CC16]" : "bg-(--line-strong)",
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div key={step.id} className="row-in">
                  <ShiftPanel step={step} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 4 · Workspaces                                                             */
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
    <section id="workspaces" className="tone-light py-20 md:py-28">
      <div className="shell">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Chapter index="03" label="Three workspaces" />
            <SplitWords lines={["One system.", "Three ways in."]} className="display-lg mt-8" />
            <p data-rise className="mt-8 max-w-md text-base leading-relaxed text-(--fg-2)">
              Head Office, building managers and residents each get their own
              view of the same building data — nobody re-types what someone
              else already entered.
            </p>
          </div>
          <div data-rise className="lg:col-span-6">
            <RecordDiagram />
          </div>
        </div>

        <div className="mt-20 md:mt-28">
          <Rule />
          {workspaces.map((space, index) => (
            <div key={space.role}>
              <div className="index-row relative grid grid-cols-1 gap-6 py-10 md:grid-cols-[5rem_1.1fr_1fr_auto] md:items-start md:gap-8 md:py-12">
                <span className="font-mono text-sm tabular-nums text-(--fg-3)">0{index + 1}</span>
                <div>
                  <p className="tech-label text-(--accent-text)">{space.role}</p>
                  <h3 className="index-title display-md mt-4 max-w-[16ch] text-(--fg)">
                    <Link href={space.href} className="after:absolute after:inset-0 after:content-['']">
                      {space.title}
                    </Link>
                  </h3>
                </div>
                <ul className="space-y-3 pt-1 md:pt-9">
                  {space.items.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-relaxed text-(--fg-2)">
                      <span className="mt-2 size-1 shrink-0 rounded-full bg-[#84CC16]" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <span className="hidden size-12 place-items-center rounded-full border border-(--line-strong) text-(--fg) md:mt-8 md:grid" aria-hidden="true">
                  <Icon name="arrow-right-up-linear" className="size-5" />
                </span>
              </div>
              <Rule />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 5 · Finance modes                                                          */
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
    <section id="finance" className="tone-gray py-20 md:py-28">
      <div className="shell">
        <Chapter index="04" label="Two ways to run Vilar" />
        <SplitWords lines={["With your ERP,", "or without one."]} className="display-lg mt-8" />

        <div className="mt-16 grid grid-cols-1 gap-14 md:mt-24 md:grid-cols-2 md:gap-16">
          {financeModes.map((mode) => (
            <div
              key={mode.label}
              data-rise
              className="flex min-w-0 flex-col"
            >
              <p className="tech-label text-(--accent-text)">{mode.label}</p>
              <h3 className="display-md mt-6 max-w-[14ch] text-(--fg)">{mode.title}</h3>
              <p className="mt-5 max-w-md flex-1 text-base leading-relaxed text-(--fg-2)">{mode.body}</p>
              <div className="mt-8">
                <ArrowLink href={mode.href}>{mode.cta}</ArrowLink>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 6 · Operator controls                                                      */
/* ────────────────────────────────────────────────────────────────────────── */

function OperatorControls() {
  const [offline, setOffline] = useState(false);
  const [aiOn, setAiOn] = useState(true);

  const aiStatuses = aiOn
    ? [
        ["Triage", "Routing"],
        ["Voice", "Live"],
        ["Audit", "Immutable"],
      ]
    : [
        ["Triage", "Paused"],
        ["Voice", "Human only"],
        ["Audit", "Immutable"],
      ];

  const sovereignty: [SolarIconName, string, string][] = [
    ["map-point-linear", "Region", "ca-central-1 · Montréal"],
    ["buildings-2-linear", "Isolation", "PostgreSQL RLS · org · building · unit"],
    ["shield-check-linear", "Privacy", "PIPEDA · AODA ready"],
    ["lock-keyhole-minimalistic-linear", "Encryption", "TLS 1.3 · AES-256"],
  ];

  return (
    <section id="controls" className="tone-light py-20 md:py-28">
      <div className="shell">
        <Chapter index="05" label="Operator controls" />
        <SplitWords
          lines={["Built for the basement,", { text: "not the boardroom.", className: "text-(--fg-4)" }]}
          className="display-lg mt-8"
        />

        <div className="mt-16 grid grid-cols-1 gap-16 md:mt-24 lg:grid-cols-2">
          {/* Offline mode */}
          <div data-rise className="min-w-0">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="tech-label flex items-center gap-2 text-(--fg-3)">
                  <Icon name="wi-fi-router-minimalistic-linear" /> Mechanical room
                </p>
                <h3 className="display-md mt-5">Offline mode</h3>
              </div>
              <Switch checked={offline} onChange={() => setOffline((v) => !v)} label="Simulate offline mode" />
            </div>
            <p className="mt-6 max-w-md text-base leading-relaxed text-(--fg-2)">
              Simulate a Wi-Fi / LTE drop in the mechanical room. Work orders
              land in an encrypted local queue, then sync when the deck
              reconnects.
            </p>
            <p
              aria-live="polite"
              className={cn(
                "mt-8 border-s-2 py-1 ps-4 font-mono text-xs transition-colors duration-150",
                offline ? "border-[#84CC16] text-(--accent-text)" : "border-(--line-strong) text-(--fg-2)",
              )}
            >
              {offline
                ? "Offline · 3 work orders queued · AES-256 local store"
                : "Online · ca-central-1 · Montréal · TLS 1.3"}
            </p>
          </div>

          {/* AI Switch */}
          <div data-rise className="min-w-0">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="tech-label flex items-center gap-2 text-(--fg-3)">
                  <Icon name="cpu-bolt-linear" /> Operator control
                </p>
                <h3 className="display-md mt-5">AI Switch</h3>
              </div>
              <Switch checked={aiOn} onChange={() => setAiOn((v) => !v)} label="AI Switch" />
            </div>
            <p className="mt-6 max-w-md text-base leading-relaxed text-(--fg-2)">
              One switch pauses AI triage and voice routing across the whole
              portfolio. Turn it back on when you are ready — nothing is lost.
            </p>
            <dl className="mt-8 grid grid-cols-3 gap-4" aria-live="polite">
              {aiStatuses.map(([label, value]) => (
                <div key={label} className="border-s-2 border-(--line-strong) ps-4">
                  <dt className="tech-label text-(--fg-3)">{label}</dt>
                  <dd
                    className={cn(
                      "mt-1.5 font-mono text-xs",
                      value === "Paused" || value === "Human only" ? "text-(--danger)" : "text-(--accent-text)",
                    )}
                  >
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p data-rise className="display-md max-w-[24ch] text-balance">
              Hosted in Montréal. Isolated per building.
            </p>
            <div data-rise>
              <ArrowLink href="/security">Security &amp; trust</ArrowLink>
            </div>
          </div>
          <dl className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl bg-(--line) sm:grid-cols-2 lg:grid-cols-4">
            {sovereignty.map(([icon, term, value]) => (
              <div key={term} data-rise className="bg-(--bg) p-5">
                <dt className="tech-label flex items-center gap-2 text-(--accent-text)">
                  <Icon name={icon} /> {term}
                </dt>
                <dd className="mt-3 text-sm text-(--fg)">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 7 · Pricing                                                                */
/* ────────────────────────────────────────────────────────────────────────── */

const pricingRows = [
  { name: "AI Operations", price: "5.45", prefix: "CAD $", note: "150–300+ unit buildings" },
  { name: "Enterprise + Voice", price: "6.95", prefix: "CAD $", note: "Voice triage + portfolio controls" },
  { name: "Portfolio", price: "3.95", prefix: "From CAD $", note: "1,000+ units · volume commit" },
];

function Pricing() {
  return (
    <section id="pricing-strip" className="tone-gray py-20 md:py-28">
      <div className="shell">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <Chapter index="06" label="Pricing · CAD before tax" />
            <SplitWords lines={["Transparent", "list pricing."]} className="display-lg mt-8" />
          </div>
          <div data-rise>
            <ArrowLink href="/pricing">Full calculator</ArrowLink>
          </div>
        </div>

        <div className="mt-16 md:mt-24">
          <Rule />
          {pricingRows.map((row) => (
            <div key={row.name}>
              <Link
                href="/pricing"
                className="index-row grid grid-cols-1 items-baseline gap-3 py-8 md:grid-cols-[1.2fr_1.3fr_1fr_auto] md:gap-8 md:py-10"
              >
                <span className="index-title font-display text-2xl font-semibold tracking-[-0.03em] md:text-3xl">
                  {row.name}
                </span>
                <span className="flex items-baseline gap-2">
                  <span className="font-mono text-xs text-(--fg-3)">{row.prefix}</span>
                  <span className="display-md tabular-nums text-(--fg)">{row.price}</span>
                  <span className="font-mono text-xs text-(--fg-3)">/ unit / mo</span>
                </span>
                <span className="text-sm text-(--fg-2)">{row.note}</span>
                <Icon name="arrow-right-linear" className="hidden size-5 text-(--fg-3) md:block" />
              </Link>
              <Rule />
            </div>
          ))}
        </div>
        <p className="tech-label mt-6 text-(--fg-3)">
          Per unit per month · CAD before tax · 30-day pilot on one building
        </p>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */

export function HomePage() {
  return (
    <>
      <Hero />
      <Manifesto />
      <OneShift />
      <Workspaces />
      <FinanceModes />
      <OperatorControls />
      <Pricing />
      <ConversionBanner
        title="Walk through Vilar AI on a live building."
        subtitle="Start a 30-day pilot on one building — or book a walkthrough first and see it with your own units on screen."
      />
    </>
  );
}
