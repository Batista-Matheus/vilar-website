import type { Metadata } from "next";
import Link from "next/link";
import { PlatformNetworkVisual } from "@/components/heroes/platform-network";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  title: "Platform & Modules",
  description:
    "Ten operational pillars — turnovers, Ontario compliance, vendor gates, financial controls, CapEx, moves, amenities, Rules Concierge, analytics, and 5-minute CSV onboarding.",
};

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

function StatusRow({
  title,
  meta,
  dot,
}: {
  title: string;
  meta: string;
  dot: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-zinc-500">{meta}</p>
      </div>
      <span className={`size-2 rounded-full ${dot}`} />
    </div>
  );
}

function PillRow({ title, meta, pill }: { title: string; meta: string; pill: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-zinc-500">{meta}</p>
      </div>
      <span className="rounded-full bg-lime-500/10 px-2.5 py-1 text-[10px] font-medium text-lime-800 ring-1 ring-inset ring-lime-600/20">
        {pill}
      </span>
    </div>
  );
}

const turnoverColumns = [
  ["Vacant", "Unit 604", "On track"],
  ["Make Ready", "Unit 592", "Checklist 6/8"],
  ["Inspect", "Unit 580", "AI: 2 defects"],
  ["Lease Ready", "Unit 568", "Cleared"],
] as const;

const moveEvents: Record<number, string> = { 12: "Move-in", 18: "Move-out" };

