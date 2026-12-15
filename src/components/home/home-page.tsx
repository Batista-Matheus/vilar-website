"use client";

import { Scene, Desk } from "@/components/experience";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { ConversionBanner } from "@/components/layout/conversion-banner";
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
      <p className="tech-label text-brand-text">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-semibold tracking-display leading-monument text-obsidian md:text-5xl">
        {title}
      </h2>
      <p className="mt-4 max-w-prose text-base leading-relaxed text-zinc-600">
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
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]",
        className,
      )}
    >
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
const storySteps = [
  {
    id: "turnover",
    title: "Get Unit 604 ready for move-in",
    body: "Follow Unit 604 from notice to move-in. Vilar checks room photos and creates work orders for anything that still needs attention.",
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
    title: "Check credentials before dispatch",
    body: "Track Fire Code, TSSA, backflow and extinguisher records alongside RTA and LTB notices. Vilar flags expired COI or WSIB documents and records master key checkouts.",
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
              transition={{
                duration: 0.3,
                ease: EASE,
                delay: 0.06 + index * 0.07,
              }}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-obsidian/70 px-3.5 py-3"
            >
              <span className="min-w-0 truncate text-sm text-[#FAFAFA]">
                {label}
              </span>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#84CC16]">
                {status}
              </span>
            </motion.li>
          ))}
        </ul>
      )}
      <p className="tech-label mt-5 text-[#A1A1AA] md:mt-6">
        Manager OS · Sample building
      </p>
    </>
  );
}

function WorkflowTour() {
  const [active, select] = useState(0);
  const routes = [
    "/turnovers/",
    "/compliance/",
    "/finance/",
    "/residents/",
    "/ask-lya/",
  ];
  const step = storySteps[active];
  return (
    <section className="lab home-flow" aria-labelledby="flow-title">
      <div className="labgrid">
        <div>
          <span className="eyeline">A day at the building</span>
          <h2 id="flow-title">From the first call to the final walkthrough.</h2>
          <div
            className="chips"
            role="group"
            aria-label="Explore building workflows"
          >
            {[
              "Turnovers",
              "Compliance",
              "Finance",
              "Residents",
              "Shift briefing",
            ].map((title, i) => (
              <button
                key={title}
                aria-pressed={i === active}
                onClick={() => select(i)}
              >
                {title}
              </button>
            ))}
          </div>
          <div className="flow-copy" key={step.id} aria-live="polite">
            <h3>{step.title}</h3>
            <p>{step.body}</p>
            <Link href={routes[active]}>
              Explore{" "}
              {
                [
                  "turnovers",
                  "compliance",
                  "finance",
                  "the resident app",
                  "Lya",
                ][active]
              }{" "}
              →
            </Link>
          </div>
        </div>
        <div className="flow-example" key={step.id}>
          <StoryPanelBody step={step} />
        </div>
      </div>
    </section>
  );
}

const workspaces = [
  {
    role: "Resident App",
    title: "What residents actually need from the building",
    items: [
      "Maintenance requests in their own language",
      "Vilar Access PINs, guest passes and parcel alerts",
      "Amenity bookings, parking and building notices",
    ],
    href: "/residents",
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
    role: "Head Office",
    title: "The whole portfolio on one screen",
    items: [
      "Occupancy, compliance score and open emergencies per building",
      "CapEx approvals, finance and the monthly Executive Digest",
      "Vendor Gate and property-by-property comparison",
    ],
    href: "/platform#head-office",
  },
] as const;

