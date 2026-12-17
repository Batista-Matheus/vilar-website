import type { Metadata } from "next";
import { CircleCheck } from "lucide-react";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  alternates: {canonical:"/finance"},
  title: "Rent & Ledger",
  description:
    "Rent roll, payments, arrears and month end inside Vilar. Run it natively if you have no ERP, or keep your ERP and let Vilar stay read-only.",
};

const modes = [
  {
    label: "With your ERP",
    title: "Your ERP keeps the books.",
    body: "Larger operators keep rent and accounting where they are. Vilar reads balances, stays read-only and never posts an entry.",
    points: ["Ledger read-only in Vilar", "No double entry for your team", "Operations, AI and compliance run as usual"],
  },
  {
    label: "Native",
    title: "Vilar is the system of record.",
    body: "Smaller operators without an ERP run rent, payments and arrears in the same workspace as maintenance and leasing.",
    points: ["Rent posted every month", "Payments, charges and credits", "Arrears and collection rate live"],
  },
] as const;

const included = [
  "Rent roll per unit",
  "Append-only ledger",
  "Reversals with audit trail",
  "Monthly rent posting",
  "Payments & credits",
  "Late fees & extra charges",
  "Arrears tracking",
  "Collection rate",
  "QuickBooks CSV export",
  "Access scoped by building",
  "ERP or Native mode",
  "Data hosted in Canada",
];

const kpis = [
  ["Billed · December", "$493,275"],
  ["Collected", "$451,080"],
  ["Collection rate", "91%"],
  ["Arrears", "$55,560"],
] as const;

