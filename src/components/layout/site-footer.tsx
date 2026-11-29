import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const productLinks = [
  { href: "/platform", label: "Platform" },
  { href: "/automations", label: "AI & Automations" },
  { href: "/compliance", label: "Ontario Compliance" },
  { href: "/residents", label: "Resident App" },
  { href: "/pricing", label: "Pricing" },
];

const companyLinks = [
  { href: "/pricing", label: "30-Day Pilot" },
  { href: "https://vilar-os.vercel.app", label: "Live Demo", external: true },
  { href: "mailto:hello@vilar.app", label: "Contact" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/security", label: "Security" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-800 bg-obsidian text-zinc-400">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            The operating system for modern residential buildings — built in
            Canada for Ontario operations teams.
          </p>
          <div className="mt-5 inline-flex items-center rounded-full border border-zinc-800 bg-elevated px-3 py-1.5 text-xs text-zinc-300">
            <span className="mr-2 size-1.5 rounded-full bg-brand" />
            Hosted in Canada · PIPEDA & AODA Ready
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-zinc-500">
            Product
          </p>
          <ul className="space-y-2 text-sm">
            {productLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-zinc-500">
            Company
          </p>
          <ul className="space-y-2 text-sm">
            {companyLinks.map((link) => (
              <li key={link.label}>
                {"external" in link && link.external ? (
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-zinc-500">
            Legal
          </p>
          <ul className="space-y-2 text-sm">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-zinc-800">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>© 2026 Vilar. Built in Canada.</p>
          <p>Property operations for multifamily portfolios.</p>
        </div>
      </div>
    </footer>
  );
}
