"use client";

import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";

const forms = [
  {
    code: "24h",
    title: "Notice of Entry",
    copy: "Eligible calendar appointments prepare a 24-hour Notice of Entry with delivery and acknowledgment history.",
  },
  {
    code: "N1",
    title: "Form N1",
    copy: "Rent increase workflows with printable Ontario letterhead and audit-ready timestamps.",
  },
  {
    code: "N5",
    title: "Form N5",
    copy: "Linked to Quiet Hours logs — draft noise details for review on the official N5.",
  },
  {
    code: "N9",
    title: "Form N9",
    copy: "Move-out workflow from tenant notice through elevator slot and deposit reconciliation.",
  },
];

export function ComplianceFormGrid() {
  return (
    <section className="border-b border-zinc-200/70 bg-white py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="max-w-2xl">
          <h2 className="text-3xl font-semibold font-display tracking-display leading-monument text-obsidian md:text-4xl">
            Ontario LTB forms, linked to live operations.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-600">
            Notices pull from calendar appointments, Quiet Hours evidence, and
            move-out checklists — so drafts are ready in seconds, not rebuilt
            from email threads.
          </p>
        </Reveal>
        <Stagger className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {forms.map((form) => (
            <StaggerItem key={form.code}>
              <article className="h-full rounded-3xl border border-zinc-200/70 bg-zinc-surface p-6">
                <span className="inline-flex rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-obsidian">
                  {form.code}
                </span>
                <h3 className="mt-4 text-xl font-semibold font-display tracking-tight text-obsidian">
                  {form.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {form.copy}
                </p>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
