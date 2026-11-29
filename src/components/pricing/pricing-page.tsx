"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { useBooking } from "@/components/booking/booking-context";
import {
  AI_OPS_PER_UNIT,
  estimateAiOpsMonthly,
  PricingHoursVisual,
} from "@/components/heroes/pricing-hours";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { SpringButton } from "@/components/motion/spring-button";
import { SpringNumber } from "@/components/motion/spring-number";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

const ENTERPRISE_PER_UNIT = 7;
const PORTFOLIO_FROM = 3.9;
const PORTFOLIO_TO = 4.5;

const tiers = [
  {
    id: "ai-operations",
    name: "AI Operations",
    blurb:
      "Complete building operating system for single properties and regional managers (150–300+ units).",
    priceLabel: "CAD $5.50",
    priceSuffix: "/ unit / month",
    taxNote: "+ applicable tax",
    estimate: (units: number) => estimateAiOpsMonthly(units),
    features: [
      "Bidirectional Resident Translation (Top 10 languages)",
      "Kanban Turnovers & AI Vision checks",
      "Maintenance Work Orders",
      "OpenLobby Guest & Courier Access",
      "Compliance & LTB-ready Notices",
      "Offline No Wi-Fi / LTE mode",
      "Bi-directional ERP Sync",
    ],
    footer:
      "Guided onboarding & ERP mapping included on annual plans — or CAD $750 one-time setup waived on annual commitment.",
    popular: true,
    cta: "Start 30-Day Pilot",
  },
  {
    id: "enterprise-voice",
    name: "Enterprise + Voice",
    blurb:
      "Full AI Operations suite plus 24/7 real-time AI Voice Triage & custom workflows.",
    priceLabel: "CAD $7.00",
    priceSuffix: "/ unit / month",
    taxNote: "+ applicable tax",
    estimate: (units: number) =>
      Math.max(499, Math.round(units * ENTERPRISE_PER_UNIT)),
    features: [
      "Everything in AI Operations",
      "Real-time AI Voice Triage & Call Routing",
      "Priority SLA & Dedicated Account Architect",
      "Custom ERP & GL Ledger Webhooks",
      "Multi-site Executive Digest & Audit Logs",
    ],
    footer:
      "Ideal for operators who need after-hours voice coverage without staffing a second inbox.",
    popular: false,
    cta: "Start 30-Day Pilot",
  },
  {
    id: "portfolio",
    name: "Portfolio & Multi-Building",
    blurb:
      "Tailored rollout for multi-property residential groups and REITs (1,000+ units).",
    priceLabel: "Custom Volume Pricing",
    priceSuffix: "",
    taxNote: "Starting from CAD $3.90 – $4.50 / unit at scale",
    estimate: (units: number) =>
      Math.round(units * ((PORTFOLIO_FROM + PORTFOLIO_TO) / 2)),
    features: [
      "Volume unit tiers",
      "Portfolio-wide Head Office Command Center",
      "Custom Security & Data Residency review",
      "Zero-fee phased building rollout",
    ],
    footer:
      "Example portfolio path: Alderwynn Place → Corvath Heights under Vexora Residential Group — phased, zero-fee building adds.",
    popular: false,
    cta: "Request Volume Pricing",
    custom: true,
  },
] as const;

const faqs = [
  {
    q: "What is the minimum monthly commitment?",
    a: "A minimum monthly commitment of CAD $499 per building applies. Unit-rate pricing (e.g. CAD $5.50 on AI Operations) is calculated per unit, then floored at that building minimum.",
  },
  {
    q: "Is there an onboarding or setup fee?",
    a: "The standard one-time onboarding & building setup fee is CAD $550 and is 100% waived on annual agreements. Guided onboarding and ERP mapping are included on annual AI Operations plans (or CAD $750 one-time setup is waived with annual commitment).",
  },
  {
    q: "Are prices inclusive of tax?",
    a: "All list prices are in Canadian dollars (CAD) before applicable provincial taxes (HST/GST). Invoices support provincial tax lines and PAD settlement.",
  },
  {
    q: "What is included in the 30-day free pilot?",
    a: "Full AI Operations modules for one building, Resident App access, ERP CSV/API import, and Canadian billing configuration — so Vexora-style regional teams can validate translation, turnovers, OpenLobby, and compliance before committing.",
  },
  {
    q: "Can we sync with our ERP during the pilot?",
    a: "Yes. The pilot includes CSV template import and optional API/webhook relay for Yardi, MRI, AppFolio, Entrata, and GL ledgers — residents, leases, work orders, and deposits.",
  },
  {
    q: "Where is data hosted?",
    a: "Vilar is built for Canadian operators with Canadian data residency options. The product is PIPEDA- and AODA-ready for portfolio rollouts.",
  },
];

