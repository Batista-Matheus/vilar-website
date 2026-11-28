"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { useBooking } from "@/components/booking/booking-context";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { SpringButton } from "@/components/motion/spring-button";
import { SpringNumber } from "@/components/motion/spring-number";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

function estimatePrice(units: number, perUnit: number, floor: number) {
  return Math.max(floor, Math.round(units * perUnit));
}

const tiers = [
  {
    id: "essential",
    name: "Essential Building",
    blurb: "Single-building Manager OS + Resident App essentials.",
    perUnit: 1.15,
    floor: 249,
    features: [
      "Manager OS overview & work orders",
      "Resident App access + amenities",
      "OpenLobby visitor passes",
      "Email support",
    ],
    popular: false,
  },
  {
    id: "pro",
    name: "Pro Operations",
    blurb: "Full operations stack with AI triage and Ontario compliance.",
    perUnit: 1.85,
    floor: 499,
    features: [
      "Everything in Essential",
      "AI Central Call + Ask Vilar",
      "LTB forms N1 / N5 / N9 + Quiet Hours",
      "Turnovers & AI Vision inspections",
      "Outlook triage + parcel sync",
      "Priority onboarding",
    ],
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise / Head Office",
    blurb: "Portfolio control, white-label options, and ERP sync.",
    perUnit: 2.45,
    floor: 999,
    features: [
      "Everything in Pro",
      "Head Office portfolio dashboards",
      "Yardi / QuickBooks / Sage export",
      "Site-level accounting & escrow",
      "White-label resident experience",
      "Dedicated Canadian success manager",
    ],
    popular: false,
  },
];

const faqs = [
  {
    q: "What is included in the 30-day free pilot?",
    a: "Zero setup fee, Yardi CSV/API import, full Pro Operations modules for one building, Resident App access, and Canadian billing configuration for HST/GST/PST and PAD.",
  },
  {
    q: "How does Canadian billing work?",
    a: "Invoices support HST/GST/PST by province and PAD settlement. Refundable deposits for elevators and fobs are tracked in a separate escrow ledger.",
  },
  {
    q: "Can we sync with Yardi during the pilot?",
    a: "Yes. The pilot includes CSV template import and optional API/webhook relay setup for residents, leases, work orders, and fob deposit ledgers.",
  },
  {
    q: "Is resident translation available in every tier?",
    a: "Bidirectional translation is included in Pro and Enterprise. Essential includes English Resident App threads; upgrade anytime during the pilot.",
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
        monthly: estimatePrice(units, tier.perUnit, tier.floor),
      })),
    [units],
  );

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="hero-grid absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(132,204,22,0.18),transparent_55%)]" />
        <div className="relative mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
          <p className="mb-3 text-sm font-medium text-brand">Pricing</p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
            Transparent pricing for Canadian portfolios.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 md:text-lg">
            Estimate monthly cost by unit count, then start a 30-day free pilot
            with Yardi import included.
          </p>

          <Reveal className="mt-10 max-w-xl rounded-3xl border border-zinc-800 bg-elevated p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                  Portfolio units
                </p>
                <p className="mt-1 text-3xl font-semibold tracking-tight text-white">
                  <SpringNumber value={units} />
                </p>
              </div>
              <p className="text-sm text-zinc-400">50 – 2,000+</p>
            </div>
            <motion.div
              className="mt-6"
              whileHover={{ scale: 1.01 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
            >
              <Slider
                value={[units]}
                min={50}
                max={2000}
                step={10}
                onValueChange={(value) => {
                  const next = Array.isArray(value) ? value[0] : units;
                  setUnits(next);
                }}
                className="w-full"
              />
            </motion.div>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-zinc-surface py-16 md:py-24">
        <Stagger className="mx-auto grid max-w-6xl gap-6 px-5 lg:grid-cols-3 lg:px-8">
          {prices.map((tier) => (
            <StaggerItem key={tier.id}>
              <motion.article
                className={cn(
                  "flex h-full flex-col rounded-3xl border bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:p-8",
                  tier.popular
                    ? "border-brand ring-1 ring-brand"
                    : "border-zinc-200/70",
                )}
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
              >
                {tier.popular ? (
                  <span className="mb-4 inline-flex w-fit rounded-full bg-brand px-2.5 py-1 text-[10px] font-semibold text-obsidian">
                    Most Popular
                  </span>
                ) : (
                  <span className="mb-4 inline-flex h-6" />
                )}
                <h2 className="text-xl font-semibold tracking-tight text-obsidian">
                  {tier.name}
                </h2>
                <p className="mt-2 text-sm text-zinc-600">{tier.blurb}</p>
                <div className="mt-6">
                  <p className="text-4xl font-semibold tracking-tight text-obsidian">
                    <SpringNumber value={tier.monthly} prefix="$" />
                  </p>
                  <p className="mt-1 text-sm text-zinc-500">
                    CAD / month · estimate for{" "}
                    <SpringNumber value={units} /> units
                  </p>
                </div>
                <ul className="mt-6 flex-1 space-y-3">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-2 text-sm text-zinc-700"
                    >
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-brand-text"
                        strokeWidth={1.75}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <SpringButton
                  className="mt-8 w-full"
                  variant={tier.popular ? "lime" : "graphite"}
                  onClick={openBooking}
                >
                  Start 30-Day Pilot
                </SpringButton>
              </motion.article>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mx-auto mt-10 max-w-6xl px-5 lg:px-8">
          <div className="rounded-3xl border border-zinc-200/70 bg-white p-6 md:p-8">
            <h3 className="text-xl font-semibold tracking-tight text-obsidian">
              30-Day Free Pilot
            </h3>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 md:text-base">
              Zero setup fee. Yardi CSV/API import included. Canadian billing
              with HST/GST/PST and PAD support. Keep your data if you continue —
              no hostage worksheets.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {[
                "Zero setup fee",
                "Yardi import included",
                "Canadian tax + PAD",
                "Cancel anytime in pilot",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-brand-tint px-3 py-1.5 text-xs font-medium text-brand-text"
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
          <h2 className="text-3xl font-semibold tracking-tight text-obsidian">
            B2B FAQ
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
                <AccordionTrigger className="relative py-4 text-base text-obsidian hover:no-underline data-panel-open:text-brand-text">
                  {openFaq === faq.q ? (
                    <motion.span
                      layoutId="faq-active-pill"
                      className="pointer-events-none absolute -inset-x-2 -inset-y-1 -z-10 rounded-xl bg-brand-tint"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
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