function Workspaces() {
  return (
    <section
      id="workspaces"
      className="border-t border-white/[0.08] bg-obsidian py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <SectionIntro
          eyebrow="Three workspaces"
          title="One system. Three ways in."
          body="Follow a repair from the resident’s phone to the manager’s desk and into the portfolio report."
        />

        <RiseIn className="mt-12">
          <RecordDiagram />
        </RiseIn>

        <div className="workspace-features mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {workspaces.map((space, index) => (
            <motion.div
              key={space.role}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASE, delay: index * 0.08 }}
            >
              <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#111a1e] p-5 transition-colors duration-200 hover:bg-[#162227] md:p-6">
                <p className="tech-label text-[#84CC16]">{space.role}</p>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#FAFAFA]">
                  {space.title}
                </h3>
                <ul className="mt-4 flex-1 space-y-2.5">
                  {space.items.map((item) => (
                    <li
                      key={item}
                      className="flex gap-2.5 text-sm leading-relaxed text-[#A1A1AA]"
                    >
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
    label: "Vilar ledger",
    title: "No ERP? Vilar runs the rent roll.",
    body: "Rent posting, payments, arrears and a QuickBooks export — in the same OS as maintenance and leasing.",
    href: "/finance",
    cta: "See Rent & Ledger",
  },
] as const;

function FinanceModes() {
  return (
    <section
      id="finance"
      className="border-t border-white/[0.08] bg-obsidian py-20 md:py-28"
    >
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
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#A1A1AA]">
                  {mode.body}
                </p>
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
/* 4 · Offline access and privacy (bento)                                               */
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
        Simulate a Wi-Fi / LTE drop in the mechanical room. Work orders land in
        an encrypted local queue, then sync when the deck reconnects.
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
          <div
            key={label}
            className="rounded-xl border border-white/[0.08] bg-obsidian px-3 py-2.5"
          >
            <p className="tech-label text-[#A1A1AA]">{label}</p>
            <motion.p
              key={value}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={cn(
                "mt-1 font-mono text-xs tabular-nums",
                value === "Paused" || value === "Human only"
                  ? "text-red-300"
                  : "text-[#84CC16]",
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
    <section
      id="controls"
      className="border-t border-zinc-200 bg-zinc-surface py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <SectionIntro
          eyebrow="Offline access and privacy"
          title="Work through a signal drop."
          body="Queue work offline, choose when to use AI and keep building records in Canada with Vilar Cloud."
        />

        <RiseIn className="mt-12">
          <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-12 md:gap-4">
            <OfflineCell />
            <AiSwitchCell />

            <BentoCell className="p-5 md:col-span-12 md:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="tech-label text-[#A1A1AA]">
                    Canadian Sovereignty
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-display leading-monument text-[#FAFAFA] md:text-2xl">
                    Hosted in Montréal. Isolated per building.
                  </h3>
                </div>
                <Link
                  className="m-link tech-label py-2 text-[#FAFAFA]"
                  href="/security"
                >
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
  {
    name: "Core + modules",
    price: "From CAD $1.95",
    note: "$299 building minimum before add-ons",
  },
  {
    name: "Essential",
    price: "CAD $2.95",
    note: "Turnovers, AI inspections and parking",
  },
  {
    name: "Professional",
    price: "CAD $3.95",
    note: "Compliance, vendors and automations",
  },
  {
    name: "Professional Plus",
    price: "CAD $4.25",
    note: "Launch offer · AI Phone Triage and Vilar Access smart intercom",
  },
  {
    name: "Complete",
    price: "CAD $4.95",
    note: "Launch offer · Regularly $5.45 · All modules",
  },
  {
    name: "Enterprise",
    price: "Custom Pricing",
    note: "Choose your modules, integrations and support",
  },
];

function PricingStrip() {
  return (
    <section
      id="pricing-strip"
      className="border-t border-white/15 bg-obsidian py-20 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <RiseIn className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="tech-label text-brand">
              Commercial · CAD before tax
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-display leading-monument text-white md:text-4xl">
              Monthly subscriptions.
            </h2>
          </div>
          <Link
            className="m-link tech-label py-2 text-white"
            href="/pricing"
          >
            Full calculator →
          </Link>
        </RiseIn>

        <div className="mt-12 divide-y divide-white/15 border-y border-white/15">
          {pricingRows.map((row, index) => (
            <motion.div
              key={row.name}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASE, delay: index * 0.08 }}
            >
              <div className="grid grid-cols-1 items-baseline gap-3 py-6 md:grid-cols-[1.2fr_1fr_1fr]">
                <p className="font-display text-xl font-semibold tracking-display text-white">
                  {row.name}
                </p>
                <p className="font-mono text-sm tabular-nums text-brand">
                  {row.price}
                  {row.name!=="Enterprise" && <span className="ml-2 text-zinc-300">/ unit / mo</span>}
                </p>
                <p className="text-sm text-zinc-300">{row.note}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <a className="lic-home" href="/pricing/#licence">
          <div>
            <strong>Prefer a perpetual licence?</strong>
            <p>
              Permanent starts at $59.95 per unit ($5,995 minimum). Self-Hosting launches at $74.95 per unit ($7,495 minimum). Both include the first year of service.
            </p>
          </div>
          <span>Explore the proposal →</span>
        </a>
        <p className="tech-label mt-6 text-zinc-300">
          <Link className="underline underline-offset-4" href="/pilot">60-day free pilot · One building · Complete</Link>
        </p>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
export function HomePage() {
  return (
    <>
      <div id="top">
        <h1 className="sr-only">
          Vilar building operations for Canadian multifamily teams
        </h1>
        <Scene mode="building" />
      </div>
      <div className="home-content">
        <WorkflowTour />
        <Workspaces />
        <Desk />
        <FinanceModes />
        <OperatorSurface />
        <Scene mode="voice" dark />
        <PricingStrip />
      </div>
      <ConversionBanner
        title="See Vilar with your own units."
        subtitle="Try one building free for 60 days. Start with a five-minute CSV import or connect your ERP."
      />
    </>
  );
}
