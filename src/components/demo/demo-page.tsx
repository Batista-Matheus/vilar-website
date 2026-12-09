"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { PageHero } from "@/components/layout/page-hero";
import { SpringButton } from "@/components/motion/spring-button";
import { DEMO_URL } from "@/lib/links";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 34 } as const;

const steps = [
  {
    id: "manager",
    label: "Manager OS",
    title: "Turnovers and AI triage on one board",
    body: "Walk unit make-ready, multilingual resident tickets, and vendor check-ins without leaving Manager OS.",
  },
  {
    id: "headoffice",
    label: "Head Office",
    title: "Portfolio SLA and executive digest",
    body: "See portfolio health, cheque batches, and debit slips reconciled in one command surface.",
  },
  {
    id: "openlobby",
    label: "OpenLobby",
    title: "Access, tours, and elevator holds",
    body: "Courier PINs, self-guided tours, and move-in elevator bookings — audited at the lobby edge.",
  },
  {
    id: "launch",
    label: "Launch",
    title: "Open the live environment",
    body: "Continue in app.vilar.ca with your secure login to operate a real Canadian multifamily building.",
  },
];

export function DemoPage() {
  const [step, setStep] = useState(0);
  const reduce = useReducedMotion();
  const current = steps[step];

  return (
    <section className="bg-obsidian">
      <PageHero
        eyebrow="[ Vilar AI // Interactive Demo ]"
        title="Explore the live product environment."
        description="Open the Vilar AI application to walk through Manager OS, Head Office Command, and OpenLobby workflows."
      />
      <div className="mx-auto max-w-6xl px-5 pb-20 lg:px-8">
        <div className="panel-graphite rounded-2xl p-6 md:p-10">
          <div className="mb-8 flex gap-1.5">
            {steps.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Step ${index + 1}: ${item.label}`}
                onClick={() => setStep(index)}
                className="flex h-6 flex-1 items-center"
              >
                <span className="block h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <motion.span
                    className="block h-full rounded-full bg-[#84CC16]"
                    animate={{ width: index <= step ? "100%" : "0%" }}
                    transition={reduce ? { duration: 0.12 } : SPRING}
                  />
                </span>
              </button>
            ))}
          </div>
          <p className="tech-label text-[#A1A1AA]">
            Live environment · 0{step + 1} / 0{steps.length}
          </p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(3px)" }}
              transition={{ duration: reduce ? 0.15 : 0.26, ease: EASE }}
              className="mt-3"
            >
              <p className="tech-label text-[#84CC16]">{current.label}</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-display leading-monument text-[#FAFAFA]">
                {current.title}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A1A1AA]">
                {current.body}
              </p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row">
              <SpringButton
                size="lg"
                nativeButton={false}
                render={<a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />}
              >
                Open app.vilar.ca
              </SpringButton>
              <SpringButton
                size="lg"
                variant="outline-dark"
                nativeButton={false}
                render={<a href="https://vilar.ca" target="_blank" rel="noopener noreferrer" />}
              >
                Visit vilar.ca
              </SpringButton>
            </div>
            <div className="flex gap-2">
              <SpringButton
                size="sm"
                variant="outline-dark"
                disabled={step === 0}
                onClick={() => setStep((value) => Math.max(0, value - 1))}
              >
                Back
              </SpringButton>
              <SpringButton
                size="sm"
                disabled={step === steps.length - 1}
                onClick={() => setStep((value) => Math.min(steps.length - 1, value + 1))}
              >
                Next
              </SpringButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
