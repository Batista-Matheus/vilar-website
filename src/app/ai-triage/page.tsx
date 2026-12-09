import type { Metadata } from "next";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  title: "AI Triage",
  description:
    "Every call and request is sorted the moment it arrives: life-safety emergencies go to 911, building emergencies to the on-call team, and everything else becomes a clear work order — often after a quick check the resident can do.",
};

function TriageVisual() {
  return (
    <MockFrame title="Manager OS · AI Triage" dark>
      <div className="space-y-2">
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-[#FAFAFA]">Unit 1103 · Water leak</span>
            <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-300 ring-1 ring-inset ring-rose-500/30">
              Emergency
            </span>
          </div>
          <p className="mt-1 text-xs text-[#A1A1AA]">&ldquo;Water is coming through the ceiling&rdquo; · Manager alerted</p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-[#FAFAFA]">Unit 604 · Kitchen outlet</span>
            <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] text-[#A1A1AA]">Check first</span>
          </div>
          <p className="mt-1 text-xs text-[#A1A1AA]">Asked to check the GFCI reset button</p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-[#FAFAFA]">Unit 308 · Dishwasher</span>
            <span className="rounded-full bg-[#84CC16]/10 px-2.5 py-1 text-[11px] text-[#84CC16] ring-1 ring-inset ring-[#84CC16]/30">
              Work order
            </span>
          </div>
          <p className="mt-1 text-xs text-[#A1A1AA]">Error code noted · Entry allowed · Thu after 3 PM</p>
        </div>
      </div>
    </MockFrame>
  );
}

export default function AiTriagePage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // AI Triage ]"
        title="Emergencies first. Everything else, sorted."
        description="A flood and a dripping tap shouldn't wait in the same inbox. AI Triage reads every call and request as it arrives, sends each emergency to whoever can actually handle it and turns the rest into work orders the team can act on."
        visual={<TriageVisual />}
      />

      <FeatureBlock
        eyebrow="AI Triage · Emergencies"
        title="Each emergency goes to whoever can handle it."
        description="Urgent reports are recognised by fixed rules before any AI model sees them, in English, French, Portuguese, Spanish, Mandarin, Arabic and Hindi. A gas smell or a fire is a job for 911, so the resident is told to call right away. A flood, a burst pipe or someone stuck in the elevator is a job for the building, so the on-call team gets an alert they can't miss."
        bullets={[
          "Gas smell, fire or smoke: the resident is told to call 911 first",
          "Leaks, floods, sparks, elevator entrapment, no heat: straight to the on-call team",
          "Emergencies never wait for an AI reply",
          "The alert takes over Manager OS until acknowledged, and escalates after 45 seconds",
        ]}
      >
        <MockFrame title="Manager OS · Critical alert">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
            <p className="text-sm font-semibold text-rose-800">Water leak · Unit 1103</p>
            <p className="mt-1 text-sm text-rose-800/80">&ldquo;Water is coming through the bathroom ceiling.&rdquo;</p>
            <p className="mt-3 text-xs text-rose-700">Escalates in 0:32 if not acknowledged</p>
          </div>
          <div className="mt-3 rounded-xl bg-obsidian px-4 py-3 text-center text-sm font-medium text-white">
            Hold for 3 seconds to acknowledge
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="AI Triage · Check first"
        title="One quick check before a technician goes up."
        description="Many requests have a simple answer. For common problems, the resident is asked for one safe check first. If it doesn't fix it, the work order is filed with what they already tried, so the technician arrives knowing more."
        bullets={[
          "Outlet with no power: check the GFCI reset button",
          "Water temperature or pressure: does it happen at another tap?",
          "Appliance fault: note the error code and the cycle",
          "Heat or cooling: check the thermostat setting",
        ]}
      >
        <MockFrame title="Ask Lya · Unit 604">
          <div className="space-y-3 text-sm">
            <div className="ml-auto max-w-[85%] rounded-2xl bg-zinc-surface px-4 py-3">The kitchen outlets stopped working.</div>
            <div className="max-w-[85%] rounded-2xl border border-brand/30 bg-brand-tint px-4 py-3 text-obsidian">
              Can you check whether the GFCI reset button near the sink has tripped? Press it once firmly.
            </div>
            <div className="ml-auto max-w-[85%] rounded-2xl bg-zinc-surface px-4 py-3">Still nothing.</div>
            <div className="max-w-[85%] rounded-2xl border border-brand/30 bg-brand-tint px-4 py-3 text-obsidian">
              I&apos;ve filed a request for your kitchen outlets and noted that the GFCI reset didn&apos;t help.
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="AI Triage · Any language"
        title="Residents write in their language. The team reads English."
        description="Residents report problems in the language they're comfortable with. Managers see a clean English work order, and the original text stays in the record."
        bullets={[
          "Ask Lya answers in the resident's language",
          "Work orders and notices shown to staff in English",
          "Original text kept alongside the translation",
          "Replies to the resident go back in their language",
        ]}
      >
        <MockFrame title="Work order · Unit 308">
          <div className="space-y-3 text-sm">
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <p className="text-xs text-zinc-500">Resident wrote (Portuguese)</p>
              <p className="mt-1">A lava-louças para no meio do ciclo e mostra E24.</p>
            </div>
            <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3">
              <p className="text-xs text-zinc-500">Manager sees</p>
              <p className="mt-1 font-medium">Dishwasher stops mid-cycle, error E24</p>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="AI Triage · Call audit"
        title="Every call on record, for the morning after."
        description="Calls to the building line are transcribed and summarised. Head Office can read the transcript, replay the briefing and see how each report was sorted."
        bullets={[
          "Transcript and spoken briefing for every call",
          "How each report was classified",
          "Acknowledgment and escalation times",
          "Lives in Head Office Triage & Call Audit",
        ]}
      >
        <MockFrame title="Head Office · Triage & Call Audit">
          <div className="space-y-2 text-sm">
            {[
              ["11:42 PM", "Water leak · 1103", "Emergency"],
              ["9:15 PM", "Outlet · 604", "Check first"],
              ["6:03 PM", "Dishwasher · 308", "Work order"],
            ].map(([time, what, how]) => (
              <div key={time} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
                <span className="metric text-xs text-zinc-500">{time}</span>
                <span className="truncate">{what}</span>
                <span className="text-xs font-medium text-zinc-600">{how}</span>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner
        title="See AI Triage on a live building."
        subtitle="Report an emergency, try a request that gets a quick check first, and watch the alert land in Manager OS."
      />
    </>
  );
}
