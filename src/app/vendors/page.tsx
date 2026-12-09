import type { Metadata } from "next";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { FeatureBlock, MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  title: "Vendors & Contractors",
  description:
    "Keep uninsured contractors out of the building, send jobs as a link, record who was on site and when, and check every invoice against it.",
};

function VendorGateVisual() {
  return (
    <MockFrame title="Manager OS · Vendor gate" dark>
      <div className="space-y-2">
        {[
          ["Forest City Mechanical", "HVAC", "Cleared", "ok"],
          ["Brightline Electric", "Electrical", "COI expires in 5 days", "warn"],
          ["Northshore Plumbing", "Plumbing", "WSIB expired · Blocked", "bad"],
        ].map(([name, trade, status, tone]) => (
          <div key={name} className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
            <span className="min-w-0">
              <span className="block truncate text-sm text-[#FAFAFA]">{name}</span>
              <span className="text-xs text-zinc-500">{trade}</span>
            </span>
            <span
              className={
                tone === "ok"
                  ? "shrink-0 rounded-full bg-[#84CC16]/10 px-2.5 py-1 text-[11px] text-[#84CC16] ring-1 ring-inset ring-[#84CC16]/30"
                  : tone === "warn"
                    ? "shrink-0 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-300 ring-1 ring-inset ring-amber-500/30"
                    : "shrink-0 rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-300 ring-1 ring-inset ring-rose-500/30"
              }
            >
              {status}
            </span>
          </div>
        ))}
      </div>
    </MockFrame>
  );
}

export default function VendorsPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Vendors & Contractors ]"
        title="The right contractor, on site, billed for the hours they worked."
        description="Contractors are where risk and cost leak out of a building: lapsed insurance, lost keys, invoices for hours nobody saw. Vendors & Contractors checks them before they're sent, records when they're on site and puts both next to the invoice."
        visual={<VendorGateVisual />}
      />

      <FeatureBlock
        eyebrow="Vendors · The gate"
        title="No valid insurance or WSIB, no job."
        description="Each vendor's certificate of insurance and WSIB clearance are kept with their expiry dates. A vendor with either one missing or expired can't be dispatched, and the team gets a warning a week before anything lapses."
        bullets={[
          "Certificate of insurance and WSIB clearance on file, with expiry dates",
          "Missing or expired documents block dispatch",
          "Warning when a document expires within 7 days",
          "Ratings after each job, by service",
        ]}
      >
        <MockFrame title="Dispatch · Northshore Plumbing">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            WSIB clearance for Northshore Plumbing is expired. Upload a current certificate to dispatch.
          </div>
          <div className="mt-3 rounded-xl border border-zinc-200/70 bg-zinc-surface px-4 py-3 text-center text-sm text-zinc-400">
            Dispatch unavailable
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        reverse
        eyebrow="Vendors · Job links"
        title="Send the job, not a login."
        description="Vendors get a link that opens one job: what to do, where, and when. They finish it from their phone with photos. No account, no password, and the link stops working after seven days."
        bullets={[
          "One link per job, nothing else visible",
          "Expires after seven days",
          "Completion from the vendor's phone, with photos",
          "Status updates straight into Manager OS",
        ]}
      >
        <MockFrame title="Vendor link · Turnover clean">
          <div className="space-y-2 text-sm">
            {[
              ["Job", "Turnover clean · Unit 906"],
              ["When", "Thu, 9:00 AM – 1:00 PM"],
              ["Access", "Key at the management office"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
                <span className="text-zinc-500">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
            <div className="rounded-xl bg-brand px-4 py-3 text-center font-medium text-obsidian">Mark job complete</div>
          </div>
        </MockFrame>
      </FeatureBlock>

      <FeatureBlock
        eyebrow="Vendors · Check-in and invoice audit"
        title="Billed four hours? Here's when they arrived and left."
        description="Contractors check in and out at the office, along with any key they sign for. Head Office compares each invoice's hours with those times, so a padded bill shows up before it's paid."
        bullets={[
          "Check-in and check-out times for every visit",
          "Keys signed out and returned, by contractor",
          "Invoice hours compared with time on site",
          "Contractor quotes approved by Head Office before dispatch",
        ]}
      >
        <MockFrame title="Head Office · Invoice auditor">
          <div className="space-y-2 text-sm">
            {[
              ["Apex Mechanical · INV-2291", "Billed 4.0 h", "On site 2.5 h", "bad"],
              ["Forest City · INV-1187", "Billed 1.5 h", "On site 1.5 h", "ok"],
            ].map(([who, billed, onsite, tone]) => (
              <div key={who} className="rounded-2xl border border-zinc-200/70 bg-zinc-surface px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate font-medium">{who}</span>
                  <span
                    className={
                      tone === "ok"
                        ? "shrink-0 rounded-full bg-brand-tint px-2.5 py-1 text-xs font-medium text-brand-text"
                        : "shrink-0 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
                    }
                  >
                    {tone === "ok" ? "Matches" : "Review"}
                  </span>
                </div>
                <p className="metric mt-1 text-xs text-zinc-500">
                  {billed} · {onsite}
                </p>
              </div>
            ))}
          </div>
        </MockFrame>
      </FeatureBlock>

      <ConversionBanner
        title="See Vendors & Contractors on a live building."
        subtitle="Try to dispatch a vendor with expired WSIB, send a job link and check an invoice against time on site."
      />
    </>
  );
}
