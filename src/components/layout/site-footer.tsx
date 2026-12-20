"use client";
import Link from "next/link";
import { localPath, LanguageLink, useFrench } from "./language";
import { Logo } from "@/components/brand/logo";
import { APP_URL, DEMO_URL } from "@/lib/links";
import { navLabel, solutionNav, leadingNav, primaryNav, productNav } from "@/lib/nav";

type FooterLink = { href: string; label: string; external?: boolean };

const productLinks: FooterLink[] = [
  ...leadingNav,
  ...solutionNav,
  ...productNav.map(({ href, label }) => ({ href, label })),
  { href: "/finance", label: "Rent reminders" },
  ...primaryNav,
];

const companyLinks: FooterLink[] = [
  { href: "/security", label: "Security" },
  { href: "/about", label: "About Vilar" },
  { href: "/pilot", label: "30-Day Pilot" },
  { href: "/pricing#licence", label: "Perpetual licence" },
  { href: DEMO_URL, label: "Interactive demo" },
  { href: APP_URL, label: "App Login", external: true },
  { href: "mailto:support@vilar.ca", label: "Contact" },
];

const legalLinks: FooterLink[] = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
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
            {fr?"Lya, votre employée IA pour la gestion des immeubles locatifs au Canada.":"Lya is Vilar’s AI employee for Canadian rental buildings. She answers residents, coordinates repairs and follows up."}
          </p>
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
