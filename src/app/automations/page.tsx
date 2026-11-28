import type { Metadata } from "next";
import { TranslationDemo } from "@/components/automations/translation-demo";
import { AutomationsPipelineVisual } from "@/components/heroes/automations-pipeline";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  title: "AI & Automations | Vilar",
  description:
    "Bidirectional resident translation, Outlook triage, AI Central Call with Kill Switch, and bi-directional ERP sync.",
};

export default function AutomationsPage() {
  return (
    <>
      <PageHero
        eyebrow="AI & Automations"
        title="Automation that respects how buildings actually run."
        description="Zero-friction translation, one central inbox, 24/7 voice triage with a Kill Switch, and ERP sync — with humans always in control."
        visual={<AutomationsPipelineVisual />}
      />

      <section className="border-b border-zinc-200/70 bg-zinc-surface py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="mb-2 text-sm font-medium text-brand-text">
              Hands-on mini-demo
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-obsidian md:text-4xl">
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
        eyebrow="Outlook & Email Triage"
        title="One building inbox. Automatic routing."
        description="A central mailbox classifies requests, N9 notices, and Expedibox alerts — then routes them into the right Manager OS workflow."
        bullets={[
          "Matched resident mail can open work orders automatically",
          "N9 move-out notices land in the leasing checklist",
          "Expedibox alerts create parcel queue events",
          "Vendor confirmations match sender + appointment code",
        ]}
      >
        <MockFrame title="Outlook & Automation">
          <div className="space-y-2">
            {[
              {
                from: "ana@resident.ca",
                subject: "Kitchen leak",
                route: "→ Work Order",
              },
              {
                from: "noreply@expedibox.com",
                subject: "Locker A-14 ready",
                route: "→ Parcels",
              },
              {
                from: "tenant@mail.com",
                subject: "Form N9 attached",
                route: "→ Leasing",
              },
            ].map((row) => (
              <div
                key={row.subject}
                className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{row.subject}</p>
                    <p className="truncate text-xs text-zinc-500">{row.from}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-tint px-2.5 py-1 text-[10px] font-medium text-brand-text">
                    {row.route}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="AI Central Call"
        title="24/7 voice triage with a Kill Switch."
        description="Train after-hours phone workflows with hold-to-acknowledge escalation. Exactly one global AI Kill Switch lives in the header — never buried inside a module."
        bullets={[
          "Critical reports take over Manager OS across the portfolio",
          "Hold acknowledgment for 3 seconds (pointer, Space, or Enter)",
          "Escalation after 45 seconds without acknowledgment",
          "Replayable text-to-speech briefing in Head Office audit",
        ]}
      >
        <MockFrame title="AI Central Call" dark>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-500">Live triage</p>
                <p className="font-semibold tracking-tight">Flooding · Unit 112</p>
              </div>
              <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-[10px] font-medium text-rose-300 ring-1 ring-inset ring-rose-500/30">
                Critical
              </span>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-elevated p-4">
              <p className="text-xs text-zinc-500">Hold to acknowledge</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full w-2/3 rounded-full bg-brand" />
              </div>
              <p className="metric mt-2 text-xs text-zinc-400">2.1s / 3.0s</p>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-zinc-800 px-4 py-3">
              <span className="text-sm">AI Kill Switch</span>
              <span className="rounded-full bg-brand px-2.5 py-1 text-[10px] font-medium text-obsidian">
                Active
              </span>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="ERP Sync"
        title="Import once. Reconcile continuously."
        description="Property-scoped connections for residents, lease dates, work orders, amenity fees, and fob deposit ledgers — with CSV templates and two-way webhook sync across major property ERPs."
        bullets={[
          "Bi-directional ERP Sync (Yardi, MRI, AppFolio, Entrata & GL)",
          "CSV/API import included in the 30-day pilot",
          "Stable record IDs for reconciliation",
          "Webhook sync posts versioned JSON to your relay",
        ]}
      >
        <MockFrame title="ERP Integrations & Sync">
          <div className="space-y-3">
            {[
              { name: "Yardi · MRI · AppFolio · Entrata", status: "Connected", detail: "Last sync 4m ago" },
              { name: "GL Ledger", status: "Reconciled", detail: "ERP Ledger Synced" },
              { name: "CSV Template", status: "v1", detail: "Residents · Leases · WOs" },
            ].map((row) => (
              <div
                key={row.name}
                className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">{row.name}</p>
                  <p className="text-xs text-zinc-500">{row.detail}</p>
                </div>
                <span className="rounded-full bg-lime-500/10 px-2.5 py-1 text-[10px] font-medium text-lime-800 ring-1 ring-inset ring-lime-600/20">
                  {row.status}
                </span>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner title="Automate the busywork. Keep the judgment." />
    </>
  );
}
