"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/brand/logo";
import { useBooking } from "@/components/booking/booking-context";
import { Button } from "@/components/ui/button";
import { APP_URL } from "@/lib/links";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/platform", label: "Platform" },
  { href: "/automations", label: "Automations" },
  { href: "/ask-lya", label: "Ask Lya" },
  { href: "/compliance", label: "Compliance" },
  { href: "/residents", label: "Residents" },
  { href: "/pricing", label: "Pricing" },
];

const EASE = [0.2, 0.8, 0.2, 1] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { openBooking } = useBooking();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const reduce = useReducedMotion();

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
                className="absolute inset-y-0 right-0 flex h-dvh w-[min(100%,20rem)] origin-top-right flex-col border-l border-white/[0.08] bg-obsidian shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]"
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
                    <X className="size-5" strokeWidth={1.75} />
                  </Button>
                </div>
                <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "rounded-lg px-3 py-3 text-sm transition-colors duration-150",
                        pathname === link.href
                          ? "text-[#FAFAFA]"
                          : "text-[#A1A1AA] hover:text-[#FAFAFA]",
                      )}
                      onClick={() => setOpen(false)}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
                <div className="grid gap-2 border-t border-white/[0.08] p-4">
                  <Button
                    nativeButton={false}
                    render={
                      <a href={APP_URL} target="_blank" rel="noopener noreferrer" />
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
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-obsidian/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-5 lg:h-16 lg:px-8">
          <div className="shrink-0">
            <Logo />
          </div>

          <LayoutGroup id="site-nav">
            <nav className="hidden min-w-0 items-center justify-center gap-8 lg:flex">
              {navLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative whitespace-nowrap pb-1 text-sm transition-colors duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                      active
                        ? "text-[#FAFAFA]"
                        : "text-[#A1A1AA] hover:text-[#FAFAFA]",
                    )}
                  >
                    {link.label}
                    {active ? (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#84CC16]"
                        transition={
                          reduce
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 34 }
                        }
                      />
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </LayoutGroup>

          <div className="flex shrink-0 items-center gap-3">
            <Button
              nativeButton={false}
              render={
                <a href={APP_URL} target="_blank" rel="noopener noreferrer" />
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
