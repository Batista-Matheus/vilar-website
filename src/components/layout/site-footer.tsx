import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { APP_URL, DEMO_URL } from "@/lib/links";

type FooterLink = { href: string; label: string; external?: boolean };

const productLinks: FooterLink[] = [
  { href: "/platform", label: "Platform" },
  { href: "/openlobby", label: "OpenLobby Access" },
  { href: "/finance", label: "Rent & Ledger" },
  { href: "/automations", label: "AI & Automations" },
  { href: "/ask-lya", label: "Ask Lya" },
  { href: "/compliance", label: "Ontario Compliance" },
  { href: "/residents", label: "Resident App" },
  { href: "/pricing", label: "Pricing" },
];

const companyLinks: FooterLink[] = [
  { href: "https://vilar.ca", label: "vilar.ca", external: true },
  { href: "/pricing", label: "30-Day Pilot" },
  { href: DEMO_URL, label: "Live Demo", external: true },
  { href: APP_URL, label: "App Login", external: true },
  { href: "mailto:support@vilar.ca", label: "Contact" },
];

const legalLinks: FooterLink[] = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/security", label: "Security" },
];

const linkClass = "inline-block py-1.5 transition-colors hover:text-[#FAFAFA]";

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <p className="tech-label mb-4 text-[#A1A1AA]">{title}</p>
      <ul className="space-y-0.5 text-sm">
        {links.map((link) => (
          <li key={link.label}>
            {link.external ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className={linkClass}>
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.08] bg-obsidian text-[#A1A1AA]">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1.6fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#A1A1AA]">
            Vilar AI — Building Operations OS for Canadian multifamily
            portfolios. Built by Vilar Technologies Inc.
          </p>
          <dl className="mt-6 space-y-2.5">
            {[
              ["Region", "ca-central-1"],
              ["Compliance", "PIPEDA + AODA"],
              ["AI Ops", "CAD $5.45 / unit"],
            ].map(([term, value]) => (
              <div key={term} className="flex flex-wrap gap-x-3 gap-y-1">
                <dt className="tech-label text-[#84CC16]">{term}</dt>
                <dd className="tech-label text-[#A1A1AA]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <FooterColumn title="Product" links={productLinks} />
        <FooterColumn title="Company" links={companyLinks} />
        <FooterColumn title="Legal" links={legalLinks} />
      </div>

      <div className="border-t border-white/[0.08]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p className="tech-label text-zinc-600">
            © 2026 Vilar Technologies Inc. · Ontario, Canada
          </p>
        </div>
      </div>
    </footer>
  );
}
