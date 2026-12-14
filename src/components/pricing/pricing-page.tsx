"use client";

import { Perpetual } from "./perpetual";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  tiers,
  regular,

  enterprise,
  total,
  money,
} from "@/lib/rates";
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
    a: "Optional services include annual updates at 10% of the licence paid, technical support from $299 per month, Lya AI at $0.50 per unit per month and AI Phone Triage with OpenLobby at $0.30 per unit per month with a voice allowance. Additional training costs $150 per hour. Installation, migration, equipment and custom work require a separate quote. Your quote confirms included minutes and overage fees.",
  },
  {
    q: "Can we keep Lya without Vilar Cloud?",
    a: "Yes. Request a custom quote for individual services, subject to compatibility review. Without Lya, staff can still route requests manually and view messages in their original language.",
  },
  {
    q: "What does Professional Plus add?",
    a: "Professional Plus includes AI Phone Triage and the OpenLobby smart intercom on top of Professional. Launch pricing is CAD $4.25 per unit per month, with a $4.45 reference rate and a $499 building minimum at either rate. Your quote confirms the offer period, renewal terms, included minutes, overages and equipment requirements. Complete adds finance and ERP sync.",
  },
  {
    q: "How does the Complete launch offer work?",
    a: "Complete is available at CAD $4.95 per unit per month during launch, down from $5.45. The $649 monthly minimum per building applies to both rates. Your order form confirms the promotional term and renewal rate.",
  },
  {
    q: "Can I choose individual modules?",
    a: "Yes. Start with Core and add the tools your team uses. Core includes work orders, the resident app, translation, amenity bookings and Lya chat. Each add-on is billed on all units in the building, after the Core minimum.",
  },
  {
    q: "How are monthly minimums applied?",
    a: "For each building, we charge the higher of the unit total or the monthly plan minimum. Core starts at $299, Essential at $399, Professional and Professional Plus at $499 and Complete at $649. Enterprise starts at $650 per building and is quoted individually.",
  },
  {
    q: "How does voice usage work?",
    a: "AI Phone Triage and the OpenLobby smart intercom are included in Professional Plus, Complete and Enterprise and available as an add-on to Core. Your quote specifies the shared voice allowance and any additional usage charges.",
  },
  {
    q: "Is there an onboarding or setup fee?",
    a: "Monthly plans have no building setup fee. Self-hosted migration and equipment are quoted separately. Guided onboarding and ERP mapping are included on annual Complete plans.",
  },
  {
    q: "Are prices inclusive of tax?",
    a: "All list prices are in Canadian dollars (CAD) before applicable provincial taxes (HST/GST). Invoices support provincial tax lines and PAD settlement.",
  },
  {
    q: "What is included in the 60-day free pilot?",
    a: "Complete modules for one building, Resident App access, ERP CSV/API import, and Canadian billing configuration — so regional teams can validate translation, turnovers, OpenLobby, and compliance before committing.",
  },
  {
    q: "Can we sync with our ERP during the pilot?",
    a: "Yes. The pilot includes CSV template import and optional API/webhook relay for MRI, AppFolio, Entrata, and GL ledgers — residents, leases, work orders, and deposits.",
  },
  {
    q: "Where is data hosted?",
    a: "Vilar is built for Canadian operators with Canadian data residency options. The product is PIPEDA- and AODA-ready for portfolio rollouts.",
  },
];

export function PricingPage() {
  const [units, setUnits] = useState(200),
    [plan, setPlan] = useState(3),
    [picks, choose] = useState<number[]>([]);
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0].q);
  const prices = tiers.map((_, i) => total(units, i));
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Pricing ]"
        title="Your building. Your plan."
        description="Subscribe from CAD $1.95 per unit per month, build your own plan, or explore a perpetual licence for one building. Start with a free 60-day pilot."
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
      <Perpetual units={units} change={setUnits} />
      <section className="plans" id="plans">
        <div>
          <span className="eyeline">Subscriptions · CAD before tax</span>
          <h2>Compare plans for {units.toLocaleString("en-CA")} units.</h2>
          <p>
            Monthly estimates for one building, including plan minimums.{" "}
            <a href="#configure">Change unit count</a>
          </p>
          <div className="tier-grid">
            {tiers.map((t, i) => (
              <article key={t.name} className={!!regular(i) ? "launch" : ""}>
                <div>
                  <h3>
                    {t.name}
                    {!!regular(i) && <em>{i===3?"Best value · Launch":"Launch offer"}</em>}
                  </h3>
                  <p>{t.features}</p>
                </div>
                <div>
                  <strong>
                    {i === enterprise && "From "}
                    {!!regular(i) && <s>{money(regular(i) / 100)}</s>}
                    {money(t.rate / 100)}
                  </strong>
                  <small>per unit / month</small>
                </div>
                <div>
                  <b>
                    {i === enterprise ? "From " : ""}
                    {money(prices[i])} / mo
                  </b>
                  <small>
                    {i === enterprise
                      ? "$650 minimum · Custom quote"
                      : money(t.min) + " minimum"}
                  </small>
                </div>
                <a href="#configure" onClick={() => setPlan(i)}>
                  {plan === i ? "View selection" : "Select plan"} →
                </a>
              </article>
            ))}
          </div>
          <div className="build-link">
            <div>
              <h3>Prefer individual modules?</h3>
              <p>Mix and match six add-ons with Core.</p>
            </div>
            <a href="#configure" className="v-btn" onClick={() => setPlan(-1)}>
              Build by module →
            </a>
          </div>
          <p className="mt-6 text-sm">
            No setup fee. The free 60-day pilot includes one building, ERP
            import and Canadian billing configuration. Cancel anytime during the
            pilot. Voice usage and promotional terms are confirmed in your
            quote. <a href="/pilot" className="underline">See the pilot timeline</a>
          </p>
        </div>
      </section>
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
        subtitle="Try Complete free on one building for 60 days. Paid subscriptions are billed in CAD."
      />
    </>
  );
}
