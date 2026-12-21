import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  alternates: {canonical:"/privacy"},
  title: "Privacy Policy",
  description:
    "Privacy policy for Vilar Technologies Inc. — data controller vs. processor roles, Canadian storage, AI processing guarantees, and PIPEDA rights. Effective November 2026.",
};

const sections = [
  {
    number: "E", title: "Essentials and Ask Lya",
    body: <><p>If you use Ask Lya in Essentials, your question goes to OpenAI to identify the task or prepare an editable draft. Do not include personal details. The app calculates figures and fills in balances in your browser. It does not attach your rental records, messages or documents to the question. Usage limits use temporary counters.</p>
    <p>For separately configured phone reception, Twilio processes the call and spoken or keypad selection. When a caller requests a callback, the landlord can see the calling number, time and category. Essentials does not save audio or transcripts. The callback inbox is not an emergency service.</p></>
  },
  {
    number:"D", title:"Seven-day interactive demo",
    body:<><p>We use your contact and portfolio details to send a one-time link and register verified requests in our private CRM. Access uses essential session cookies and expires after seven days. Unverified requests are purged on the daily cleanup after 24 hours. Please use fictional data only.</p>
    <p>With your separate permission, we associate active time, visits, roles, tools, pricing visits, tour progress, language, simulated decisions, saved topics and pilot link clicks with your contact record. We can match a later pilot form by email. We do not collect messages for these metrics. Turn off collection in the demo. We clear these metrics on the daily cleanup 90 days after access ends. Contact support@vilar.ca to request access or deletion of your CRM details.</p>
    <p>In public Ask Lya, your browser may use its speech service. Vilar sends the question text and up to one previous question to OpenAI for an answer and AI-generated narration. This feature uses public product information and fictional examples. Do not share personal information or access codes. Questions are not added to the CRM. We limit usage with short-lived counts keyed to a daily hash of the network address.</p>
    <p>If you opt in, Vilar may send one follow-up after the demo. You can withdraw at any time using the unsubscribe link or by emailing support@vilar.ca.</p></>
  },
  {
    number: "1",
    title: "Scope & Data Controller vs. Processor Roles",
    body: (
      <>
        <p>
          This Privacy Policy applies to the Vilar property operations platform
          and related services provided by{" "}
          <strong className="font-semibold text-obsidian">
            Vilar Technologies Inc.
          </strong>{" "}
          (“Vilar”, “we”, “us”), an Ontario, Canada company.
        </p>
        <p>
          For operational building and resident data — including units, work
          orders, amenity reservations, and Vilar Access access control — the
          property administrator or owner (the{" "}
          <strong className="font-semibold text-obsidian">
            Property Operator
          </strong>
          ) acts as the{" "}
          <strong className="font-semibold text-obsidian">Data Controller</strong>
          . Vilar acts as the{" "}
          <strong className="font-semibold text-obsidian">Data Processor</strong>
          , processing that data solely under the Property Operator’s
          contractual instructions and applicable Canadian privacy law.
        </p>
        <p>
          Vilar is the controller for account and billing data we collect
          directly from Customer staff (for example Head Office and Building
          Manager login identities, subscription contacts, and support tickets
          about the platform itself).
        </p>
        <p>
          When you request a pilot, quote or meeting, we use the contact details,
          building size and preferences you provide to respond and follow up.
          The site counts selected page views and form openings without adding
          contact details to those events. Optional voice input may be processed
          by your browser’s speech service. Please omit resident information.
        </p>
      </>
    ),
  },
  {
    number: "2",
    title: "Categories of Data Processed",
    body: (
      <>
        <p>Depending on how the Customer configures Vilar, we may process:</p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <span className="font-medium text-obsidian">Staff account data</span>{" "}
            — names, work emails, roles (Head Office, Building Manager), and
            authentication metadata for portfolio and building users.
          </li>
          <li>
            <span className="font-medium text-obsidian">
              Unit & maintenance operations data
            </span>{" "}
            — unit identifiers, work orders, turnovers, notices, and related
            operational records entered by the Customer’s team.
          </li>
          <li>
            <span className="font-medium text-obsidian">
              Temporary visitor / delivery access logs (Vilar Access)
            </span>{" "}
            — QR credentials, PINs, visit windows, and entry events for
            temporary access workflows.
          </li>
          <li>
            <span className="font-medium text-obsidian">
              Translated communication records
            </span>{" "}
            — resident or staff messages processed for multilingual delivery
            within the building’s operational workflows.
          </li>
        </ul>
      </>
    ),
  },
  {
    number: "3",
    title: "AI Processing & Zero Model Training Guarantee",
    body: (
      <>
        <p>
          Certain features use automated or AI-assisted processing — including
          resident message triage, turnover inspection photo assistance, and
          voice routing — solely to execute the building’s operational workflow
          configured by the Customer.
        </p>
        <p>
          <strong className="font-semibold text-obsidian">
            Customer data is never used to train public or third-party models.
          </strong>{" "}
          Resident messages, inspection photos, and AI triage calls are
          processed only to deliver the contracted service for that Property
          Operator. Operators retain an AI Switch to pause automated
          resident triage or voice routing at any time.
        </p>
      </>
    ),
  },
  {
    number: "4",
    title: "Canadian Data Storage & Subprocessors",
    body: (
      <>
        <p>
          Primary application databases and operational files are stored on
          infrastructure hosted in Canada (
          <span className="font-medium text-obsidian">ca-central-1</span>,
          Montréal region). We engage only audited subprocessors required to
          operate the service, including:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Cloud infrastructure and database hosting (Canada-primary)</li>
          <li>Payment processing via Stripe</li>
          <li>Telecommunications / voice providers for optional Voice features</li>
        </ul>
        <p>
          Subprocessors process data under written terms consistent with this
          Policy and our Customer agreements. A current subprocessor list is
          available on request to{" "}
          <a
            href="mailto:privacy@vilar.ca"
            className="font-medium text-[#84CC16] underline-offset-2 hover:underline"
          >
            privacy@vilar.ca
          </a>
          .
        </p>
      </>
    ),
  },
  {
    number: "5",
    title: "Retention, Deletion & PIPEDA Rights",
    body: (
      <>
        <p>
          We retain Customer data for the life of the subscription and for a
          limited wind-down period afterward as needed for legal, accounting, or
          dispute purposes, then delete or return it according to the Customer
          agreement.
        </p>
        <p>
          Consistent with PIPEDA and our processor obligations, Property
          Operators (and, where applicable, individuals) may request:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Access to personal information under our control</li>
          <li>Correction of inaccurate records</li>
          <li>Full export of portfolio data held in Vilar</li>
          <li>
            Definitive deletion after contract termination, subject to lawful
            retention exceptions
          </li>
        </ul>
        <p>
          Submit privacy requests to{" "}
          <a
            href="mailto:privacy@vilar.ca"
            className="font-medium text-[#84CC16] underline-offset-2 hover:underline"
          >
            privacy@vilar.ca
          </a>
          . We respond within timelines required by applicable Canadian law.
        </p>
      </>
    ),
  },
] as const;

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Privacy ]"
        title="Privacy Policy"
        description="How Vilar Technologies Inc. processes property operations data as a Canadian Data Processor — Effective Date: November 2026 · Ontario, Canada."
      />

      <section className="bg-zinc-surface py-14 md:py-16">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 md:p-10">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
              Effective Date: November 2026
            </p>
            <p className="mt-2 text-sm text-zinc-600">
              Vilar Technologies Inc. · Ontario, Canada ·{" "}
              <a
                href="mailto:privacy@vilar.ca"
                className="font-medium text-[#84CC16] underline-offset-2 hover:underline"
              >
                privacy@vilar.ca
              </a>
            </p>

            <div className="mt-10 space-y-10">
              {sections.map((section) => (
                <article key={section.number} id={`section-${section.number}`}>
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-sm font-semibold text-[#84CC16]">
                      {section.number}.
                    </span>
                    <h2 className="text-xl font-semibold font-display tracking-tight text-obsidian">
                      {section.title}
                    </h2>
                  </div>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600 [&_strong]:text-obsidian">
                    {section.body}
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-12 border-t border-zinc-200 pt-6">
              <p className="text-xs leading-relaxed text-zinc-500">
                This policy is provided for Customers evaluating or using Vilar
                as a B2B property operations platform. It does not create rights
                beyond those in your Customer Agreement and applicable law.
                Example branding in product demos (Vexora Residential Group,
                Alderwynn Place, Corvath Heights) is fictional.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
