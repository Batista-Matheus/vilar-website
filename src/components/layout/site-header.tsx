"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/brand/logo";
import { useBooking } from "@/components/booking/booking-context";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { getLenis } from "@/components/motion/smooth-scroll";
import { APP_URL, DEMO_URL } from "@/lib/links";
import { isProductPath, leadingNav, primaryNav, productNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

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

function ProductMenu({ pathname, reduce }: { pathname: string; reduce: boolean | null }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  // Finance has its own top-level link, so only underline Product for the other modules.
  const active = isProductPath(pathname) && !primaryNav.some((l) => l.href === pathname);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="product-menu"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "relative flex items-center gap-1 whitespace-nowrap pb-1 text-sm transition-colors duration-150",
          active || open ? "text-[#FAFAFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA]",
        )}
      >
        Product
        <Icon
          name="alt-arrow-down-linear"
          className={cn("size-3.5 transition-transform duration-150", open && "rotate-180")}
        />
        {active ? <Underline reduce={reduce} /> : null}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            id="product-menu"
            className="absolute left-1/2 top-full z-50 mt-5 w-[36rem] -translate-x-1/2 rounded-2xl border border-white/[0.1] bg-[#0d0d10]/95 p-2 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE }}
          >
            <ul className="grid grid-cols-2 gap-1">
              {productNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={cn(
                      "group/item block rounded-xl p-3.5 transition-colors duration-150 hover:bg-white/[0.05]",
                      pathname === item.href && "bg-white/[0.04]",
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm font-medium text-[#FAFAFA] transition-colors group-hover/item:text-[#84CC16]">
                      {item.label}
                      {item.badge ? <NavBadge label={item.badge} /> : null}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-[#A1A1AA]">
                      {item.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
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
  const active = pathname === link.href;
  return (
    <Link
      href={link.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative whitespace-nowrap pb-1 text-sm transition-colors duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
        active ? "text-[#FAFAFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA]",
      )}
    >
      {link.label}
      {active ? <Underline reduce={reduce} /> : null}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { openBooking } = useBooking();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const reduce = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Tuck the bar away while reading down, bring it back on any scroll up.
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 8);
        if (Math.abs(y - last) > 6) {
          setHidden(y > last && y > 160);
          last = y;
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    getLenis()?.stop();
    return () => {
      document.body.style.overflow = previous;
      getLenis()?.start();
    };
  }, [open]);

  const mobileLink = (href: string, label: string, badge?: string) => (
    <Link
      key={href}
      href={href}
      className={cn(
        "flex items-center gap-2 rounded-lg px-3 py-2.5 font-display text-2xl font-semibold tracking-[-0.03em] transition-colors duration-150",
        pathname === href ? "text-[#FAFAFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA]",
      )}
      onClick={() => setOpen(false)}
    >
      {label}
      {badge ? <NavBadge label={badge} /> : null}
    </Link>
  );

  const drawer = mounted
    ? createPortal(
        <AnimatePresence>
          {open ? (
            <div
              key="mobile-drawer"
              className="fixed inset-0 z-50 overflow-hidden lg:hidden"
            >
              <motion.button
                type="button"
                className="absolute inset-0 bg-black/60"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: EASE }}
              />
              <motion.div
                id="mobile-nav"
                className="absolute inset-y-0 right-0 flex h-dvh w-[min(100%,24rem)] origin-top-right flex-col border-l border-white/[0.08] bg-obsidian"
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: 12 }}
                transition={{ duration: reduce ? 0.15 : 0.22, ease: EASE }}
              >
                <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-5">
                  <Logo />
                  <Button
                    type="button"
                    variant="ghost-dark"
                    size="icon"
                    aria-label="Close menu"
                    onClick={() => setOpen(false)}
                  >
                    <Icon name="close-circle-linear" className="size-6" />
                  </Button>
                </div>
                <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4" data-lenis-prevent>
                  {leadingNav.map((link) => mobileLink(link.href, link.label))}
                  <p className="tech-label px-3 pb-1 pt-2 text-zinc-500">Product</p>
                  {productNav.map((item) => mobileLink(item.href, item.label, item.badge))}
                  <div className="my-2 border-t border-white/[0.08]" />
                  {primaryNav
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
                    <Icon name="login-2-linear" />
                    Log in
                  </Button>
                  <Button
                    nativeButton={false}
                    render={
                      <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />
                    }
                    variant="outline-dark"
                    className="w-full"
                  >
                    Explore Vilar AI
                  </Button>
                  <Button
                    className="w-full"
                    onClick={() => {
                      setOpen(false);
                      openBooking();
                    }}
                  >
                    Book a Live Walkthrough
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
      <header
        id="top"
        data-hidden={hidden && !open ? "" : undefined}
        className={cn(
          "site-header sticky top-0 z-40 border-b transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] data-[hidden]:-translate-y-full motion-reduce:transition-none",
          scrolled
            ? "border-white/[0.08] bg-obsidian/80 backdrop-blur-xl"
            : "border-transparent bg-obsidian",
        )}
      >
        <div className="shell flex h-16 items-center justify-between gap-8 lg:h-[4.5rem]">
          <div className="shrink-0">
            <Logo />
          </div>

          <LayoutGroup id="site-nav">
            <nav className="hidden min-w-0 items-center justify-center gap-8 lg:flex">
              {leadingNav.map((link) => (
                <TopLink key={link.href} link={link} pathname={pathname} reduce={reduce} />
              ))}
              <ProductMenu pathname={pathname} reduce={reduce} />
              {primaryNav.map((link) => (
                <TopLink key={link.href} link={link} pathname={pathname} reduce={reduce} />
              ))}
            </nav>
          </LayoutGroup>

          <div className="flex shrink-0 items-center gap-3">
            <a
              href={APP_URL}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-sm text-[#A1A1AA] transition-colors duration-150 hover:text-[#FAFAFA]"
            >
              <Icon name="login-2-linear" />
              Log in
            </a>
            <span aria-hidden className="hidden h-5 w-px bg-white/[0.12] lg:block" />
            <Button
              nativeButton={false}
              render={
                <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />
              }
              variant="ghost-dark"
              size="sm"
              className="hidden whitespace-nowrap lg:inline-flex"
            >
              Explore Vilar AI
            </Button>
            <Button
              size="sm"
              className="hidden whitespace-nowrap lg:inline-flex"
              onClick={openBooking}
            >
              Book a Live Walkthrough
              <Icon name="arrow-right-up-linear" className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost-dark"
              size="icon"
              className="lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <Icon
                name={open ? "close-circle-linear" : "hamburger-menu-linear"}
                className="size-6"
              />
            </Button>
          </div>
        </div>
      </header>
      {drawer}
    </>
  );
}
