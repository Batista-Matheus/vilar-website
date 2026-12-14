import {TurnoverBoard} from "@/components/turnover-board";
import type { Metadata } from "next";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  alternates: {canonical:"/turnovers"},
  title: "Turnovers",
  description:
    "Track every vacant unit from notice to ready for move-in: inspections room by room, task checklists, vendor jobs and the rent at risk while it sits empty.",
};

export default function TurnoversPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Turnovers ]"
        title="From notice to new keys."
        description="Track each empty unit, the work left to do and the rent at risk. Move from inspection through repairs, painting and cleaning to the final walkthrough."
        visual={<TurnoverBoard />}
      />

      <FeatureBlock
        eyebrow="Turnovers · The board"
        title="Four stages, one look at the whole building."
        description="Each unit moves through Notice Given, Move-Out Inspection, Repairs & Cleaning and Ready for Move-In. The board shows where every unit is and how much monthly rent is waiting on the ones that aren't ready."
        bullets={[
          "Units grouped by stage, with size and floor",
          "Rent at risk: the monthly rent of every unit not yet ready",
          "Move a unit forward when its stage is done",
          "Head Office can pre-approve turnover budgets",
        ]}
      >
        <MockFrame title="Turnovers · Unit 906">
          <div className="space-y-2 text-sm">
            {[
              ["Stage", "Repairs & Cleaning"],
              ["Monthly rent", "$2,650.00"],
              ["Tasks done", "5 of 8"],
              ["Budget", "Pre-approved by Head Office"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
                <span className="text-zinc-500">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="Turnovers · Move-out inspection"
        title="Inspect room by room. Problems become work orders."
        description="The move-out inspection walks the unit one room at a time. Anything marked Maintenance Required turns into a work order; anything that needs cleaning becomes a task, so nothing found on the walk-through gets forgotten."
        bullets={[
          "Kitchen, living, bedrooms, bathrooms, balcony, HVAC and appliances",
          "Each room: Pass, Needs Cleaning or Maintenance Required",
          "Severity on every finding: low, medium or high",
          "Findings sync to Work Orders automatically",
        ]}
      >
        <MockFrame title="Move-out inspection · Unit 1204">
          <div className="space-y-2 text-sm">
            {[
              ["Kitchen", "Pass", "ok"],
              ["Bathroom(s)", "Needs Cleaning", "warn"],
              ["HVAC & Appliances", "Maintenance Required", "bad"],
              ["Balcony / Windows", "Pass", "ok"],
            ].map(([room, status, tone]) => (
              <div key={room} className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
                <span>{room}</span>
                <span
                  className={
                    tone === "ok"
                      ? "rounded-full bg-brand-tint px-2.5 py-1 text-xs font-medium text-brand-text"
                      : tone === "warn"
                        ? "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800"
                        : "rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
                  }
                >
                  {status}
                </span>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="Turnovers · Tasks and vendors"
        title="A checklist for the team, a link for the cleaner."
        description="Every turnover carries the same checklist, so units come back to the same standard. Cleaning and repair jobs go to vendors as a link that opens that one job, with no account to create."
        bullets={[
          "Checklist: inspect, paint and patch, clean, restock, photo checks, final inspection",
          "Vendor job links open a single job and expire after seven days",
          "Vendors mark the job done from their phone, with photos",
          "Progress shows on the board as tasks are ticked off",
        ]}
      >
        <MockFrame title="Turnover checklist · Unit 906">
          <div className="space-y-2 text-sm">
            {[
              ["Inspect the space", true],
              ["Paint & patch", true],
              ["Clean surfaces and fixtures", true],
              ["Restock supplies", true],
              ["Kitchen photo check", true],
              ["Bathroom photo check", false],
              ["Complete final inspection", false],
            ].map(([task, done]) => (
              <div key={String(task)} className="flex items-center gap-3 rounded-xl border border-zinc-200/70 bg-white px-3.5 py-2.5">
                <span
                  className={
                    done
                      ? "flex size-5 items-center justify-center rounded-md bg-brand text-[11px] font-bold text-obsidian"
                      : "size-5 rounded-md border border-zinc-300"
                  }
                  aria-hidden="true"
                >
                  {done ? "✓" : ""}
                </span>
                <span className={done ? "text-zinc-500 line-through" : ""}>{task}</span>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner
        title="See the turnover board on a live building."
        subtitle="Move a unit from notice to ready, run the room-by-room inspection and send a cleaning job to a vendor."
      />
    </>
  );
}
