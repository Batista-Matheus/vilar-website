"use client";
import Link from "next/link";
import { localPath, LanguageLink, useFrench } from "./language";
import { Logo } from "@/components/brand/logo";
import { APP_URL, DEMO_URL } from "@/lib/links";
import { navLabel, leadingNav, primaryNav, productNav } from "@/lib/nav";

type FooterLink = { href: string; label: string; external?: boolean };

const productLinks: FooterLink[] = [
  ...leadingNav,
  ...productNav.map(({ href, label }) => ({ href, label })),
  ...primaryNav,
];

const companyLinks: FooterLink[] = [
  { href: "/about", label: "About Vilar" },
  { href: "/pilot", label: "60-Day Pilot" },
  { href: "/pricing/#licence", label: "Perpetual licence" },
  { href: DEMO_URL, label: "Interactive demo" },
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
  const fr=useFrench();
  return (
    <div>
      <p className="tech-label mb-4 text-[#A1A1AA]">{fr?(title==="Company"?"Entreprise":title==="Legal"?"Mentions légales":"Produits"):title}</p>
      <ul className="space-y-0.5 text-sm">
        {title === "Company" && <li><LanguageLink /></li>}
        {links.map((link) => (
          <li key={link.label}>
            {link.external ? (
              <a
                href={localPath(link.href,fr)}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {link.external&&fr?"Connexion":navLabel(link.href,link.label,fr)}
              </a>
            ) : (
              <Link href={localPath(link.href,fr)} className={linkClass}>
                {link.external&&fr?"Connexion":navLabel(link.href,link.label,fr)}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const fr = useFrench();
  return (
    <footer className="border-t border-white/[0.08] bg-obsidian text-[#A1A1AA]">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1.6fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#A1A1AA]">
            {fr?"Vilar AI simplifie la gestion des immeubles locatifs au Canada. Une plateforme de Vilar Technologies Inc.":"Vilar AI — Building Operations OS for Canadian multifamily portfolios. Built by Vilar Technologies Inc."}
          </p>
          <dl className="mt-6 space-y-2.5">
            {(fr?[["Région","ca-central-1"],["Conformité","LPRPDE + LAPHO"],["Core","Dès 1,95 $ CA / logement"],["Professional Plus","Lancement · 4,25 $ CA / logement"],["Complete","Lancement · 4,95 $ CA / logement"]]:[
              ["Region", "ca-central-1"],
              ["Compliance", "PIPEDA + AODA"],
              ["Core", "From CAD $1.95 / unit"],
              ["Professional Plus","Launch · CAD $4.25 / unit"],
              ["Complete", "Launch · CAD $4.95 / unit"],
            ]).map(([term, value]) => (
              <div key={term} className="flex flex-wrap gap-x-3 gap-y-1">
                <dt className="tech-label text-[#84CC16]">{term}</dt>
                <dd className="tech-label text-[#A1A1AA]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <FooterColumn title="Product" links={productLinks} />
        <FooterColumn title="Company" links={[{href: fr ? "/fr/faq" : "/faq", label:"FAQ"}, ...companyLinks]} />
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
