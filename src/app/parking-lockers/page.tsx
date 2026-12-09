import type { Metadata } from "next";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  title: "Parking & Lockers",
  description:
    "See every parking stall and storage locker on the floor plan, assign them to units in a click and check any licence plate against residents and visitor permits.",
};

const stalls = [
  ["P01", "604", true],
  ["P02", "308", true],
  ["P03", "705", true],
  ["P04", "", false],
  ["P05", "1004", true],
  ["P06", "", false],
  ["P07", "1204", true],
  ["P08", "906", true],
] as const;

function FloorPlanVisual() {
  return (
    <MockFrame title="Manager OS · P1 floor plan" dark>
      <div className="grid grid-cols-4 gap-2">
        {stalls.map(([id, unit, taken], i) => (
          <div
            key={id}
            className={
              i === 0
                ? "rounded-xl border border-[#84CC16]/60 bg-[#84CC16]/15 px-2 py-3 text-center"
                : taken
                  ? "rounded-xl border border-white/[0.1] bg-white/[0.05] px-2 py-3 text-center"
                  : "rounded-xl border border-dashed border-white/[0.14] px-2 py-3 text-center"
            }
          >
            <p className="metric text-sm font-medium text-[#FAFAFA]">{id}</p>
            <p className="text-[11px] text-zinc-500">{taken ? "Unit " + unit : "Vacant"}</p>
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-6 gap-1.5">
        {["L01", "L02", "L03", "L04", "L05", "L06"].map((id, i) => (
          <div
            key={id}
            className={
              i === 3
                ? "rounded-lg border border-dashed border-white/[0.14] py-2 text-center"
                : "rounded-lg border border-white/[0.1] bg-white/[0.05] py-2 text-center"
            }
          >
            <p className="metric text-[11px] text-[#A1A1AA]">{id}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm">
        <span className="text-[#FAFAFA]">P01 · Unit 604 · CWKT 614</span>
        <span className="text-xs text-[#84CC16]">EV stall</span>
      </div>
    </MockFrame>
  );
}

export default function ParkingLockersPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Parking & Lockers ]"
        title="Every stall and locker, on the floor plan."
        description="Most buildings track parking in a spreadsheet nobody trusts. Parking & Lockers shows every stall and storage locker on the garage floor plan, who has it, and which car is allowed to park there."
        visual={<FloorPlanVisual />}
      />

      <FeatureBlock
        eyebrow="Parking & Lockers · Floor plan"
        title="See what's taken and what's free at a glance."
        description="Stalls and lockers sit on the floor plan of each garage level. Taken spaces show their unit; vacant ones stand out, so the next assignment takes seconds instead of a call to the office."
        bullets={[
          "Parking stalls and storage lockers on the same plan",
          "Occupied or vacant, with the unit on each space",
          "Tap a space to open its assignment",
          "EV-enabled stalls marked",
        ]}
      >
        <MockFrame title="Assignment · Stall P04">
          <div className="space-y-3 text-sm">
            {[
              ["Assigned unit", "1508"],
              ["Resident licence plate", "CPLA 150"],
              ["EV-enabled stall", "Yes"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
                <span className="text-zinc-500">{label}</span>
                <span className="metric font-medium">{value}</span>
              </div>
            ))}
            <div className="rounded-xl bg-brand px-4 py-3 text-center font-medium text-obsidian">Save assignment</div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="Parking & Lockers · Plate lookup"
        title="Is that car allowed to be here?"
        description="Type a licence plate and get an answer straight away: a resident's car with its unit and stall, an authorised visitor with the time their permit ends, or no permit at all."
        bullets={[
          "Matches resident plates to their unit and stall",
          "Matches visitor permits and shows when they end",
          "Expired visitor permits flagged",
          "No match: unauthorised, with nothing to look up by hand",
        ]}
      >
        <MockFrame title="Instant plate lookup">
          <div className="space-y-3 text-sm">
            <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3">
              <p className="text-xs text-zinc-500">Licence plate</p>
              <p className="metric mt-1 font-medium">CYLM 284</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <span className="rounded-full bg-brand-tint px-2.5 py-1 text-xs font-medium text-brand-text">Authorized Visitor</span>
              <span>Unit 604 · Toyota · Silver · Until 11:00 PM</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700">Unauthorized</span>
              <span>No matching resident or visitor permit.</span>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="Parking & Lockers · Residents"
        title="Residents see their spaces and register visitors."
        description="In the Resident App, each household sees its stall and locker. When a guest is driving over, the resident registers the plate and the visit window, and the plate lookup knows about it."
        bullets={[
          "Stall and locker on the resident's home screen",
          "Visitor parking registered with plate, car and time",
          "Permits end on their own at the end of the visit",
          "Fewer calls to the office about who parked where",
        ]}
      >
        <MockFrame title="Resident App · Parking & Lockers">
          <div className="space-y-2 text-sm">
            {[
              ["Parking P01", "Plate CWKT 614 · EV stall"],
              ["Locker L01", "Level P1"],
              ["Visitor · Sophie Martin", "CYLM 284 · Today until 11:00 PM"],
            ].map(([title, detail]) => (
              <div key={title} className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
                <p className="font-medium">{title}</p>
                <p className="metric mt-0.5 text-xs text-zinc-500">{detail}</p>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner
        title="See Parking & Lockers on a live building."
        subtitle="Open the P1 floor plan, assign a stall and look up a licence plate."
      />
    </>
  );
}
