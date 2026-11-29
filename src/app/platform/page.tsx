import type { Metadata } from "next";
import { PlatformNetworkVisual } from "@/components/heroes/platform-network";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  title: "Platform & Modules | Vilar",
  description:
    "Turnovers, AI inspections, work orders, OpenLobby, amenities calendar, and site-level accounting for Canadian multifamily teams.",
};

export default function PlatformPage() {
  return (
    <>
      <PageHero
        eyebrow="Platform"
        title="Every operational module on one property truth."
        description="From turnover Kanban and AI vision inspections to OpenLobby, amenities, and GL-mapped accounting — Manager OS, Resident, Vendor, and Head Office stay in sync."
        visual={<PlatformNetworkVisual />}
      />

      <FeatureBlock
        eyebrow="Turnovers & AI Vision"
        title="Turn units faster with graded photo evidence."
        description="A four-stage drag-and-drop Kanban keeps make-ready visible. Room photos are AI-graded so work orders open automatically when defects are found."
        bullets={[
          "Kanban stages: Vacant → Make Ready → Inspect → Lease Ready",
          "Room photo AI grading with severity tags",
          "Automatic Work Order creation from failed checks",
          "Vendor photo proof before/after on completion",
        ]}
      >
        <MockFrame title="Manager OS · Turnovers">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {(
              [
                {
                  stage: "Vacant",
                  unit: "Unit 604",
                  meta: "On track",
                  dropSlot: true,
                },
                {
                  stage: "Make Ready",
                  unit: "Unit 592",
                  meta: "On track",
                  dropSlot: true,
                },
                {
                  stage: "Inspect",
                  unit: "Unit 580",
                  meta: "AI: 2 defects",
                  dropSlot: false,
                },
                {
                  stage: "Lease Ready",
                  unit: "Unit 568",
                  meta: "On track",
                  dropSlot: false,
                },
              ] as const
            ).map((column) => (
              <div
                key={column.stage}
                className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-3"
              >
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                  {column.stage}
                </p>
                <div className="space-y-2">
                  <div className="rounded-xl border border-zinc-200/70 bg-white p-2.5 text-xs">
                    <p className="font-medium tabular-nums">{column.unit}</p>
                    <p className="mt-1 text-zinc-500">{column.meta}</p>
                  </div>
                  {column.dropSlot ? (
                    <div className="rounded-xl border border-dashed border-zinc-300 p-2.5 text-xs text-zinc-400">
                      Drop card
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="Maintenance & Warranties"
        title="Work orders with role-based cost visibility."
        description="On-site managers execute. Head Office sees estimates and warranty coverage. Manufacturer warranty auto-check stops paid dispatches on active coverage."
        bullets={[
          "Clean Work Order queue with priority and SLA clocks",
          "Head Office sees cost estimates; managers stay execution-focused",
          "Manufacturer warranty auto-check before paid dispatch",
          "Resident replies translated into English by default",
        ]}
      >
        <MockFrame title="Maintenance queue">
          <div className="space-y-2">
            {[
              {
                unit: "318",
                title: "Kitchen faucet leak",
                meta: "Warranty · Moen · Active",
                tone: "ready",
              },
              {
                unit: "112",
                title: "HVAC no heat",
                meta: "Estimate $480 · HO visible",
                tone: "warn",
              },
              {
                unit: "905",
                title: "Garage door sensor",
                meta: "Offline sync pending",
                tone: "soft",
              },
            ].map((row) => (
              <div
                key={row.unit}
                className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">
                    <span className="tabular-nums">{row.unit}</span> · {row.title}
                  </p>
                  <p className="text-xs text-zinc-500">{row.meta}</p>
                </div>
                <span
                  className={
                    row.tone === "ready"
                      ? "size-2 rounded-full bg-brand"
                      : row.tone === "warn"
                        ? "size-2 rounded-full bg-amber-500"
                        : "size-2 rounded-full bg-zinc-400"
                  }
                />
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="Lobby, Parcels & Vendors"
        title="OpenLobby access without the front-desk bottleneck."
        description="One-time visitor passes, Expedibox locker sync, master key audit, and vendor check-in keep the lobby moving with a full access ledger."
        bullets={[
          "OpenLobby 1× visitor passes with expiry windows",
          "Expedibox smart locker sync and parcel pickup alerts",
          "Master Key audit trail with office-verified receipts",
          "+ Vendor Check-In feeding Head Office invoice auditor",
        ]}
      >
        <MockFrame title="OpenLobby · Live" dark>
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-800 bg-elevated p-4">
              <p className="text-xs text-zinc-500">Active pass</p>
              <p className="mt-1 text-lg font-semibold tracking-tight">
                Guest PIN <span className="tabular-nums text-brand">7319</span>
              </p>
              <p className="mt-1 text-xs text-zinc-400">Unit 604 · expires 21:00 ET</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-2xl border border-zinc-800 p-3">
                <p className="text-zinc-500">Expedibox</p>
                <p className="mt-1 font-medium">A-14 ready</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 p-3">
                <p className="text-zinc-500">Vendor</p>
                <p className="mt-1 font-medium">Checked in</p>
              </div>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="Operations Calendar & Amenities"
        title="Moves and bookable amenities on one schedule."
        description="Service elevator bookings with deposits and any bookable building amenity share inventory with the Operations Calendar and turnover cleaning queue — using custom property rates and automated local tax totals."
        bullets={[
          "Service elevator move bookings with refundable deposits",
          "Property-defined rate + applicable tax (HST/GST)",
          "Custom amenity blocks with conflict locks",
          "iCalendar export for Month, Week, or Agenda ranges",
        ]}
      >
        <MockFrame title="Operations Calendar">
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-zinc-500">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
              <span key={`${d}-${idx}`}>{d}</span>
            ))}
            {(
              [
                { day: 1 },
                { day: 2 },
                { day: 3 },
                { day: 4 },
                { day: 5 },
                { day: 6 },
                { day: 7 },
                { day: 8 },
                { day: 9 },
                { day: 10 },
                { day: 11 },
                { day: 12, event: "Move" },
                { day: 13 },
                { day: 14 },
                { day: 15 },
                { day: 16 },
                { day: 17 },
                { day: 18, event: "Amenity" },
                { day: 19 },
                { day: 20 },
                { day: 21 },
                { day: 22, event: "Amenity" },
                { day: 23 },
                { day: 24 },
                { day: 25 },
                { day: 26 },
                { day: 27 },
                { day: 28 },
              ] as const
            ).map((cell) => (
              <div
                key={cell.day}
                className="min-h-12 rounded-xl border border-zinc-200/70 bg-zinc-surface p-1"
              >
                <span className="tabular-nums text-zinc-700">{cell.day}</span>
                {"event" in cell ? (
                  <div className="mt-1 truncate rounded bg-brand/20 px-1 py-0.5 text-[9px] font-medium text-brand-text">
                    {cell.event}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="Site-Level Accounting"
        title="Cheques, debit slips, and escrow that map to your GL."
        description="Over-the-counter cheque and POS debit slip intake with photo capture, batch submission to Head Office, and separate refundable deposits escrow for elevators and fobs."
        bullets={[
          "Cheque and POS debit slip intake with photo capture",
          "Batch submission to Head Office with attestation",
          "Refundable deposits escrow for elevators and fobs",
          "Bi-directional ERP Sync (Yardi, MRI, AppFolio, Entrata & GL)",
        ]}
      >
        <MockFrame title="Accounting · Batch intake">
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Batch #ORB-2841</p>
                <span className="rounded-full bg-lime-500/10 px-2.5 py-0.5 text-[10px] font-medium text-lime-800 ring-1 ring-inset ring-lime-600/20">
                  Ready for HO
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-white p-2">
                  <p className="text-zinc-500">Cheques</p>
                  <p className="metric mt-1 font-semibold">$4,280</p>
                </div>
                <div className="rounded-xl bg-white p-2">
                  <p className="text-zinc-500">Debit</p>
                  <p className="metric mt-1 font-semibold">$1,150</p>
                </div>
                <div className="rounded-xl bg-white p-2">
                  <p className="text-zinc-500">Escrow</p>
                  <p className="metric mt-1 font-semibold">$900</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-zinc-500">
              Reconciled · ERP Ledger Synced
            </p>
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner
        title="See every module in the live demo."
        subtitle="Walk Alderwynn Place and Corvath Heights — Manager OS, Resident, Vendor, and Head Office portals in one workspace."
      />
    </>
  );
}
