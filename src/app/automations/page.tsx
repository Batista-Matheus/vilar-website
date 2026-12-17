import type { Metadata } from "next";
import Link from "next/link";
import { LyaOrb } from "@/components/brand/lya-orb";
import { TranslationDemo } from "@/components/automations/translation-demo";
import { AutomationsPipelineVisual } from "@/components/heroes/automations-pipeline";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  alternates: {canonical:"/automations"},
  title: "Lya Pro | Autonomous repair coordination",
  description:
    "Lya Pro calls approved vendors, books visits, monitors deadlines and follows up until the resident confirms the repair.",
};

export default function AutomationsPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Lya Pro ]"
        title="Let Lya book the repair."
        description="Lya Pro checks your spending limit and contacts approved vendors. Residents choose a time in the included Resident App. You review quotes over the limit."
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

      <section className="border-b border-zinc-200/70 py-16 md:py-24">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 md:flex-row md:items-center lg:px-8">
          <LyaOrb size={120} className="shrink-0" />
          <div className="max-w-2xl">
            <p className="tech-label mb-2 text-brand-text">Ask Lya</p>
            <h2 className="font-display text-3xl font-semibold tracking-display leading-monument text-obsidian md:text-4xl">
              If the fix fails, Lya reopens the ticket.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              If a resident says the problem persists, Lya keeps the repair history together. If the resident does not reply, she follows up and flags the open case for your team.
            </p>
            <Link
              href="/ask-lya"
              className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-brand-text hover:underline"
            >
              Meet Lya →
            </Link>
          </div>
        </div>
      </section>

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
        subtitle="See how Lya handles an unanswered request, a second quote and a follow-up with a resident."
      />
    </>
  );
}
