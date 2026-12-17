"use client";

import { EnterpriseRow } from "./enterprise";
import { Perpetual } from "./perpetual";
import { motion } from "framer-motion";
import { useState } from "react";
import {tiers,total,money} from "@/lib/rates";
import {managedPricing} from "@/lib/permanent";
import { PricingHoursVisual } from "@/components/heroes/pricing-hours";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
const faqs = [
  {
    q: "Can we stop paying Vilar and still run the building?",
    a: "Self-Hosting is a separate licence at CAD $74.95 per unit at launch (regularly $89.95) or $69.95 for the first three approved Founding Partner companies. A $7,495 minimum applies per building at every rate. Year one is included. From month 13, you run the paid-up version on your compatible server with no mandatory monthly Vilar fee. Work requests and both portals stay active. Move and verify your installation before ending Vilar hosting. Your infrastructure, backups and administration remain your responsibility.",
  },
  {
    q: "What services can we add to Self-Hosting?",
    a: "Optional services include annual updates at 10% of the licence paid, technical support from $299 per month, Lya AI at $0.50 per unit per month and AI Phone Triage with Vilar Access at $0.30 per unit per month with a voice allowance. Additional training costs $150 per hour. Installation, migration, equipment and custom work require a separate quote. Your quote confirms included minutes and overage fees.",
  },
  {
    q: "Can we keep Lya without Vilar Cloud?",
    a: "Yes. Request a custom quote for individual services, subject to compatibility review. Without Lya, staff can still route requests manually and view messages in their original language.",
  },
  {
    q: "Is the Resident App included?",
    a: "Yes. Lya Pro and Vilar OS include the full Resident App. Lya handles requests by phone, text and email."
  },
  {
    q: "Which modules can I add to Lya Pro?",
    a: "Choose Turnovers, Compliance, Vilar Access or Parking & Lockers. Each selected module applies to every unit. The calculator shows when Vilar OS costs less than your selection."
  },
  {
    q: "How much are Permanent and Permanent Pro?",
    a: managedPricing()
  },
  {
    q: "How does voice usage work?",
    a: "All three subscriptions include phone triage. Your quote confirms included minutes, overages and any equipment needed for Vilar Access."
  },
  {
    q: "Is there an onboarding or setup fee?",
    a: "Monthly plans have no building setup fee. Self-hosted migration and equipment are quoted separately.",
  },
  {
    q: "Are prices inclusive of tax?",
    a: "All list prices are in Canadian dollars (CAD) before applicable provincial taxes (HST/GST). Invoices support provincial tax lines and PAD settlement.",
  },
  {
    q: "What is included in the 30-day free pilot?",
    a: "Test one workflow in one building. Agree on the scope and connections before activation, review results on day 15 and decide by day 30 whether to continue.",
  },
  {
    q: "Can we sync with our ERP during the pilot?",
    a: "We’ll review your CSV import or PMS integration before activation and confirm any setup requirements.",
  },
  {
    q: "Where is data hosted?",
    a: "Vilar is built for Canadian operators with Canadian data residency options. The product is PIPEDA- and AODA-ready for portfolio rollouts.",
  },
];

export function PricingPage() {
  const [units, setUnits] = useState(200),
    [plan, setPlan] = useState(1),
    [picks, choose] = useState<number[]>([]);
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0].q);
  const prices = tiers.map((_, i) => total(units, i));
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Pricing ]"
        title="Your building. Your plan."
        description="Lya starts at CAD $1.49 per unit per month. Compare monthly plans or buy a licence for one building. Try a 30-day pilot for free."
        visual={
          <PricingHoursVisual
            units={units}
            onUnitsChange={setUnits}
            plan={plan}
            setPlan={setPlan}
            picks={picks}
            choose={choose}
          />
        }
      />
      <section className="plans" id="plans">
        <div>
          <span className="eyeline">Subscriptions · CAD before tax</span>
          <h2>Compare plans for {units.toLocaleString("en-CA")} units.</h2>
          <p>
            Monthly estimates for one building, before tax.{" "}
            <a href="#configure">Change unit count</a>
          </p>
          <div className="tier-grid">
            {tiers.map((t, i) => (
              <article key={t.name} className={plan===i?"launch":""}>
                <div>
                  <h3>
                    {t.name}

                  </h3>
                  <p>{t.features}</p>
                </div>
                <div>
                  <strong>

                    {money(t.rate / 100)}
                  </strong>
                  <small>per unit / month</small>
                </div>
                <div>
                  <b>
                    {money(prices[i])} / mo
                  </b>
                  <small>
                    {units.toLocaleString("en-CA")} units
                  </small>
                </div>
                <a href="#configure" onClick={() => setPlan(i)}>
                  {plan === i ? "View selection" : "Select plan"} →
                </a>
              </article>
            ))}
            <EnterpriseRow units={units}/>
          </div>
          <div className="build-link">
            <div>
              <h3>Customize Lya Pro</h3>
              <p>Choose from four add-ons. The full Resident App is already included.</p>
            </div>
            <a href="#configure" className="v-btn" onClick={() => setPlan(-1)}>
              Choose add-ons →
            </a>
          </div>
          <p className="mt-6 text-sm">
            The 30-day pilot covers one building. Confirm voice allowances, equipment and any integration costs in your quote. <a href="/pilot" className="underline">See the pilot timeline</a>
          </p>
        </div>
      </section>
      <Perpetual units={units} change={setUnits} />
      <section className="border-b border-zinc-200/70 bg-white py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <h2 className="text-3xl font-semibold font-display tracking-display leading-monument text-obsidian">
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
                <AccordionTrigger className="relative py-4 text-base text-obsidian hover:no-underline data-panel-open:text-[#4d7c0f]">
                  {openFaq === faq.q ? (
                    <motion.span
                      layoutId="faq-active-pill"
                      className="pointer-events-none absolute -inset-x-2 -inset-y-1 -z-10 rounded-xl bg-[#84CC16]/15"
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
          <a href="/faq/" className="faq-more">Browse all FAQs →</a>
        </div>
      </section>

      <ConversionBanner
        title="Ready when your next building is."
        subtitle="Try Vilar free in one building for 30 days. Paid subscriptions are billed in CAD."
      />
    </>
  );
}
