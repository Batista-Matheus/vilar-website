import type { Metadata } from "next";
import { TranslationDemo } from "@/components/automations/translation-demo";
import { AutomationsPipelineVisual } from "@/components/heroes/automations-pipeline";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  title: "AI & Automations",
  description:
    "AI Triage on the building phone line, Ask Vilar shift briefings, Outlook inbox drafts, a House Rules concierge, noise complaints with courtesy notices and resident translation — with an AI Switch.",
};

export default function AutomationsPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Automations ]"
        title="AI that does the first pass. People make the call."
        description="Vilar reads the calls, emails and requests a building gets, drafts the next step, and waits for a person to approve it. One switch turns it all off."
        visual={<AutomationsPipelineVisual />}
      />

      <section className="border-b border-zinc-200/70 bg-zinc-surface py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="tech-label mb-2 text-brand-text">
              Try it · Resident translation
            </p>
            <h2 className="text-3xl font-semibold font-display tracking-display leading-monument text-obsidian md:text-4xl">
              Residents type naturally. Managers get clean English.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              Click PT, ES, AR, or ZH — or type a quick phrase — and watch the
              English manager ticket plus translated resident reply update live.
            </p>
          </div>
          <TranslationDemo />
        </div>
      </section>

      <FeatureBlock
        eyebrow="AI Triage"
        title="The building phone line, answered 24/7."
        description="Calls to the building line are triaged by AI: routine issues get troubleshooting help and a work order, emergencies get a warm transfer to a person — and every call is logged."
        bullets={[
          "Emergency 24/7, routine and Zero-Touch queues",
          "Warm transfer to on-call staff for emergencies",
          "Critical alert audit for every escalation",
          "Resident messages translated into English with the original kept",
        ]}
      >
        <MockFrame title="AI Triage · Building phone line">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-500">Live call</p>
                <p className="font-semibold tracking-tight">Flooding · Unit 112</p>
              </div>
              <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-medium text-rose-700 ring-1 ring-inset ring-rose-200">
                Emergency
              </span>
            </div>
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface p-4">
              <p className="text-xs text-zinc-500">Warm transfer</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-200">
                <div className="h-full w-2/3 rounded-full bg-brand" />
              </div>
              <p className="metric mt-2 text-xs text-zinc-500">Connecting on-call manager…</p>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <span className="text-sm">AI Switch</span>
              <span
                aria-label="AI Switch on"
                className="relative h-8 w-14 shrink-0 rounded-full border border-black/[0.06] bg-brand"
              >
                <span className="absolute right-1 top-1 size-5 rounded-full bg-[#FAFAFA] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35)]" />
              </span>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="Ask Vilar"
        title="A shift briefing written from live building data."
        description="Ask Vilar knows the building it is looking at. It opens the shift with what needs attention first and answers follow-up questions about the same data."
        bullets={[
          "Emergencies and open priority work",
          "Vendor arrivals and COI status",
          "24-hour notices and Form N9 move-outs",
          "Turnovers and Fire Code items due",
        ]}
      >
        <MockFrame title="Ask Vilar · Shift briefing">
          <div className="space-y-2 text-sm">
            {[
              ["1", "Unit 604 · kitchen leak — priority work order open"],
              ["2", "No vendor visits today · all COIs valid"],
              ["3", "No entry notices due in the next 48h"],
              ["4", "8 Fire Code checks due this period"],
            ].map(([n, text]) => (
              <div
                key={n}
                className="flex gap-3 rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <span className="font-mono text-xs text-brand-text">{n}</span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="Inbox & Outlook"
        title="Emails sorted into drafts you approve."
        description="Connect the building’s Outlook inbox and Vilar sorts what comes in — vendor ETAs, move-out notices, inspection requests — into ready-to-review drafts. Switch to manual-only at any time."
        bullets={[
          "Approvals, notices, vendors and vendor ETAs",
          "Draft reply or appointment prepared for each item",
          "Unit appointments that generate the entry notice",
          "Automation log of every switch to manual",
        ]}
      >
        <MockFrame title="Priority Inbox · Draft ready">
          <div className="space-y-2">
            {[
              ["Vendor ETA", "Forest City Mechanical arriving 10:30 AM"],
              ["Form N9 Move-Out", "Check the date before booking the elevator"],
              ["Fire Prevention Inspection", "Inspector asking for a date"],
            ].map(([title, meta]) => (
              <div
                key={title}
                className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{title}</p>
                  <p className="truncate text-xs text-zinc-500">{meta}</p>
                </div>
                <span className="shrink-0 rounded-full bg-brand-tint px-2.5 py-1 text-[10px] font-medium text-brand-text">
                  Review draft
                </span>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="Building Rules"
        title="Answers from this building’s rules, not the internet."
        description="Head Office publishes each building’s rules once. Managers see them read-only, and Ask Vilar answers residents from that same text."
        bullets={[
          "Rules managed by Head Office, read-only for managers",
          "Synced with the Ask Vilar knowledge base",
          "Quiet hours, pets, balconies, parking and more",
          "Ambiguous questions escalate to the manager",
        ]}
      >
        <MockFrame title="Ask Vilar · Building Rules">
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <p className="text-xs text-zinc-500">Resident</p>
              <p className="mt-1 text-sm">Can I use a charcoal barbecue on my balcony?</p>
            </div>
            <div className="rounded-2xl border border-brand/30 bg-brand-tint px-4 py-3">
              <p className="text-xs text-brand-text">Building Rules · Balconies & Amenities</p>
              <p className="mt-1 text-sm text-obsidian">
                Only electric or natural-gas barbecues listed in the house rules
                are allowed. Open flames and charcoal are not permitted.
              </p>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="Quiet Hours"
        title="Noise complaints, handled without a confrontation."
        description="A resident reports noise from the app. Vilar checks it against the building’s quiet hours and the unit’s history, then sends the neighbour a friendly courtesy notice — no names, no knock on the door."
        bullets={[
          "Residents report noise from the Resident App",
          "AI checks the report against quiet hours and past reports",
          "Friendly courtesy notice sent to the unit causing the noise",
          "Repeat reports merged — at most one reminder per unit in 24 hours",
          "Repeated cases build the noise log for an N5, if it comes to that",
        ]}
      >
        <MockFrame title="Quiet Hours · Noise report">
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <p className="text-xs text-zinc-500">Unit 804 · 11:42 PM</p>
              <p className="mt-1 text-sm">Loud music from the unit above since 11 PM.</p>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">AI check · Unit 904</p>
                <p className="truncate text-xs text-zinc-500">
                  Inside quiet hours · first report in 30 days
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-lime-500/10 px-2.5 py-1 text-[10px] font-medium text-lime-800 ring-1 ring-inset ring-lime-600/20">
                Courtesy notice
              </span>
            </div>
            <div className="rounded-2xl border border-brand/30 bg-brand-tint px-4 py-3">
              <p className="text-xs text-brand-text">Sent to Unit 904</p>
              <p className="mt-1 text-sm text-obsidian">
                Hi neighbour — a friendly reminder that quiet hours run from
                10 PM to 7 AM. Thanks for keeping the volume down tonight.
              </p>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner
        title="Automate the busywork. Keep the judgment."
        subtitle="See AI Triage, Ask Vilar and the Outlook inbox running on a live building."
      />
    </>
  );
}
