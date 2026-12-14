import type { Metadata } from "next";
import {
  Database,
  Fingerprint,
  Lock,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  alternates: {canonical:"/security"},
  title: "Security & Trust",
  description:
    "Enterprise-grade data isolation hosted in Canada—RLS tenant isolation, encryption, immutable audit trails, and Canadian data residency for multifamily operators.",
};

const pillars = [
  {
    icon: Database,
    title: "Canadian Data Residency (ca-central-1)",
    body: "Primary application databases, resident records, fob credentials, and operational files are hosted in Canada (Montreal region via AWS / Supabase), supporting provincial and federal data sovereignty requirements.",
  },
  {
    icon: Fingerprint,
    title: "PostgreSQL Row-Level Security (RLS)",
    body: "Every multi-tenant table enforces strict database-level SQL policies (organization_id, building_id, and role-based scopes), preventing cross-portfolio or cross-unit data exposure at the engine layer.",
  },
  {
    icon: Lock,
    title: "Encryption & Transport Security",
    body: "All traffic is encrypted in transit via TLS 1.3 and encrypted at rest using AES-256. Authentication sessions, API keys, and ERP webhooks use scoped tokens and signed payloads.",
  },
  {
    icon: ScrollText,
    title: "Immutable Operational Audit Logs & AI Switch",
    body: "Every master key check-out, vendor entry, LTB/statutory notice generation, and financial slip is timestamped and logged. Property operators retain an instant AI Switch to pause automated resident triage or voice routing at any time.",
  },
] as const;

const complianceItems = [
  {
    label: "PIPEDA Compliant",
    detail:
      "Personal Information Protection and Electronic Documents Act — Canadian private-sector privacy requirements for commercial activities.",
  },
  {
    label: "AODA Ready",
    detail:
      "Accessibility for Ontarians with Disabilities Act — product surfaces designed for accessible operations workflows in Ontario.",
  },
  {
    label: "SOC 2 Type II & ISO 27001 Cloud Infrastructure",
    detail:
      "Built on SOC 2 Type II & ISO 27001 certified cloud infrastructure (AWS Canada / Supabase / Vercel).",
  },
  {
    label: "SOC 2 Type I Readiness in Progress",
    detail:
      "Vilar’s own SOC 2 Type I readiness program is underway for the application control environment.",
  },
] as const;

export default function SecurityPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Security ]"
        title="Building data, hosted in Canada."
        description="Built from the ground up for multi-family portfolios, REITs, and residential operators across Canada—with strict tenant isolation, immutable audit trails, and zero unverified claims."
        visual={
          <div className="rounded-2xl border border-zinc-800 bg-elevated p-5 md:p-6">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <ShieldCheck className="size-4 text-[#84CC16]" aria-hidden />
              Trust posture · November 2026
            </div>
            <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                ["Region", "ca-central-1 · Montréal"],
                ["Isolation", "RLS · org / building / unit"],
                ["Transit", "TLS 1.3"],
                ["At rest", "AES-256"],
                ["Audit", "Immutable operational logs"],
                ["Control", "AI Switch"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="rounded-xl border border-zinc-800 bg-obsidian px-3.5 py-3"
                >
                  <dt className="text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-500">
                    {k}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-white">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-zinc-500">
              Each organization, building and unit is isolated at the
              database policy layer — one portfolio never sees another’s data.
            </p>
          </div>
        }
      />

      <section className="bg-zinc-surface py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-brand-text">Four pillars</p>
            <h2 id="topic-1" className="mt-2 text-3xl font-semibold font-display tracking-display leading-monument text-obsidian">
              Controls that sit under every building workflow.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-600">
              See how Vilar separates building records, stores data in Canada,
              encrypts connections and logs changes.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {pillars.map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  id={["residency", "isolation", "encryption", "audit"][i]}
                  className="scroll-mt-28 flex h-full flex-col rounded-2xl border border-zinc-200/80 bg-white p-6"
                >
                  <div className="flex size-10 items-center justify-center rounded-xl border border-zinc-800 bg-obsidian">
                    <Icon className="size-5 text-[#84CC16]" aria-hidden />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold font-display tracking-tight text-obsidian">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-600">
                    {pillar.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-zinc-200 bg-white py-16 text-obsidian md:py-20">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-brand-text">
              Compliance & infrastructure transparency
            </p>
            <h2 className="mt-2 text-3xl font-semibold font-display tracking-display leading-monument">
              Clear posture. No unverified seals.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-600">
              We state exactly what applies today — Canadian privacy and
              accessibility readiness, certified cloud infrastructure, and our
              own assurance roadmap.
            </p>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-2">
            {complianceItems.map((item) => (
              <li
                key={item.label}
                className="rounded-2xl border border-zinc-800 bg-elevated p-5"
              >
                <p className="text-sm font-semibold text-white">{item.label}</p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-10 rounded-2xl border border-zinc-800 bg-elevated text-white p-6 md:p-8">
            <h3 className="text-lg font-semibold font-display tracking-tight">
              Vulnerability disclosure
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
              If you believe you have found a security issue in Vilar products
              or infrastructure, contact{" "}
              <a
                href="mailto:security@vilar.ca"
                className="font-medium text-[#84CC16] underline-offset-2 hover:underline"
              >
                security@vilar.ca
              </a>
              . Please include steps to reproduce and avoid accessing
              non-authorized tenant data. We acknowledge responsible reports and
              coordinate remediation without public disclosure until a fix is
              available.
            </p>
            <p className="mt-4 text-xs text-zinc-500">
              Effective posture statement · November 2026 · Vilar Technologies
              Inc., Ontario, Canada
            </p>
          </div>
        </div>
      </section>

      <ConversionBanner />
    </>
  );
}
