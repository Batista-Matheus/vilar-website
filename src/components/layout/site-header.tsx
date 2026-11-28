"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/brand/logo";
import { useBooking } from "@/components/booking/booking-context";
import { usePromo } from "@/components/promo/promo-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DEMO_URL = "https://vilar-os.vercel.app";

const navLinks = [
  { href: "/platform", label: "Platform" },
  { href: "/automations", label: "Automations" },
  { href: "/compliance", label: "Compliance" },
  { href: "/residents", label: "Residents" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { openBooking } = useBooking();
  const { openPromo } = usePromo();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const drawer =
    open && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-50 overflow-hidden lg:hidden"
            aria-hidden={false}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/50"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            />
            <div
              id="mobile-nav"
              className="absolute inset-y-0 right-0 flex h-dvh w-[min(100%,20rem)] max-w-full flex-col border-l border-zinc-800 bg-obsidian shadow-2xl"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-800 px-5">
                <Logo />
                <Button
                  type="button"
                  variant="ghost-dark"
                  size="icon"
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                >
                  <X className="size-5" strokeWidth={1.75} />
                </Button>
              </div>
              <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4 py-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-xl px-3 py-3 text-sm transition-colors",
                      pathname === link.href
                        ? "bg-white/10 text-white"
                        : "text-zinc-300 hover:bg-white/5 hover:text-white",
                    )}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="grid shrink-0 gap-2 border-t border-zinc-800 p-4">
                <Button
                  variant="outline-dark"
                  className="w-full"
                  onClick={() => {
                    setOpen(false);
                    openPromo();
                  }}
                >
                  Watch Promo
                </Button>
                <Button
                  nativeButton={false}
                  render={
                    <a
                      href={DEMO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                  variant="outline-dark"
                  className="w-full"
                  onClick={() => setOpen(false)}
                >
                  Live Interactive Demo
                </Button>
                <Button
                  className="w-full"
                  onClick={() => {
                    setOpen(false);
                    openBooking();
                  }}
                >
                  Start 30-Day Pilot
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-obsidian/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 lg:h-[4.25rem] lg:gap-4 lg:px-8">
          <Logo />

          <LayoutGroup id="site-nav">
            <nav className="hidden items-center gap-0.5 lg:flex">
              {navLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "relative whitespace-nowrap rounded-xl px-2.5 py-2 text-sm transition-colors duration-150",
                      active
                        ? "text-white"
                        : "text-zinc-400 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 rounded-xl bg-white/10"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    ) : null}
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </LayoutGroup>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="ghost-dark"
              size="sm"
              className="hidden whitespace-nowrap xl:inline-flex"
              onClick={openPromo}
            >
              Watch Promo
            </Button>
            <Button
              nativeButton={false}
              render={
                <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />
              }
              variant="outline-dark"
              size="sm"
              className="hidden whitespace-nowrap 2xl:inline-flex"
            >
              Live Interactive Demo
            </Button>
            <Button
              size="sm"
              className="hidden whitespace-nowrap sm:inline-flex"
              onClick={openBooking}
            >
              Start 30-Day Pilot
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
