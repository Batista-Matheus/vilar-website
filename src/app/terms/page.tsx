import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  alternates: {canonical:"/terms"},
  title: "Terms of Service",
  description:
    "B2B SaaS terms for Vilar — subscription pricing, 60-day pilots, customer data ownership, statutory notice disclaimer, and Ontario governing law. Last updated December 2026.",
};

const sections = [
  {
    number: "1",
    title: "Subscription & Commercial Terms",
    body: (
      <>
        <p>
          Vilar is licensed on a B2B basis according to the contracted unit
          count for each Customer portfolio. Published list pricing (CAD,
          exclusive of applicable taxes) includes:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Core at CAD $1.95 per unit per month, with a $299 monthly minimum per building before optional modules.</li>
<li>Essential at CAD $2.95 per unit per month, with a $399 monthly minimum per building.</li>
<li>Professional at CAD $3.95 per unit per month, with a $499 monthly minimum per building.</li>
<li>Professional Plus includes AI Phone Triage and the Vilar Access smart intercom. Launch pricing is CAD $4.25 per unit per month with a $4.45 reference rate. The $499 monthly minimum per building applies to both. The Order Form sets the offer period, renewal rate, voice allowance and overage fees.</li>
<li>Complete at CAD $5.45 per unit per month, reduced to $4.95 during the launch promotion. A $649 monthly minimum per building applies at both rates. The Order Form specifies the promotional period and renewal pricing.</li>
<li>Enterprise pricing is set by individual quote for the selected modules, integrations and services. The Complete plan is not required.</li>
</ul>
        <p>
          The published monthly minimums apply per building to Core through Complete.
          All subscriptions are subject to applicable provincial and federal taxes (HST/GST). Exact
          fees, unit counts, and term length are set in the Order Form or
          Customer Agreement.
        </p><p>The perpetual licence calculator is an indicative proposal for one property. The Permanent and Permanent Plus licences cost CAD $59.95 per unit or $44.95 for the first three approved Founding Partner companies. Both rates have a $5,995 minimum per building. The first 12 months of selected services are included. From month 13, Permanent costs $1.95 per unit per month ($349 minimum per building) and Permanent Plus costs $2.25 ($379 minimum). Plus includes AI phone triage and Vilar Access. </p><p>Self-Hosting is a separate licence at CAD $74.95 per unit at launch (regularly $89.95) or $69.95 for the first three approved Founding Partner companies. A $7,495 minimum applies per building at every rate. Year one is included. From month 13, you run the paid-up version on your compatible server with no mandatory monthly Vilar fee. You cover infrastructure, backups, security and recovery. Optional services include annual updates at 10% of the licence paid, technical support from $299 per month, Lya AI at $0.50 per unit per month and AI Phone Triage with Vilar Access at $0.30 per unit per month with a voice allowance. Additional training costs $150 per hour. Installation, migration, equipment and custom work require a separate quote. Existing agreements retain their terms. Confirm any change of licence by written quote.</p><p>Service allowances, overages, annual adjustments, extra units and any equipment, installation or custom work are confirmed by quote. Availability depends on technical validation. A separate signed agreement defines the licensed version, payment schedule, hosting, migration and any optional services.
        </p>
      </>
    ),
  },
  {
    number: "2",
    title: "Pilot Agreements (60-Day Pilot)",
    body: (
      <>
        <p>
          Where offered, a 60-day operational pilot lets the Customer evaluate
          Vilar in one agreed building with limited production use. During the
          pilot, the Customer may import portfolio data (units, staff accounts,
          and related operational records) necessary to run day-to-day
          workflows.
        </p>
        <p>
          Unless the parties execute a paid subscription Order Form before the
          pilot ends, access may be suspended or terminated at the end of the
          60-day period. On conversion to a regular subscription, pilot data
          remains available under these Terms and the Customer Agreement; if the
          Customer does not convert, Vilar will delete or return pilot data
          according to Section 3 and the Privacy Policy, except where retention
          is required by law.
        </p>
      </>
    ),
  },
  {
    number: "3",
    title: "Customer Data Ownership & Acceptable Use",
    body: (
      <>
        <p>
          The Customer retains{" "}
          <strong className="font-semibold text-obsidian">
            100% ownership
          </strong>{" "}
          of intellectual property and title in all unit, resident, document,
          and financial records entered into or generated for the Customer in
          the platform (“Customer Data”). Vilar receives only a limited license
          to host, process, and display Customer Data as needed to provide the
          Service.
        </p>
        <p>
          Customers must not misuse the Service — including attempting to bypass
          tenant isolation, probe other organizations’ data, abuse AI or voice
          features, or use Vilar for unlawful discrimination or harassment.
          Vilar may suspend access for material Acceptable Use violations after
          notice where practicable.
        </p>
      </>
    ),
  },
  {
    number: "4",
    title: "Operational & Legal Disclaimer (Statutory Notices)",
    body: (
      <>
        <p>
          Templates and compliance workflows in Vilar — including Notices of
          Entry and other administrative or LTB-oriented documentation — are{" "}
          <strong className="font-semibold text-obsidian">
            operational automation tools
          </strong>
          . They do{" "}
          <strong className="font-semibold text-obsidian">
            not constitute legal advice
          </strong>
          .
        </p>
        <p>
          The Property Operator remains solely responsible for validating that
          any notice, form, or process meets the specific legal requirements of
          its buildings, leases, and jurisdiction, and for obtaining review from
          its own legal counsel or compliance department before relying on
          generated output.
        </p>
      </>
    ),
  },
  {
    number: "5",
    title: "Availability, Limitation of Liability & Governing Law",
    body: (
      <>
        <p>
          Vilar aims for high operational availability of the hosted Service.
          Features designed for low-connectivity areas — including Mechanical
          Room / No Wi-Fi / LTE mode — support local capture and later sync when
          connectivity returns; they do not guarantee uninterrupted service in
          every environment.
        </p>
        <p>
          To the maximum extent permitted by law, Vilar’s aggregate liability
          arising from the Service is limited to the fees paid by the Customer
          for the Service in the twelve (12) months preceding the claim.
          Neither party is liable for indirect, incidental, special,
          consequential, or lost-profit damages, except for liability that
          cannot be limited under applicable law (including fraud or willful
          misconduct).
        </p>
        <p>
          These Terms are governed by the laws of the{" "}
          <strong className="font-semibold text-obsidian">
            Province of Ontario, Canada
          </strong>
          , and the federal laws of Canada applicable therein. The courts of
          Ontario have exclusive jurisdiction over disputes, subject to any
          arbitration clause in the Customer Agreement. Contact{" "}
          <a
            href="mailto:legal@vilar.ca"
            className="font-medium text-[#84CC16] underline-offset-2 hover:underline"
          >
            legal@vilar.ca
          </a>{" "}
          for legal notices.
        </p>
      </>
    ),
  },
] as const;

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Terms ]"
        title="Terms of Service"
        description="Clear B2B SaaS terms for property operators — Last Updated: December 2026 · Governed by the laws of the Province of Ontario, Canada."
      />

      <section className="bg-zinc-surface py-14 md:py-16">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 md:p-10">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
              Last Updated: December 2026
            </p>
            <p className="mt-2 text-sm text-zinc-600">
              Governed by the laws of the Province of Ontario, Canada ·{" "}
              <a
                href="mailto:legal@vilar.ca"
                className="font-medium text-[#84CC16] underline-offset-2 hover:underline"
              >
                legal@vilar.ca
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
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600">
                    {section.body}
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-12 border-t border-zinc-200 pt-6">
              <p className="text-xs leading-relaxed text-zinc-500">
                Product demos may reference fictional operators and buildings
                (Vexora Residential Group, Alderwynn Place, Corvath Heights).
                Commercial terms on an executed Order Form control over
                marketing list prices if they conflict.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
