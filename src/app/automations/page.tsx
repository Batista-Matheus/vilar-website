import type { Metadata } from "next";
import { TranslationDemo } from "@/components/automations/translation-demo";
import { AutomationsPipelineVisual } from "@/components/heroes/automations-pipeline";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  title: "AI & Automations",
  description:
    "House Rules Concierge, Zero-Touch analytics, certificate chase, vendor gates, multilingual triage, AI Central Call with Kill Switch, and CSV or ERP onboarding.",
};

export default function AutomationsPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Automations ]"
        title="Automation that runs the building — not a chatbot demo."
        description="House Rules Concierge, Zero-Touch analytics, certificate chase, vendor gates, and multilingual triage — with a Kill Switch and humans always in control. Hosted in ca-central-1."
        visual={<AutomationsPipelineVisual />}
      />

      <section className="border-b border-zinc-200/70 bg-zinc-surface py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="mb-2 text-sm font-medium text-brand-text">
              Hands-on mini-demo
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
        eyebrow="08 · Building Rules AI Concierge"
        title="Instant answers from that building’s House Rules."
        description="Residents ask about quiet hours, pets, or amenity deposits — the Concierge answers from the property’s own House Rules, not a generic script."
        bullets={[
          "Grounded on per-building House Rules documents",
          "Instant Q&A in the Resident App and portal",
          "Escalates to Manager OS when policy is ambiguous",
          "Audit log of answers for Head Office review",
        ]}
      >
        <MockFrame title="Rules Concierge · Corvath Heights">
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <p className="text-xs text-zinc-500">Resident</p>
              <p className="mt-1 text-sm">Can I book the party room past 22:00?</p>
            </div>
            <div className="rounded-2xl border border-brand/30 bg-brand-tint px-4 py-3">
              <p className="text-xs text-brand-text">Concierge · House Rules §4.2</p>
              <p className="mt-1 text-sm text-obsidian">
                Party Room bookings end at 22:00. Quiet hours start at 23:00
                building-wide. Deposit refunds after inspection.
              </p>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="09 · Portfolio Analytics"
        title="Zero-Touch Resolution Rate and anomaly detection."
        description="See how much work closes without a human touch, where SLAs drift, and which sites are outliers — before the weekly digest."
        bullets={[
          "Zero-Touch Resolution Rate by building and portfolio",
          "Anomaly detection on volume, cost, and SLA drift",
          "Executive digest for Head Office Command",
          "Drill into Work Orders, turnovers, and compliance",
        ]}
      >
        <MockFrame title="Analytics · Portfolio">
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              {[
                ["Zero-Touch", "61%"],
                ["SLA met", "94%"],
                ["Anomalies", "2"],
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
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <p className="text-sm font-medium">Corvath Heights · WO spike</p>
              <p className="text-xs text-zinc-500">
                +38% HVAC tickets vs. 4-week baseline
              </p>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="Compliance & Vendor automation"
        title="Certificate chase and COI / WSIB gates that never sleep."
        description="Ontario Compliance Engine and Vendor Gate automations collect certificates, block expired documents, and keep Master Key audit rows flowing without a spreadsheet chase."
        bullets={[
          "Auto chase for Fire Code, TSSA, Backflow, extinguishers",
          "RTA/LTB notice packets prepared for Ontario workflows",
          "Expired COI or WSIB blocks vendor dispatch",
          "Master Key audit synced to Head Office",
        ]}
      >
        <MockFrame title="Automation · Gates">
          <div className="space-y-2">
            {[
              ["Extinguisher cert chase · Tower A", "compliance@vilar.ca", "→ Compliance"],
              ["COI expired · HVAC Co. blocked", "vendor-gate", "→ Vendor Gate"],
              ["Master F6 checkout · logged", "keys", "→ Audit"],
            ].map(([title, source, route]) => (
              <div
                key={title}
                className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{title}</p>
                    <p className="truncate text-xs text-zinc-500">{source}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-tint px-2.5 py-1 text-[10px] font-medium text-brand-text">
                    {route}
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
        description="After-hours phone workflows escalate with hold-to-acknowledge. Exactly one global AI Kill Switch lives in the header — never buried inside a module."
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
            <div className="rounded-2xl border border-white/[0.08] bg-elevated p-4">
              <p className="text-xs text-zinc-500">Hold to acknowledge</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full w-2/3 rounded-full bg-brand" />
              </div>
              <p className="metric mt-2 text-xs text-zinc-400">2.1s / 3.0s</p>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/[0.08] px-4 py-3">
              <span className="text-sm">AI Kill Switch</span>
              <span className="rounded-full bg-brand px-2.5 py-1 text-[10px] font-medium text-obsidian">
                Active
              </span>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="10 · 5-Minute CSV Onboarding"
        title="Standalone spreadsheet — or your ERP. Your choice."
        description="Import once from CSV and run the full OS, or keep a bi-directional sync with MRI, AppFolio, Entrata, and your GL. No lock-in either way."
        bullets={[
          "CSV/API import included in the 30-day pilot",
          "Optional bi-directional ERP sync (MRI, AppFolio, Entrata & GL)",
          "Stable record IDs for reconciliation",
          "Webhook sync posts versioned JSON to your relay",
        ]}
      >
        <MockFrame title="Onboarding · CSV or ERP">
          <div className="space-y-3">
            {[
              ["CSV Template", "Residents · Leases · WOs", "~5 min"],
              ["MRI · AppFolio · Entrata", "Last sync 4m ago when connected", "Optional"],
              ["GL Ledger", "ERP Ledger Synced · or CSV export", "Reconciled"],
            ].map(([title, meta, pill]) => (
              <div
                key={title}
                className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-xs text-zinc-500">{meta}</p>
                </div>
                <span className="rounded-full bg-lime-500/10 px-2.5 py-1 text-[10px] font-medium text-lime-800 ring-1 ring-inset ring-lime-600/20">
                  {pill}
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
