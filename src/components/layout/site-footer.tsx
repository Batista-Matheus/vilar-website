import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { APP_URL, DEMO_URL } from "@/lib/links";
import { leadingNav, primaryNav, productNav } from "@/lib/nav";

type FooterLink = { href: string; label: string; external?: boolean };

const productLinks: FooterLink[] = [
  ...leadingNav,
  ...productNav.map(({ href, label }) => ({ href, label })),
  ...primaryNav,
];

const companyLinks: FooterLink[] = [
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

const linkClass =
  "inline-flex items-center gap-1.5 py-1.5 text-[#A1A1AA] transition-colors duration-200 hover:text-[#FAFAFA]";

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <p className="tech-label mb-5 text-[#8A8A93]">{title}</p>
      <ul className="space-y-0.5 text-sm">
        {links.map((link) => (
          <li key={link.label}>
            {link.external ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {link.label}
                <Icon name="arrow-right-up-linear" className="size-3 opacity-60" />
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
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-obsidian text-[#A1A1AA]">
      <div className="shell grid grid-cols-1 gap-12 pb-16 pt-20 md:grid-cols-[1.4fr_1fr_1fr_0.8fr] md:pt-24">
        <div className="max-w-sm">
          <p className="tech-label flex items-center gap-2.5 text-[#FAFAFA]">
            <span className="signal-dot" aria-hidden="true" />
            Built in Canada · ca-central-1
          </p>
          <p className="mt-6 text-base leading-relaxed text-[#A1A1AA]">
            Vilar AI is the Building Operations OS for Canadian multifamily
            portfolios. Built by Vilar Technologies Inc.
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/[0.08] pt-6">
            {[
              ["Region", "ca-central-1"],
              ["Privacy", "PIPEDA + AODA"],
            ].map(([term, value]) => (
              <div key={term}>
                <dt className="tech-label text-[#8A8A93]">{term}</dt>
                <dd className="mt-1.5 font-mono text-xs text-[#FAFAFA]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <FooterColumn title="Product" links={productLinks} />
        <FooterColumn title="Company" links={companyLinks} />
        <FooterColumn title="Legal" links={legalLinks} />
      </div>

      {/* The brand wordmark, set large as the page's last word. */}
      <div className="shell select-none overflow-hidden pt-4" aria-hidden="true">
        <p className="wordmark whitespace-nowrap pb-[0.06em] text-[clamp(5rem,30vw,27rem)] text-[#141417]">
          vilar<span className="text-[#84CC16]/80">.</span>
        </p>
      </div>

      <div className="border-t border-white/[0.08]">
        <div className="shell flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="tech-label text-[#8A8A93]">
            © 2026 Vilar Technologies Inc. · Ontario, Canada
          </p>
          <a href="#top" className="tech-label text-[#8A8A93] transition-colors hover:text-[#FAFAFA]">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
