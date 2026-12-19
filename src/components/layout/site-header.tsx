"use client";

import { LyaOrb } from "@/components/brand/lya-orb";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, LogIn, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/brand/logo";
import { useBooking } from "@/components/booking/booking-context";
import { Button } from "@/components/ui/button";
import { APP_URL, DEMO_URL } from "@/lib/links";
import { navLabel, navDescription, isProductPath, solutionNav, leadingNav, primaryNav, productNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

import { localPath, LanguageLink, useFrench } from "./language";

function useCompanyLinks() {
  const fr = useFrench();
  return [
    { href: "/security", label: navLabel("/security", "Security", fr) },
    { href: "/about", label: fr ? "À propos" : "About Vilar" },
    { href: "/pilot", label: fr ? "Essai de 30 jours" : "30-day pilot" },
    { href: "/faq", label: "FAQ" },
  ];
}
const EASE = [0.2, 0.8, 0.2, 1] as const;

function NavBadge({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-[#84CC16]/15 px-1.5 py-0.5 text-[10px] font-medium leading-none text-[#84CC16] ring-1 ring-inset ring-[#84CC16]/30">
      {label}
    </span>
  );
}

function Underline({ reduce }: { reduce: boolean | null }) {
  return (
    <motion.span
      layoutId="nav-underline"
      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#84CC16]"
      transition={
        reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }
      }
    />
  );
}

function ProductMenu({ pathname, reduce, solutions=false }: { pathname: string; reduce: boolean | null; solutions?: boolean }) {
  const links=solutions?solutionNav:productNav;
  const id=solutions?"solutions-menu":"product-menu";
  const company = useCompanyLinks();
  const fr = useFrench();
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const active = solutions
    ? links.some(l=>l.href===pathname) && !leadingNav.some(l=>l.href===pathname)
    : isProductPath(pathname);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        wrapper.current?.querySelector("button")?.focus();
      }
    };
    const small = matchMedia("(max-width: 1023px)");
    const close = () => setOpen(false);
    small.addEventListener("change",close);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      small.removeEventListener("change",close);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="relative" onBlur={e => {
      if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
    }}>
      {open && createPortal(<div aria-hidden="true" className="product-shade" onClick={() => setOpen(false)} />,document.body)}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "relative flex items-center gap-1 whitespace-nowrap pb-1 text-sm transition-colors duration-150",
          active || open ? "text-[#FAFAFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA]",
        )}
      >
        {solutions?"Solutions":fr?"Outils":"Tools"}
        <ChevronDown
          className={cn("size-3.5 transition-transform duration-150", open && "rotate-180")}
          strokeWidth={1.75}
        />
        {active ? <Underline reduce={reduce} /> : null}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            id={id}
            className="absolute left-1/2 top-full z-50 mt-4 w-[34rem] -translate-x-1/2 rounded-2xl border border-white/[0.08] bg-[#111114] p-2 shadow-[0_24px_48px_rgba(0,0,0,0.45)]"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE }}
          >
            <ul className="grid grid-cols-2 gap-1">
              {links.map((item) => (
                <li key={item.href}>
                  <Link
                    href={localPath(item.href,fr)}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={cn(
                      "block rounded-xl p-3 transition-colors duration-150 hover:bg-white/[0.05]",
                      pathname === item.href && "bg-white/[0.04]",
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm font-medium text-[#FAFAFA]">
                      {navLabel(item.href,item.label,fr)}
                      {item.badge ? <NavBadge label={fr?"En vedette":item.badge} /> : null}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-[#A1A1AA]">
                      {navDescription(item,fr)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {solutions?<div className="company-bar"><Link href={localPath("/pricing",fr)} onClick={()=>setOpen(false)}>{fr?"Comparer les forfaits":"Compare all plans"} →</Link></div>:<div className="company-bar">
              {company.map(({href, label}) => (
                <Link key={href} href={localPath(href,fr)} aria-current={pathname === href ? "page" : undefined}
                  onClick={() => setOpen(false)}>{label}</Link>
              ))}
            </div>}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function TopLink({
  link,
  pathname,
  reduce,
}: {
  link: { href: string; label: string };
  pathname: string;
  reduce: boolean | null;
}) {
  const fr=useFrench();
  const active = pathname === link.href;
  return (
    <Link
      href={localPath(link.href,fr)}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative whitespace-nowrap pb-1 text-sm transition-colors duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
        active ? "text-[#FAFAFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA]",
      )}
    >
      {link.href.startsWith("/ask-lya") && <LyaOrb decorative size={17} className="mr-1.5" />}
      {navLabel(link.href,link.label,fr)}
      {active ? <Underline reduce={reduce} /> : null}
    </Link>
  );
}

export function SiteHeader() {
  const route = usePathname();
  // A new page or language always starts with both menus closed.
  return <PageHeader key={route} route={route} />;
}

function PageHeader({route}: {route: string}) {
  const pathname = route.replace(/^\/fr(?=\/|$)/,"").replace(/\/$/,"") || "/";
  const { openWalkthrough } = useBooking();
  const company = useCompanyLinks();
  const fr = useFrench();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const closeMobile = (event: KeyboardEvent) => {if(event.key==="Escape")setOpen(false)};
    document.addEventListener("keydown",closeMobile);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown",closeMobile);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const mobileLink = (href: string, label: string, badge?: string) => (
    <Link
      key={href}
      href={localPath(href,fr)}
      aria-current={pathname === href ? "page" : undefined}
      className={cn(
        "flex items-center gap-2 rounded-lg px-3 py-3 text-sm transition-colors duration-150",
        pathname === href ? "text-[#FAFAFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA]",
      )}
      onClick={() => setOpen(false)}
    >
      {href.startsWith("/ask-lya") && <LyaOrb decorative size={19} />}
      {navLabel(href,label,fr)}
      {badge ? <NavBadge label={fr?"En vedette":badge} /> : null}
    </Link>
  );

  const drawer = typeof document !== "undefined"
    ? createPortal(
        <AnimatePresence>
          {open ? (
            <div
              key="mobile-drawer"
              className="fixed inset-0 z-50 overflow-hidden lg:hidden"
            >
              <motion.button
                type="button"
                className="mobile-shade absolute inset-0 bg-black/60"
                aria-label={fr?"Fermer le menu":"Close menu"}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: EASE }}
              />
              <motion.div
                id="mobile-nav"
                className="absolute inset-y-0 right-0 flex h-dvh w-[min(100%,20rem)] origin-top-right flex-col border-l border-white/[0.08] bg-obsidian shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]"
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: 12 }}
                transition={{ duration: reduce ? 0.15 : 0.22, ease: EASE }}
              >
                <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-5">
                  <Logo />
                  <LanguageLink compact />
                  <Button
                    type="button"
                    variant="ghost-dark"
                    size="icon"
                    aria-label={fr?"Fermer le menu":"Close menu"}
                    onClick={() => setOpen(false)}
                  >
                    <X className="size-5" strokeWidth={1.75} />
                  </Button>
                </div>
                <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
                  {mobileLink(leadingNav[0].href,leadingNav[0].label)}
                  <p className="tech-label px-3 pb-1 pt-2 text-zinc-500">Solutions</p>
                  {solutionNav.map(item=>mobileLink(item.href,item.label,item.badge))}
                  {primaryNav.map(item=>mobileLink(item.href,item.label))}
                  <p className="tech-label px-3 pb-1 pt-2 text-zinc-500">{fr?"Outils":"Tools"}</p>
                  {productNav.map((item) => mobileLink(item.href, item.label, item.badge))}
                  <div className="my-2 border-t border-white/[0.08]" />
                  {company
                    .filter((link) => !isProductPath(link.href))
                    .map((link) => mobileLink(link.href, link.label))}
                </nav>
                <div className="grid gap-2 border-t border-white/[0.08] p-4">
                  <Button
                    nativeButton={false}
                    render={<a href={APP_URL} />}
                    variant="ghost-dark"
                    className="w-full"
                  >
                    <LogIn className="size-4" strokeWidth={1.75} />
                    {fr?"Connexion":"Log in"}
                  </Button>
                  <Button
                    nativeButton={false}
                    render={
                      <a href={localPath(DEMO_URL,fr)}  />
                    }
                    variant="outline-dark"
                    className="w-full"
                  >
                    {fr?"Démo":"Try demo"}
                  </Button>
                  <Button
                    className="w-full"
                    onClick={() => {
                      setOpen(false);
                      openWalkthrough();
                    }}
                  >
                    {fr?"Visite guidée":"Walkthrough"}
                  </Button>
                </div>
              </motion.div>
            </div>
          ) : null}
        </AnimatePresence>,
        document.body,
      )
    : null;

  return (
    <>
      <header lang={fr?"fr-CA":"en-CA"} className="sticky top-0 z-40 border-b border-white/[0.08] bg-obsidian">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-5 lg:h-16 lg:px-8">
          <div className="shrink-0">
            <Logo />
          </div>

          <LayoutGroup id="site-nav">
            <nav className="hidden min-w-0 items-center justify-center gap-5 lg:flex">
              <TopLink link={leadingNav[0]} pathname={pathname} reduce={reduce} />
              <ProductMenu solutions pathname={pathname} reduce={reduce} />
              <TopLink link={leadingNav[1]} pathname={pathname} reduce={reduce} />
              <ProductMenu pathname={pathname} reduce={reduce} />
              {primaryNav.map((link) => (
                <TopLink key={link.href} link={link} pathname={pathname} reduce={reduce} />
              ))}
            </nav>
          </LayoutGroup>

          <div className="header-tools flex shrink-0 items-center gap-3">
            <LanguageLink compact />
            <a
              href={APP_URL}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-sm text-[#A1A1AA] transition-colors duration-150 hover:text-[#FAFAFA]"
            >
              <LogIn className="size-4" strokeWidth={1.75} />
              {fr?"Connexion":"Log in"}
            </a>
            <span aria-hidden className="hidden h-5 w-px bg-white/[0.12] lg:block" />
            <Button
              nativeButton={false}
              render={
                <a href={localPath(DEMO_URL,fr)}  />
              }
              variant="ghost-dark"
              size="sm"
              className="hidden whitespace-nowrap lg:inline-flex header-demo"
            >
              {fr?"Démo":"Try demo"}
            </Button>
            <Button
              size="sm"
              className="hidden whitespace-nowrap lg:inline-flex"
              onClick={openWalkthrough}
            >
              {fr?"Visite guidée":"Walkthrough"}
            </Button>
            <Button
              type="button"
              variant="ghost-dark"
              size="icon"
              className="lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={fr?(open?"Fermer le menu":"Ouvrir le menu"):open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? (
                <X className="size-5" strokeWidth={1.75} />
              ) : (
                <Menu className="size-5" strokeWidth={1.75} />
              )}
            </Button>
          </div>
        </div>
      </header>
      {drawer}
    </>
  );
}
