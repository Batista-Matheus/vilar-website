import type { Metadata } from "next";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  title: "OpenLobby Access",
  description:
    "When a courier buzzes and the resident can't pick up, the parcel doesn't have to go back. OpenLobby lets couriers and guests in with a PIN the resident set up ahead of time.",
};

const steps = [
  {
    title: "The courier is at the intercom",
    body: "Instead of buzzing the unit and waiting for someone to answer, they pick what they're doing: one delivery, a bulk drop for several units, or a guest visit.",
  },
  {
    title: "They enter the resident's PIN",
    body: "A 4-digit delivery PIN the resident shared with the carrier, or a guest pass. For a bulk drop they first list the units, and the PIN has to belong to one of them.",
  },
  {
    title: "OpenLobby checks it",
    body: "The PIN must be active and inside the resident's auto-off window. Guest passes must be live and unused. Anything else is denied.",
  },
  {
    title: "The door opens, and it's on record",
    body: "The main door unlocks and the courier hears where to leave packages. The attempt, open or denied, lands in the Manager OS access log.",
  },
] as const;

function IntercomVisual() {
  return (
    <MockFrame title="Main entrance · Intercom" dark>
      <div className="grid grid-cols-3 gap-2">
        {[
          ["One delivery", true],
          ["Bulk delivery", false],
          ["Guest", false],
        ].map(([label, active]) => (
          <div
            key={String(label)}
            className={
              active
                ? "rounded-2xl border border-[#84CC16]/50 bg-[#84CC16]/10 px-3 py-3 text-center text-sm font-medium text-[#FAFAFA]"
                : "rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3 py-3 text-center text-sm text-[#A1A1AA]"
            }
          >
            {label}
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
        <p className="text-xs text-zinc-500">Enter the 4-digit delivery PIN</p>
        <div className="mt-3 flex gap-2">
          {["4", "8", "2", "6"].map((digit, i) => (
            <span
              key={i}
              className="metric flex h-12 flex-1 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-xl font-semibold text-[#FAFAFA]"
            >
              {digit}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-2xl border border-[#84CC16]/30 bg-[#84CC16]/10 px-4 py-3 text-sm">
        <span className="text-[#FAFAFA]">Main door open, thank you.</span>
        <span className="metric text-xs text-[#84CC16]">Unit 604</span>
      </div>
    </MockFrame>
  );
}

function HowItWorks() {
  return (
    <section className="border-b border-zinc-200/70 bg-zinc-surface py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="tech-label mb-2 text-brand-text">How a delivery gets in</p>
          <h2 className="font-display text-3xl font-semibold tracking-display leading-monument text-obsidian md:text-4xl">
            The resident doesn&apos;t have to pick up.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-600">
            Four steps at the front door, the same whether the resident is home, in a meeting or asleep.
          </p>
        </div>
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Reveal key={step.title} variant="rise">
              <li className="h-full rounded-3xl border border-zinc-200/70 bg-white p-6">
                <span className="metric flex size-8 items-center justify-center rounded-full bg-brand-tint text-sm font-semibold text-brand-text">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight text-obsidian">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{step.body}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

const logRows = [
  ["9:12 PM", "Single delivery", "604", true],
  ["8:47 PM", "Guest", "308", true],
  ["8:41 PM", "Bulk delivery", "308, 705, 1004", true],
  ["7:03 PM", "Single delivery", "—", false],
] as const;

export default function OpenLobbyPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // OpenLobby Access ]"
        title="Nobody home? The parcel still gets in."
        description="Couriers buzz the unit, and the resident is in a meeting, at the gym or asleep. The call goes unanswered and the parcel goes back to the depot. With OpenLobby the courier enters a PIN the resident set up ahead of time, and the door opens without anyone picking up."
        visual={<IntercomVisual />}
      />

      <HowItWorks />

      <FeatureBlock
        eyebrow="OpenLobby · Resident delivery PIN"
        title="The resident decides when their PIN works."
        description="Each unit has a personal 4-digit delivery PIN. Residents turn it on when they're expecting something and let it switch itself off, so a shared code doesn't stay open forever."
        bullets={[
          "Auto-off: 2 hours, today until 10 PM, or always active until blocked",
          "Regenerate the PIN anytime from the Resident App",
          "PIN stays masked on screen until the resident taps Show",
          "A blocked or expired PIN is denied at the door",
        ]}
      >
        <MockFrame title="Resident App · OpenLobby Access">
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3 text-sm">
              <span>Personal delivery PIN</span>
              <span className="rounded-full bg-brand-tint px-2.5 py-1 text-xs font-medium text-brand-text">Active</span>
            </div>
            <p className="px-1 text-xs text-zinc-500">Auto-off</p>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              {["2 hours", "Today until 10 PM", "Always active"].map((mode, i) => (
                <span
                  key={mode}
                  className={
                    i === 1
                      ? "rounded-xl border border-brand bg-brand-tint px-2 py-2.5 font-medium text-brand-text"
                      : "rounded-xl border border-zinc-200/70 bg-white px-2 py-2.5 text-zinc-600"
                  }
                >
                  {mode}
                </span>
              ))}
            </div>
            <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-600">
              Delivery access switches off tonight at 10:00 PM.
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="OpenLobby · Guest passes"
        title="A one-time code for a guest, gone after one use."
        description="Residents create a single-use guest pass in a tap and share it. It opens the main door once, for the next four hours, and then it's spent."
        bullets={[
          "Single use: the second try with the same code is denied",
          "Valid for 4 hours from the moment it's created",
          "Each code is unique across PINs, passes and tour codes",
          "Shows on the resident's home screen with its expiry time",
        ]}
      >
        <MockFrame title="Resident App · Guest pass">
          <div className="rounded-2xl bg-obsidian p-5 text-center text-white">
            <p className="text-xs text-zinc-400">1× guest pass</p>
            <p className="metric mt-1 text-4xl font-semibold tracking-tight text-brand">7319</p>
            <p className="mt-2 text-xs text-zinc-400">Single use · Expires 1:15 AM</p>
          </div>
          <div className="mt-3 rounded-xl bg-brand px-4 py-3 text-center text-sm font-medium text-obsidian">
            Share pass
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="OpenLobby · Bulk deliveries"
        title="One courier, ten parcels, one door opening."
        description="Carriers with packages for several units list them at the intercom and enter a PIN from one of those units. The door opens once and the courier is told where packages go."
        bullets={[
          "Courier enters two or more unit numbers, then a PIN from one of them",
          "A PIN that doesn't belong to the listed units is denied",
          "Packages go to the parcel room, or the courier leaves them at the resident's door",
          "Residents see waiting parcels on their home screen",
        ]}
      >
        <MockFrame title="Main entrance · Bulk delivery">
          <div className="space-y-3 text-sm">
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <p className="text-xs text-zinc-500">Units</p>
              <p className="metric mt-1 font-medium">308, 705, 1004</p>
            </div>
            <div className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <p className="text-xs text-zinc-500">PIN for one of these units</p>
              <p className="metric mt-1 font-medium tracking-[0.3em]">••••</p>
            </div>
            <div className="rounded-2xl border border-brand/30 bg-brand-tint px-4 py-3 text-obsidian">
              Door unlocked. Please leave the packages in the parcel room or at each resident's door.
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="OpenLobby · Self-guided tours"
        title="Prospects tour the model suite on their own."
        description="When a prospect books a self-guided tour and their ID is verified, they get an OpenLobby pass for the tour window. It opens each door on the route, in order, and nothing else."
        bullets={[
          "Route checked in order: lobby, tour-floor elevator, model suite",
          "Each checkpoint opens once",
          "Early, expired, revoked or occupied-unit access is refused",
          "Leasing sees the tour in Manager OS like any other booking",
        ]}
      >
        <MockFrame title="Manager OS · Tour pass · Unit 604">
          <div className="space-y-2 text-sm">
            {[
              ["Lobby", "2:01 PM", "Opened"],
              ["Tour-floor elevator", "2:03 PM", "Opened"],
              ["Model suite 604", "2:04 PM", "Opened"],
            ].map(([door, time, state]) => (
              <div
                key={door}
                className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <span>{door}</span>
                <span className="flex items-center gap-3">
                  <span className="metric text-xs text-zinc-500">{time}</span>
                  <span className="rounded-full bg-brand-tint px-2.5 py-1 text-xs font-medium text-brand-text">
                    {state}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="OpenLobby · Access log"
        title="Every attempt at the door, on one list."
        description="Opened or denied, each attempt is recorded with its type, units and time. Managers see it in Manager OS; Head Office tracks how many deliveries got in on the first try, month by month."
        bullets={[
          "Type, units, time and result for every attempt",
          "Denied codes are logged too, so misuse is visible",
          "Monthly delivery success rate in Head Office",
          "Access records stay in Canada with the rest of Vilar's data",
        ]}
      >
        <MockFrame title="Manager OS · Recent access">
          <div className="space-y-2 text-sm">
            {logRows.map(([time, type, units, ok]) => (
              <div
                key={time}
                className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3"
              >
                <span className="metric text-xs text-zinc-500">{time}</span>
                <span className="min-w-0">
                  <span className="block truncate">{type}</span>
                  <span className="metric block truncate text-xs text-zinc-500">Units {units}</span>
                </span>
                <span
                  className={
                    ok
                      ? "rounded-full bg-brand-tint px-2.5 py-1 text-xs font-medium text-brand-text"
                      : "rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
                  }
                >
                  {ok ? "Opened" : "Denied"}
                </span>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner
        title="See OpenLobby on a live building."
        subtitle="Try a courier PIN, a guest pass and a bulk delivery at the demo building's front door."
      />
    </>
  );
}