export function PricingPage() {
  const { openBooking } = useBooking();
  const [units, setUnits] = useState(220);
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?.q ?? null);

  const prices = useMemo(
    () =>
      tiers.map((tier) => ({
        ...tier,
        monthly: tier.estimate(units),
      })),
    [units],
  );

  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Transparent CAD pricing for Canadian portfolios."
        description="AI Operations starts at CAD $5.50 / unit / month. Estimate cost for your unit count, then start a 30-day pilot with ERP import included."
        visual={
          <PricingHoursVisual units={units} onUnitsChange={setUnits} />
        }
      />

      <section className="border-b border-zinc-200/70 bg-zinc-surface py-16 md:py-24">
        <div className="mx-auto mb-8 flex max-w-6xl flex-wrap items-end justify-between gap-3 px-5 lg:px-8">
          <div>
            <p className="text-sm font-medium text-[#65A30D]">
              Plans · CAD before tax
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              Estimates for{" "}
              <span className="font-semibold text-[#0F172A]">
                <SpringNumber value={units} />
              </span>{" "}
              units — adjust the hero slider to recalculate. AI Ops default: 220
              × ${AI_OPS_PER_UNIT.toFixed(2)} = CAD $1,210/mo.
            </p>
          </div>
        </div>

        <Stagger className="mx-auto grid items-stretch gap-6 px-5 lg:grid-cols-3 lg:px-8 max-w-6xl">
          {prices.map((tier) => (
            <StaggerItem key={tier.id} className="h-full">
              <motion.article
                className={cn(
                  "flex h-full flex-col justify-between rounded-3xl border bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:p-8",
                  tier.popular
                    ? "border-[#65A30D] ring-1 ring-[#65A30D]"
                    : "border-zinc-200/70",
                )}
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
              >
                <div>
                  {tier.popular ? (
                    <span className="mb-4 inline-flex w-fit rounded-full bg-[#65A30D] px-2.5 py-1 text-[10px] font-semibold text-[#0F172A]">
                      Most Popular
                    </span>
                  ) : (
                    <span className="mb-4 inline-flex h-6" />
                  )}
                  <h2 className="text-xl font-semibold tracking-tight text-[#0F172A]">
                    {tier.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {tier.blurb}
                  </p>

                  <div className="mt-6">
                    {"custom" in tier && tier.custom ? (
                      <>
                        <p className="text-2xl font-semibold tracking-tight text-[#0F172A] md:text-3xl">
                          {tier.priceLabel}
                        </p>
                        <p className="mt-1 text-sm text-zinc-500">
                          {tier.taxNote}
                        </p>
                        <p className="mt-2 text-sm text-zinc-600">
                          Illustrative mid-scale estimate for{" "}
                          <SpringNumber value={units} /> units:{" "}
                          <span className="font-semibold text-[#0F172A]">
                            <SpringNumber value={tier.monthly} prefix="CAD $" />
                          </span>
                          /mo
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-4xl font-semibold tracking-tight text-[#0F172A]">
                          {tier.priceLabel}
                        </p>
                        <p className="mt-1 text-sm text-zinc-500">
                          {tier.priceSuffix} {tier.taxNote}
                        </p>
                        <p className="mt-2 text-sm text-zinc-600">
                          Est.{" "}
                          <span className="font-semibold text-[#0F172A]">
                            <SpringNumber value={tier.monthly} prefix="CAD $" />
                          </span>
                          /mo for <SpringNumber value={units} /> units
                        </p>
                      </>
                    )}
                  </div>

                  <ul className="mt-6 space-y-3">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex gap-2 text-sm text-zinc-700"
                      >
                        <Check
                          className="mt-0.5 size-4 shrink-0 text-[#65A30D]"
                          strokeWidth={1.75}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <p className="mb-4 text-xs leading-relaxed text-zinc-500">
                    {tier.footer}
                  </p>
                  <SpringButton
                    className="w-full"
                    variant={tier.popular ? "lime" : "graphite"}
                    onClick={openBooking}
                  >
                    {tier.cta}
                  </SpringButton>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mx-auto mt-8 max-w-6xl px-5 lg:px-8">
          <p className="text-center text-xs leading-relaxed text-zinc-500 md:text-sm">
            Minimum monthly commitment of CAD $499/building applies. Standard
            one-time onboarding &amp; building setup fee (CAD $550) is 100%
            waived on annual agreements. All prices in CAD before applicable
            provincial taxes (HST/GST).
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-6xl px-5 lg:px-8">
          <div className="rounded-3xl border border-zinc-200/70 bg-white p-6 md:p-8">
            <h3 className="text-xl font-semibold tracking-tight text-[#0F172A]">
              30-Day Free Pilot
            </h3>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 md:text-base">
              Validate AI Operations on a live building — ERP import included,
              Canadian billing with HST/GST and PAD. Setup fee waived when you
              continue on an annual agreement.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {[
                "CAD pricing before tax",
                "ERP import included",
                "$550 setup waived on annual",
                "Cancel anytime in pilot",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-[#65A30D]/15 px-3 py-1.5 text-xs font-medium text-[#4d7c0f]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-white py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <h2 className="text-3xl font-semibold tracking-tight text-[#0F172A]">
            Pricing FAQ
          </h2>
          <Accordion
            className="mt-8"
            value={openFaq ? [openFaq] : []}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value;
              setOpenFaq(typeof next === "string" ? next : null);
            }}
          >
            {faqs.map((faq) => (
              <AccordionItem key={faq.q} value={faq.q} className="relative">
                <AccordionTrigger className="relative py-4 text-base text-[#0F172A] hover:no-underline data-panel-open:text-[#65A30D]">
                  {openFaq === faq.q ? (
                    <motion.span
                      layoutId="faq-active-pill"
                      className="pointer-events-none absolute -inset-x-2 -inset-y-1 -z-10 rounded-xl bg-[#65A30D]/15"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  ) : null}
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-zinc-600">
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    {faq.a}
                  </motion.div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <ConversionBanner title="Ready when your next building is." />
    </>
  );
}
