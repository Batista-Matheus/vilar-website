import type { Metadata } from "next";
import Link from "next/link";
import { PlatformNetworkVisual } from "@/components/heroes/platform-network";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  alternates: {canonical:"/platform"},
  title: "Platform & Modules",
  description:
    "Every module a building team opens in a day — work orders, turnovers, preventive maintenance, vendors, leasing, moves, amenities, parking, supply stock and Head Office controls.",
};

const modules = [
  { name: "Work Orders", body: "Resident requests and imports, translated and prioritized.", href: "#work-orders" },
  { name: "Turnovers", body: "Drag-and-drop board from notice to move-in.", href: "#turnovers" },
  { name: "Preventive", body: "Equipment, warranties and AI Vision per suite.", href: "#preventive" },
  { name: "Compliance & Notices", body: "Fire Code, TSSA, AODA and RTA entry notices.", href: "/compliance" },
  { name: "Vendors", body: "COI and WSIB gate, ratings and master keys.", href: "#vendors" },
  { name: "Leasing & Tours", body: "Agent-led or 24/7 self-guided tours.", href: "#leasing" },
  { name: "Move-In / Out", body: "Signed leases, inspections and elevator time.", href: "#moves" },
  { name: "Amenities", body: "Bookings, deposits and maintenance blackouts.", href: "#amenities" },
  { name: "Parking & Stock", body: "P1 stalls, lockers, plates and supply reorders.", href: "#parking" },
  { name: "Head Office", body: "Portfolio KPIs, CapEx, finance and the digest.", href: "#head-office" },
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
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{title}</p>
        <p className="truncate text-xs text-zinc-500">{meta}</p>
      </div>
      <span className="shrink-0 rounded-full bg-lime-500/10 px-2.5 py-1 text-[10px] font-medium text-lime-800 ring-1 ring-inset ring-lime-600/20">
        {pill}
      </span>
    </div>
  );
}

function Anchor({ id }: { id: string }) {
  return <span id={id} className="block scroll-mt-20" aria-hidden />;
}

const turnoverColumns = [
  ["Notice Given", "Unit 908", "Tasks 2/8"],
  ["Move-Out Inspection", "Unit 1204", "Tasks 1/8"],
  ["Repairs & Cleaning", "Unit 705", "Tasks 4/8"],
  ["Ready for Move-In", "Unit 604", "Tasks 8/8"],
] as const;