function HeroVisual() {
  return (
    <MockFrame title="Manager OS · Rent & Ledger" dark>
      <div className="grid grid-cols-2 gap-2">
        {kpis.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
            <p className="text-[11px] text-zinc-500">{label}</p>
            <p className="metric mt-1 text-lg font-semibold tracking-tight text-[#FAFAFA]">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {[
          ["Unit 1004", "$4,850.00", "2 months"],
          ["Unit 304", "$1,935.00", "1 month"],
          ["Unit 1804", "$2,535.00", "1 month"],
        ].map(([unit, amount, age]) => (
          <div
            key={unit}
            className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-sm"
          >
            <span className="text-[#FAFAFA]">{unit}</span>
            <span className="flex items-center gap-2">
              <span className="metric text-[#A1A1AA]">{age}</span>
              <span
                className={
                  age === "2 months"
                    ? "rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 ring-1 ring-inset ring-rose-500/30"
                    : "rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 ring-1 ring-inset ring-amber-500/30"
                }
              >
                {amount}
              </span>
            </span>
          </div>
        ))}
      </div>
    </MockFrame>
  );
}

function Modes() {
  return (
    <section className="border-b border-zinc-200/70 bg-zinc-surface py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="tech-label mb-2 text-brand-text">Two finance modes</p>
          <h2 className="font-display text-3xl font-semibold tracking-display leading-monument text-obsidian md:text-4xl">
            Keep your ERP, or run without one.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-600">
            Finance mode is set per organization. Switching it changes what Vilar is
            allowed to write — never the operations your team already relies on.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {modes.map((mode) => (
            <Reveal key={mode.label} variant="rise">
              <div className="h-full rounded-3xl border border-zinc-200/70 bg-white p-6 md:p-8">
                <p className="tech-label text-brand-text">{mode.label}</p>
                <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-obsidian">
                  {mode.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">{mode.body}</p>
                <ul className="mt-5 space-y-2.5">
                  {mode.points.map((point) => (
                    <li key={point} className="flex gap-3 text-sm text-zinc-700">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Included() {
  return (
    <section className="border-b border-zinc-200/70 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal variant="rise">
          <div className="relative overflow-hidden rounded-[28px] border border-white/[0.06] bg-obsidian px-6 py-10 text-[#FAFAFA] md:px-12 md:py-14">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_60%_at_30%_0%,rgba(132,204,22,0.18),transparent_60%)]" />
            <div className="relative">
              <h2 className="max-w-2xl font-display text-3xl font-semibold tracking-display leading-monument md:text-4xl">
                A complete rent system inside your building OS.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A1A1AA] md:text-lg">
                Rent, payments and arrears sit next to work orders, turnovers and
                leasing — one workspace instead of another tool to juggle.
              </p>
              <ul className="mt-8 flex flex-wrap gap-2.5">
                {included.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium md:px-5 md:py-3 md:text-base"
                  >
                    <CircleCheck className="size-[18px] shrink-0 text-[#84CC16]" strokeWidth={1.75} />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="tech-label mt-8 text-[#A1A1AA]">
                Coming next · automatic PAD collection · bank reconciliation · owner statements
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function FinancePage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Rent & Ledger ]"
        title="Rent and repairs in one place."
        description="For operators without an ERP, Vilar keeps the rent roll, records every payment and shows who owes what. Already on an ERP? Keep it — Vilar stays read-only."
        visual={<HeroVisual />}
      />

      <Modes />

      <FeatureBlock
        eyebrow="Rent & Ledger · Unit ledger"
        title="A ledger nobody can quietly edit."
        description="Every charge, payment and credit is a permanent entry with a running balance. A mistake is fixed with a reversal, so the history always shows what happened and who did it."
        bullets={[
          "Running balance per unit",
          "Reversals instead of edits — each entry reversed once",
          "Every change written to the audit log",
          "Staff only see the buildings they manage",
        ]}
      >
        <MockFrame title="Rent & Ledger · Unit 604">
          <div className="space-y-2 text-sm">
            {[
              ["Dec 1", "Rent December 2026", "$2,100.00", "$2,100.00", ""],
              ["Dec 3", "Interac e-Transfer · REF 8812", "−$2,100.00", "$0.00", ""],
              ["Dec 5", "Late fee", "$50.00", "$50.00", "reversed"],
              ["Dec 5", "Reversal · Late fee", "−$50.00", "$0.00", "reversal"],
            ].map(([date, memo, amount, balance, tag]) => (
              <div
                key={date + memo}
                className="grid grid-cols-[3rem_1fr_auto] items-center gap-3 rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <span className="metric text-xs text-zinc-500">{date}</span>
                <span className="min-w-0">
                  <span className="block truncate">{memo}</span>
                  {tag ? (
                    <span className="mt-0.5 block text-[11px] text-amber-700">
                      {tag === "reversal" ? "Reversal" : "Reversed"}
                    </span>
                  ) : null}
                </span>
                <span className="text-right">
                  <span className="metric block">{amount}</span>
                  <span className="metric block text-[11px] text-zinc-500">{balance}</span>
                </span>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="Rent & Ledger · Collections"
        title="See who owes what before the 5th."
        description="Payments are recorded the way residents actually pay. Arrears and the collection rate update as soon as an entry is posted, so follow-up starts early."
        bullets={[
          "Pre-authorized debit, Interac e-Transfer, cheque or cash",
          "Late fees, parking, locker and utility charges",
          "Credits with a required reason",
          "Arrears list sorted by balance owing",
        ]}
      >
        <MockFrame title="Rent & Ledger · Record payment">
          <div className="space-y-3">
            {[
              ["Unit", "1004"],
              ["Amount", "$2,425.00"],
              ["Method", "Interac e-Transfer"],
              ["Reference", "REF 9041"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3 text-sm"
              >
                <span className="text-zinc-500">{label}</span>
                <span className="metric font-medium">{value}</span>
              </div>
            ))}
            <div className="rounded-xl bg-brand px-4 py-3 text-center text-sm font-medium text-obsidian">
              Record payment
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="Rent & Ledger · Month end"
        title="Month end without a spreadsheet."
        description="Post the month’s rent for every active lease in one step — Vilar never charges the same month twice — and hand your accountant a clean export."
        bullets={[
          "One-click rent posting for every active lease",
          "Duplicate months blocked automatically",
          "CSV export ready for QuickBooks",
          "Billed, collected and arrears for the month at a glance",
        ]}
      >
        <MockFrame title="Posting history · Sample building">
          <div className="space-y-3">
            <div className="rounded-2xl border border-brand/30 bg-brand-tint px-4 py-3">
              <p className="text-xs text-brand-text">January 2027</p>
              <p className="mt-1 text-sm text-obsidian">Rent posted for 220 leases.</p>
            </div>
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <p className="text-xs text-zinc-500">Post again</p>
              <p className="mt-1 text-sm">Rent for January 2027 was already posted.</p>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm">
              <span>vilar-ledger-2027-01.csv</span>
              <span className="text-xs text-zinc-500">QuickBooks</span>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <Included />

      <ConversionBanner
        title="See Rent & Ledger in a walkthrough."
        subtitle="A short walkthrough of rent posting, payments and arrears in Manager OS — in Native or ERP mode."
      />
    </>
  );
}
