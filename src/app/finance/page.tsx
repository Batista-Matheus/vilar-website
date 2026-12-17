import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { MockFrame } from "@/components/shared/feature-block";

export const metadata: Metadata = {
  alternates: { canonical: "/finance", languages: { "en-CA": "/finance", "fr-CA": "/fr/finance" } },
  title: "Rent reminders and repayment proposals",
  description: "Lya sends private reminders in the Resident App and brings repayment proposals to the building manager for review.",
};

export default function FinancePage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Rent follow-up ]"
        title="A private reminder before rent is due."
        description="Lya reminds residents in the app three days before rent is due. If a payment is confirmed overdue, Lya follows up 24 hours later and brings any proposed date or instalment plan to the building manager."
        visual={
          <MockFrame title="Rent follow-up · Example" dark>
            <ol className="grid gap-3">
              {[
                ["Three days before", "The resident receives a private reminder."],
                ["After a confirmed delay", "The resident can report a payment or suggest a new date."],
                ["Manager review", "Management decides how to respond. Lya never collects funds or changes lease terms."],
              ].map(([stage, text]) => (
                <li key={stage} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <strong className="block text-sm text-[#b1f33d]">{stage}</strong>
                  <p className="mt-1 text-sm leading-relaxed text-white">{text}</p>
                </li>
              ))}
            </ol>
          </MockFrame>
        }
      />
      <ConversionBanner
        title="Try rent follow-up with your team."
        subtitle="Choose the residents and due dates to follow. Your existing accounting system keeps the financial records."
      />
    </>
  );
}