export default function PlatformPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Platform ]"
        title="From request to resolution."
        description="A resident reports a broken light. Maintenance gets the work order, the manager tracks the repair and the resident gets an update. Nobody has to enter it twice."
        visual={<PlatformNetworkVisual />}
      />

      <section className="border-b border-zinc-200/70 bg-zinc-surface py-14 md:py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="tech-label mb-2 text-brand-text">Explore all ten modules</p>
              <h2 className="font-display text-2xl font-semibold tracking-display text-obsidian md:text-3xl">
                What would you like to manage?
              </h2>
            </div>
            <Link
              href="/automations"
              className="tech-label py-2 text-brand-text underline-offset-4 hover:underline"
            >
              The AI layer on top →
            </Link>
          </div>
          <ol className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-zinc-200/70 bg-zinc-200/70 sm:grid-cols-2 lg:grid-cols-5">
            {modules.map((module, index) => (
              <li key={module.name} className="bg-white">
                <Link
                  href={module.href}
                  className="block h-full p-4 transition-colors hover:bg-zinc-50"
                >
                  <p className="font-mono text-[10px] tabular-nums text-brand-text">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <p className="mt-1.5 font-display text-sm font-semibold tracking-tight text-obsidian">
                    {module.name}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                    {module.body}
                  </p>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Anchor id="work-orders" />
      <FeatureBlock
        eyebrow="Work Orders"
        title="Every request lands in English, already prioritized."
        description="Residents write in their own language; the ticket arrives translated, with the original kept alongside. Priority work surfaces on the overview the moment it comes in."
        bullets={[
          "Resident requests and PMS imports in one queue",
          "Original language kept next to the English text",
          "Priority, assignee and status on a single rail",
          "Filter to translated tickets only",
        ]}
      >
        <MockFrame title="Work Orders · Tower A">
          <div className="space-y-2">
            <PillRow title="Unit 604 · kitchen faucet leaking" meta="WO-244688 · PT → EN" pill="Priority" />
            <PillRow title="Unit 308 · A/C not cooling" meta="WO-944688 · ES → EN" pill="Routine" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <Anchor id="turnovers" />
      <FeatureBlock
        reverse
        eyebrow="Turnovers"
        title="From notice to keys, on one board."
        description="Each vacancy moves through four stages with an eight-task checklist, so everyone can see which unit is ready for its move-in date."
        bullets={[
          "Notice Given → Move-Out Inspection → Repairs & Cleaning → Ready for Move-In",
          "Drag cards between stages",
          "Move-in date and task progress on every card",
          "Guest suites tracked alongside regular units",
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

      <Anchor id="preventive" />
      <FeatureBlock
        eyebrow="Preventive"
        title="Know every suite’s equipment before it fails."
        description="Each suite keeps its own equipment list, warranty dates and AI Vision inspection photos — so a repair call starts with the history, not a guess."
        bullets={[
          "Equipment register per suite",
          "Warranty status checked before paid dispatch",
          "AI Vision inspections on unit photos",
          "Replacement windows that feed Head Office CapEx",
        ]}
      >
        <MockFrame title="Preventive · Unit 604">
          <div className="space-y-2">
            <StatusRow title="Dishwasher" meta="Warranty active until 2027" dot="bg-brand" />
            <StatusRow title="Fan coil unit" meta="Filter due this month" dot="bg-amber-500" />
            <StatusRow title="AI Vision · kitchen" meta="Inspection passed" dot="bg-zinc-400" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <Anchor id="vendors" />
      <FeatureBlock
        reverse
        eyebrow="Vendors"
        title="No valid certificate, no work order."
        description="Each vendor carries its Certificate of Insurance, WSIB clearance and a rating for every completed job. An expired or missing certificate blocks new work orders and master-key check-in."
        bullets={[
          "COI and WSIB stored with expiry dates",
          "Automatic block on expired or missing documents",
          "Seven-day warning before a certificate lapses",
          "Rating after each completed service",
        ]}
      >
        <MockFrame title="Vendors · Register">
          <div className="space-y-2">
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-4">
              <p className="text-xs text-zinc-500">Dispatch gate</p>
              <p className="mt-1 text-lg font-semibold tracking-tight">
                Northline Cleaning · <span className="text-rose-600">Blocked</span>
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                No work order or master key until a valid COI is attached
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-3">
                <p className="text-zinc-500">Maple Elevator</p>
                <p className="mt-1 font-medium text-amber-700">COI expires in 3 days</p>
              </div>
              <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-3">
                <p className="text-zinc-500">Forest City Mechanical</p>
                <p className="mt-1 font-medium">Clear · COI to 2027</p>
              </div>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <Anchor id="leasing" />
      <FeatureBlock
        eyebrow="Leasing & Tours"
        title="Show a vacant unit at 9 PM without staff on site."
        description="Book an agent-led tour or a 24/7 AI self-guided tour. The prospect gets a Vilar Access pass for the model unit once their ID is verified."
        bullets={[
          "Agent-led or AI self-guided tours",
          "Vilar Access pass issued for the tour window",
          "ID check and vacancy confirmation before access",
          "Leasing follow-up sent by email",
        ]}
      >
        <MockFrame title="Leasing & Tours">
          <div className="space-y-2">
            <PillRow title="Self-guided tour · model unit" meta="Tonight 7:00 PM · ID verified" pill="Pass issued" />
            <PillRow title="Agent-led tour · Unit 908" meta="Saturday 11:00 AM" pill="Scheduled" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <Anchor id="moves" />
      <FeatureBlock
        reverse
        eyebrow="Move-In / Out"
        title="A signed lease sets up the whole move."
        description="Recording the signed contract assigns parking, an EV stall or a locker, books the service elevator, and flags when the unit is still occupied and needs an entry notice."
        bullets={[
          "Signed-lease record with move-in date",
          "Parking, EV stall and locker from the lease",
          "Entry notice prompt when the unit is occupied",
          "Move-out inspection checklist",
        ]}
      >
        <MockFrame title="Move-In · Unit 604">
          <div className="space-y-2">
            <StatusRow title="Lease signed" meta="Move-in Dec 4 · verified" dot="bg-brand" />
            <StatusRow title="Parking P01 · Locker L01" meta="Assigned from lease" dot="bg-brand" />
            <StatusRow title="Service elevator" meta="Dec 4 · 9:00–12:00" dot="bg-zinc-400" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <Anchor id="amenities" />
      <FeatureBlock
        eyebrow="Amenities"
        title="Bookings, deposits and maintenance blocks."
        description="Guest suite, lounge, golf simulator — residents book in the app and pay there; managers block dates for maintenance and keep deposit records."
        bullets={[
          "Bookings across every amenity in Eastern time",
          "Payment and deposits through the Resident App",
          "Maintenance blackout dates",
          "Calendar export (.ics)",
        ]}
      >
        <MockFrame title="Amenities · Upcoming">
          <div className="space-y-2">
            <PillRow title="Guest suite · Unit 308" meta="Dec 3, 3:00 PM → Dec 5, 11:00 AM" pill="Confirmed" />
            <PillRow title="Golf simulator" meta="Dec 9–10 · maintenance" pill="Blocked" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <Anchor id="parking" />
      <FeatureBlock
        reverse
        eyebrow="Parking, Lockers & Stock"
        title="The small things that eat a manager’s week."
        description="See the P1 floor plan, assign stalls and lockers, check a licence plate in seconds — and let low supplies build their own purchase order."
        bullets={[
          "P1 floor plan with stall and locker assignments",
          "Instant licence plate lookup",
          "Janitorial and building supply levels",
          "Auto-reorder cart once low-stock items reach $150",
        ]}
      >
        <MockFrame title="Supply Stock · Auto-reorder">
          <div className="space-y-2">
            <PillRow title="Paper towels × 3" meta="2 cases on hand · reorder at 3" pill="$114.00" />
            <PillRow title="Garbage bags × 2" meta="2 cases on hand · reorder at 2" pill="$64.00" />
            <PillRow title="Purchase order" meta="Subtotal over $150" pill="Ready" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <Anchor id="head-office" />
      <FeatureBlock
        eyebrow="Head Office"
        title="The portfolio, building by building."
        description="Head Office sees occupancy, overdue turnovers, open emergencies, compliance score and key deposits for every property — and signs off CapEx, finance and the monthly digest from the same inbox."
        bullets={[
          "Live KPIs and property-by-property comparison",
          "CapEx and asset approvals against reserves",
          "Finance and invoice variances",
          "Monthly Executive Digest",
        ]}
      >
        <MockFrame title="Head Office · Portfolio">
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              {[
                ["Occupancy", "95.3%"],
                ["Emergencies", "0"],
                ["Compliance", "67%"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-3"
                >
                  <p className="text-zinc-500">{label}</p>
                  <p className="metric mt-1 text-lg font-semibold text-obsidian">
                    {value}
                  </p>
                </div>
              ))}
            </div>
            <PillRow title="CapEx · Boiler VRP replacement" meta="Tower A · Q1 reserve" pill="Review" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="Getting started"
        title="Spreadsheet today. ERP when you are ready."
        description="Import units, residents and leases from CSV and operate the same day — or connect MRI, AppFolio, Entrata and your GL later. Either way, you can export everything."
        bullets={[
          "CSV templates for units, residents, leases and work orders",
          "Live in about five minutes, no ERP project",
          "Optional bi-directional ERP sync",
          "Full export — no lock-in",
        ]}
      >
        <MockFrame title="Onboarding · Import">
          <div className="space-y-3">
            <PillRow title="CSV · Units & Leases" meta="248 rows · validated" pill="4m 12s" />
            <PillRow title="ERP sync" meta="MRI · AppFolio · Entrata" pill="Optional" />
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner
        title="See every module on your own building."
        subtitle="We load one of your buildings and walk through a real week of work."
      />
    </>
  );
}