export default function PlatformPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Platform ]"
        title="Ten pillars. One Building Operations OS."
        description="Operate standalone from a CSV in five minutes — or sync the ERP you already run. Turnovers, Ontario compliance, vendor gates, financial controls, CapEx, moves, and amenities stay on one property truth in ca-central-1."
        visual={<PlatformNetworkVisual />}
      />

      <section className="border-b border-zinc-200/70 bg-zinc-surface py-14 md:py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="tech-label mb-2 text-brand-text">Operational map</p>
              <h2 className="font-display text-2xl font-semibold tracking-display text-obsidian md:text-3xl">
                Every pillar on the Manager OS surface.
              </h2>
            </div>
            <Link
              href="/automations"
              className="tech-label text-brand-text underline-offset-4 hover:underline"
            >
              AI Concierge, analytics and CSV →
            </Link>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-zinc-200/70 bg-zinc-200/70 sm:grid-cols-2 lg:grid-cols-5">
            {pillars.map(([title, body], index) => (
              <li key={title} className="bg-white p-4">
                <p className="font-mono text-[10px] tabular-nums text-brand-text">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-1.5 text-sm font-semibold tracking-tight text-obsidian">
                  {title}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                  {body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FeatureBlock
        eyebrow="01 · Unit Turnover"
        title="Make-Ready with checklist and AI visual inspection."
        description="A four-stage Kanban keeps every vacancy visible. Room photos are AI-graded so defects open work orders before lease-ready — no clipboard lag."
        bullets={[
          "Kanban: Vacant → Make Ready → Inspect → Lease Ready",
          "Checklist-driven make-ready per unit type",
          "AI visual inspection with severity tags on room photos",
          "Automatic Work Order creation from failed checks",
        ]}
      >
        <MockFrame title="Manager OS · Turnovers">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {turnoverColumns.map(([stage, unit, status]) => (
              <div
                key={stage}
                className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-3"
              >
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                  {stage}
                </p>
                <div className="rounded-xl border border-zinc-200/70 bg-white p-2.5 text-xs">
                  <p className="font-medium tabular-nums">{unit}</p>
                  <p className="mt-1 text-zinc-500">{status}</p>
                </div>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="02 · Ontario Compliance Engine"
        title="Fire Code, TSSA, Backflow, extinguishers, RTA/LTB."
        description="Certificate due dates chase themselves. RTA/LTB Notices stay LTB-ready, and vendors are prompted automatically when certificates lapse."
        bullets={[
          "Fire Code, TSSA, Backflow, and extinguisher schedules",
          "Automatic certificate collection and overdue chase",
          "RTA/LTB Notices prepared for Ontario filing workflows",
          "Site and portfolio compliance digests for Head Office",
        ]}
      >
        <MockFrame title="Compliance · Alderwynn Place">
          <div className="space-y-2">
            <StatusRow title="Extinguishers · Tower A" meta="Cert due in 14 days · chase queued" dot="bg-amber-500" />
            <StatusRow title="Backflow · Mechanical" meta="TSSA aligned · certificate on file" dot="bg-brand" />
            <StatusRow title="Form N9 · Unit 318" meta="RTA notice · LTB-ready packet" dot="bg-zinc-400" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="03 · Vendor COI & WSIB Gate"
        title="Expired documents block dispatch. Keys stay audited."
        description="No COI or WSIB on file — no work order dispatch. Master Key checkouts are timestamped for every Corvath Heights entry."
        bullets={[
          "Automatic block on expired COI or WSIB",
          "Vendor check-in tied to compliance gate",
          "Master Key audit trail with office-verified receipts",
          "OpenLobby visitor passes and vendor bay logging",
        ]}
      >
        <MockFrame title="Vendor Gate · Live" dark>
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/[0.08] bg-elevated p-4">
              <p className="text-xs text-zinc-500">Dispatch gate</p>
              <p className="mt-1 text-lg font-semibold tracking-tight">
                HVAC Co. · <span className="text-rose-300">Blocked</span>
              </p>
              <p className="mt-1 text-xs text-zinc-400">COI expired · WSIB missing</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-2xl border border-white/[0.08] p-3">
                <p className="text-zinc-500">Master Key</p>
                <p className="mt-1 font-medium">F6 · Logged</p>
              </div>
              <div className="rounded-2xl border border-white/[0.08] p-3">
                <p className="text-zinc-500">OpenLobby</p>
                <p className="mt-1 font-medium">Bay 2 on site</p>
              </div>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="04 · Head Office Financial Controls"
        title="Budgets, authority approvals, and cost per unit."
        description="Each building carries a budget. Approvals respect alçada. Invoices bat against Work Orders so Vexora sees true cost per unit — not spreadsheet fiction."
        bullets={[
          "Building-level budgets with burn visibility",
          "Authority-based (alçada) approval routes",
          "Invoice vs. Work Order matching before pay",
          "Cost per unit rollups for Head Office digests",
        ]}
      >
        <MockFrame title="Head Office · Financial">
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Tower B · OpEx budget</p>
                <span className="rounded-full bg-lime-500/10 px-2.5 py-0.5 text-[10px] font-medium text-lime-800 ring-1 ring-inset ring-lime-600/20">
                  82% used
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                {[
                  ["Pending AP", "$12.4k"],
                  ["WO matched", "94%"],
                  ["$/unit", "$186"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-white p-2">
                    <p className="text-zinc-500">{label}</p>
                    <p className="metric mt-1 font-semibold">{value}</p>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-zinc-500">
              Approval · Manager $2.5k · Regional $15k · HO above
            </p>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="05 · Asset Lifecycle & CapEx"
        title="Forecast CapEx before the asset fails."
        description="Track age, warranty, and replacement windows so CapEx plans land in the right quarter — not after an emergency dispatch."
        bullets={[
          "Asset registry with install age and warranty status",
          "CapEx forecasting by building and system",
          "Warranty auto-check before paid dispatch",
          "Lifecycle alerts for elevators, HVAC, and roofs",
        ]}
      >
        <MockFrame title="Assets · CapEx window">
          <div className="space-y-2">
            <StatusRow title="Roof · Alderwynn Place" meta="Age 18y · CapEx Q2 forecast" dot="bg-amber-500" />
            <StatusRow title="HVAC · Corvath Heights" meta="Warranty active · Moen adjacent" dot="bg-brand" />
            <StatusRow title="Elevator · Tower B" meta="TSSA aligned · mid-life" dot="bg-zinc-400" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="06 · Move-In / Move-Out Logistics"
        title="Elevator, deposit, and checklist on one calendar."
        description="Service elevator bookings with refundable deposits share inventory with turnovers — so move day never collides with make-ready."
        bullets={[
          "Service elevator bookings with conflict locks",
          "Refundable deposits held in escrow",
          "Move-in / move-out checklists per unit",
          "Tied to Operations Calendar and turnover queue",
        ]}
      >
        <MockFrame title="Operations Calendar · Moves">
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-zinc-500">
            {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
              <span key={`${day}-${index}`}>{day}</span>
            ))}
            {Array.from({ length: 28 }, (_, index) => index + 1).map((day) => (
              <div
                key={day}
                className="min-h-12 rounded-xl border border-zinc-200/70 bg-zinc-surface p-1"
              >
                <span className="tabular-nums text-zinc-700">{day}</span>
                {moveEvents[day] ? (
                  <div className="mt-1 truncate rounded bg-brand/20 px-1 py-0.5 text-[9px] font-medium text-brand-text">
                    {moveEvents[day]}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="07 · Amenities & Guest Suite"
        title="Bookable spaces with integrated payment."
        description="Amenities and guest suites use property rates, automated HST/GST totals, and conflict locks — paid before the door opens."
        bullets={[
          "Custom amenity and guest suite inventory",
          "Integrated payment with local tax totals",
          "Conflict locks against overlapping bookings",
          "iCalendar export for Month, Week, or Agenda",
        ]}
      >
        <MockFrame title="Amenities · Guest Suite">
          <div className="space-y-2">
            {[
              ["Guest Suite · 48h", "Unit sponsor 604 · Paid $189 + HST"],
              ["Party Room · Sat 18:00", "Deposit held · House Rules ack"],
              ["EV Stall · Bay 3", "Monthly · synced to ledger"],
            ].map(([title, meta]) => (
              <div
                key={title}
                className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <p className="text-sm font-medium">{title}</p>
                <p className="text-xs text-zinc-500">{meta}</p>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="10 · 5-Minute CSV Onboarding"
        title="Spreadsheet today. ERP when you are ready."
        description="Import residents, units, and leases from CSV and operate immediately — or connect MRI, AppFolio, Entrata, and your GL. Vilar AI never locks you to one path."
        bullets={[
          "CSV templates for residents, leases, and work orders",
          "Live in ~5 minutes without an ERP project",
          "Optional bi-directional ERP sync when you need it",
          "No lock-in — export and reconcile on your terms",
        ]}
      >
        <MockFrame title="Onboarding · Import">
          <div className="space-y-3">
            <PillRow title="CSV · Units & Leases" meta="248 rows · validated" pill="4m 12s" />
            <PillRow title="ERP sync" meta="MRI · AppFolio · Entrata" pill="Optional" />
            <PillRow title="Region" meta="PIPEDA + AODA" pill="ca-central-1" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner
        title="See every pillar in the live demo."
        subtitle="Walk Alderwynn Place and Corvath Heights — CSV onboarding or ERP sync, hosted in ca-central-1."
      />
    </>
  );
}
