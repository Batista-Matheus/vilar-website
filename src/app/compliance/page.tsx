import type { Metadata } from "next";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  title: "Ontario & Canadian Compliance | Vilar",
  description:
    "LTB forms N1, N5, N9, 24h Notice of Entry, digital move-in reports, Fire/AODA tracking, HST/GST/PST, and offline mechanical queues.",
};

const forms = [
  {
    code: "24h",
    title: "Notice of Entry",
    copy: "Eligible calendar appointments prepare a 24-hour Notice of Entry with delivery and acknowledgment history.",
  },
  {
    code: "N1",
    title: "Form N1",
    copy: "Rent increase workflows with printable Ontario letterhead and audit-ready timestamps.",
  },
  {
    code: "N5",
    title: "Form N5",
    copy: "Linked to Quiet Hours logs — draft noise details for review on the official N5.",
  },
  {
    code: "N9",
    title: "Form N9",
    copy: "Move-out workflow from tenant notice through elevator slot and deposit reconciliation.",
  },
];

export default function CompliancePage() {
  return (
    <>
      <PageHero
        eyebrow="Ontario Compliance"
        title="LTB paperwork that keeps pace with the building."
        description="Ontario Landlord and Tenant Board forms, digital move-in inspections, Fire Safety & AODA tracking, Canadian tax rules, and offline mechanical room queues — built for Canadian operators."
      />

      <section className="border-b border-zinc-200/70 bg-white py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight text-obsidian md:text-4xl">
              Ontario LTB forms, linked to live operations.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              Notices pull from calendar appointments, Quiet Hours evidence, and
              move-out checklists — so drafts are ready in seconds, not rebuilt
              from email threads.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {forms.map((form) => (
              <article
                key={form.code}
                className="rounded-3xl border border-zinc-200/70 bg-zinc-surface p-6"
              >
                <span className="inline-flex rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-obsidian">
                  {form.code}
                </span>
                <h3 className="mt-4 text-xl font-semibold tracking-tight text-obsidian">
                  {form.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {form.copy}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FeatureBlock
        eyebrow="Move-In Inspections"
        title="Digital reports with dual signatures."
        description="Capture condition with photos, AI vision assists grading, and both parties sign on-device before the unit goes lease-ready."
        bullets={[
          "Room-by-room checklist with photo evidence",
          "Dual signatures with timestamps",
          "Printable Move-In report for the resident file",
          "Defects can open Work Orders automatically",
        ]}
      >
        <MockFrame title="Move-In Inspection · Unit 604">
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <span className="text-sm font-medium">Kitchen</span>
              <span className="text-xs text-brand-text">Signed</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
              <span className="text-sm font-medium">Bathroom</span>
              <span className="text-xs text-amber-700">1 defect → WO</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl border border-dashed border-zinc-300 p-4 text-center text-xs text-zinc-500">
                Resident signature
              </div>
              <div className="rounded-2xl border border-dashed border-zinc-300 p-4 text-center text-xs text-zinc-500">
                Manager signature
              </div>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="Fire Safety & AODA"
        title="Inspections that export as proof."
        description="Fire checklists cover listed demo equipment with links to O. Reg. 213/07. AODA and corrective-action sign-offs include timestamps for auditors."
        bullets={[
          "Fire Code Audit with PDF/CSV export",
          "Inspector and corrective-action sign-offs",
          "Emergency power / generator log hooks",
          "AODA accessibility tracking for common areas",
        ]}
      >
        <MockFrame title="Fire & AODA Compliance">
          <div className="space-y-2">
            {[
              ["Sprinkler visual", "Pass", "ready"],
              ["Exit lighting", "Pass", "ready"],
              ["Generator weekly", "Due", "warn"],
              ["AODA lobby path", "Logged", "soft"],
            ].map(([item, status, tone]) => (
              <div
                key={item}
                className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3 text-sm"
              >
                <span className="font-medium">{item}</span>
                <span
                  className={
                    tone === "ready"
                      ? "text-brand-text"
                      : tone === "warn"
                        ? "text-amber-700"
                        : "text-zinc-500"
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
        eyebrow="Canadian Tax & Offline"
        title="HST/GST/PST, PAD, and mechanical rooms without Wi‑Fi."
        description="Amenity pricing and deposits follow Canadian tax rules. Offline queues capture garage and elevator work until connectivity returns."
        bullets={[
          "HST/GST/PST-aware amenity and deposit math",
          "PAD settlement states in the booking demo",
          "Canadian billing for the 30-day pilot",
          "Offline mechanical room queue with later sync",
        ]}
      >
        <MockFrame title="Offline Mechanical Queue" dark>
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-800 bg-elevated p-4">
              <p className="text-xs text-zinc-500">Connectivity</p>
              <p className="mt-1 font-semibold text-amber-300">Offline · Garage L2</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 p-4 text-sm">
              <p className="font-medium">Elevator #2 · sensor fault</p>
              <p className="mt-1 text-xs text-zinc-400">
                Queued locally · will sync when online
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 p-4 text-sm">
              <p className="font-medium">HST on Guest Suite</p>
              <p className="metric mt-1 text-brand">$125 + 13% = $141.25</p>
            </div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner
        title="Compliance without the spreadsheet sprawl."
        subtitle="Pilot with your Ontario forms, Quiet Hours logs, and fire records on day one."
      />
    </>
  );
}
