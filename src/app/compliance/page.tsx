import type { Metadata } from "next";
import { ComplianceFormGrid } from "@/components/compliance/form-grid";
import { ComplianceStatusVisual } from "@/components/heroes/compliance-status";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  alternates: {canonical:"/compliance"},
  title: "Ontario & Canadian Compliance",
  description:
    "LTB forms N1, N5, N9, 24-hour Notice of Entry, digital move-in reports, and Fire Code, TSSA and AODA inspection cycles.",
};

export default function CompliancePage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Compliance ]"
        title="Ontario inspections and notices."
        description="Ontario Landlord and Tenant Board forms, RTA entry notices, digital move-in inspections, and Fire Code, TSSA and AODA inspection cycles — with an audit trail for each."
        visual={<ComplianceStatusVisual />}
      />

      <ComplianceFormGrid />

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

      <ConversionBanner
        title="Compliance without the spreadsheet sprawl."
        subtitle="Pilot with your Ontario forms, Quiet Hours logs, and fire records on day one."
      />
    </>
  );
}
