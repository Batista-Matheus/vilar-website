import { SalesGuide } from "@/components/growth/sales-guide";
import type { Metadata } from "next";
import { LyaOrb } from "@/components/brand/lya-orb";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  alternates: {canonical:"/ask-lya"},
  title: "Meet Lya, your AI employee",
  description:
    "Lya is Vilar’s AI employee for property management. She answers the building phone line 24/7, opens each shift with a briefing from live building data, and answers residents from the building's own rules.",
};

const principles = [
  ["Says she's AI", "Lya introduces herself as an AI assistant at the start of every conversation."],
  ["Knows one building", "She answers from that building's live data and rules, not from the internet."],
  ["Hands off emergencies", "Flooding, fire or safety issues go to on-call staff with a warm transfer."],
  ["Logs everything", "Every call, answer and escalation is recorded for the manager to review."],
  ["Escalates when unsure", "Ambiguous questions go to the manager instead of a guess."],
  ["Has an off switch", "The AI Switch turns Lya off for a building at any time."],
];

function LyaHeroVisual() {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-white/[0.08] bg-white/[0.02] px-6 py-10 md:py-12">
      <LyaOrb state="speaking" size={176} />
      <p className="mt-8 font-semibold tracking-tight">Lya · Vilar</p>
      <p className="mt-1 text-xs text-zinc-300">AI-generated voice</p>
      <audio aria-label="Hear Lya’s greeting" className="mt-5 w-full max-w-xs" controls preload="none" src="/lya-audio/hello.mp3" />
      <p className="mt-6 max-w-xs text-center text-sm leading-relaxed text-[#A1A1AA]">
        “Hi, this is Lya, Vilar’s AI assistant for your building. What’s going
        on in your unit?”
      </p>
    </div>
  );
}

export default function AskLyaPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Ask Lya ]"
        title="An AI employee for every shift."
        description="Lya answers calls 24/7, handles multilingual requests by SMS and email, and opens maintenance tickets. Connect a compatible PMS during setup. With Lya Pro, she can also book visits and follow up with residents."
        visual={<LyaHeroVisual />}
      />

      <FeatureBlock
        eyebrow="Ask Lya · Phone line"
        title="What happens after the call?"
        description="Each call leaves a record of the issue, its priority and the person responsible for the next step."
        bullets={[
          "Emergency 24/7, routine and Zero-Touch queues",
          "Warm transfer to on-call staff for emergencies",
          "Critical alert audit for every escalation",
          "Resident messages translated into English with the original kept",
        ]}
      >
        <MockFrame title="After-hours queue">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <LyaOrb state="listening" size={36} />
                <div>
                  <p className="text-xs text-zinc-500">Live call</p>
                  <p className="font-semibold tracking-tight">Flooding · Unit 112</p>
                </div>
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
        eyebrow="Manager view · Shift briefing"
        title="Start the shift with decisions."
        description="In Vilar OS, Needs you shows urgent issues and quotes above your limit. Track work in progress, review the last seven days of resolved repairs and open the history to see who made each decision."
        bullets={[
          "Emergencies and open priority work",
          "Vendor arrivals and COI status",
          "24-hour notices and Form N9 move-outs",
          "Turnovers and Fire Code items due",
        ]}
      >
        <MockFrame title="Today’s priorities">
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
        eyebrow="Resident view · Balcony rules"
        title="Answers from this building’s rules, not the internet."
        description="Head Office publishes each building’s rules once. Managers see them read-only, and Lya answers residents from that same text."
        bullets={[
          "Rules managed by Head Office, read-only for managers",
          "Synced with the Ask Lya knowledge base",
          "Quiet hours, pets, balconies, parking and more",
          "Ambiguous questions escalate to the manager",
        ]}
      >
        <MockFrame title="Sample conversation">
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <p className="text-xs text-zinc-500">Resident</p>
              <p className="mt-1 text-sm">Can I use a charcoal barbecue on my balcony?</p>
            </div>
            <div className="flex gap-3 rounded-2xl border border-brand/30 bg-brand-tint px-4 py-3">
              <LyaOrb size={28} className="mt-0.5 shrink-0 self-start" />
              <div>
                <p className="text-xs text-brand-text">Lya · Balconies & Amenities</p>
                <p className="mt-1 text-sm text-obsidian">
                  Only electric or natural-gas barbecues listed in the house
                  rules are allowed. Open flames and charcoal are not permitted.
                </p>
              </div>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <section className="border-b border-zinc-200/70 bg-zinc-surface py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="tech-label mb-2 text-brand-text">How Lya works</p>
            <h2 className="font-display text-3xl font-semibold tracking-display leading-monument text-obsidian md:text-4xl">
              Helpful by default. Never the final word.
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {principles.map(([title, body]) => (
              <div
                key={title}
                className="rounded-3xl border border-zinc-200/70 bg-white p-6"
              >
                <p className="font-semibold tracking-tight text-obsidian">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SalesGuide/>
      <ConversionBanner
        title="Hear how Lya handles a call."
        subtitle="See Lya answer the phone line, brief the shift and reply to residents in a short walkthrough."
      />
    </>
  );
}
