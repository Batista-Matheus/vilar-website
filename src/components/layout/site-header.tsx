"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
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
  { href: "/compliance", label: "Compliance" },
  { href: "/residents", label: "Residents" },
  { href: "/pricing", label: "Pricing" },
];

const springy =
  "transition-[transform,background-color,color,border-color,box-shadow,filter] duration-[150ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-px active:not-aria-[haspopup]:scale-[0.97]";

export function SiteHeader() {
  const pathname = usePathname();
  const { openBooking } = useBooking();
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
          <div className="fixed inset-0 z-50 overflow-hidden lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-black/60"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            />
            <div
              id="mobile-nav"
              className="absolute inset-y-0 right-0 flex h-dvh w-[min(100%,20rem)] max-w-full flex-col border-l border-white/[0.08] bg-obsidian shadow-2xl"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] px-5">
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
                        ? "bg-white/10 text-[#FAFAFA]"
                        : "text-[#A1A1AA] hover:bg-white/5 hover:text-[#FAFAFA]",
                    )}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="grid shrink-0 gap-2 border-t border-white/[0.08] p-4">
                <Button
                  nativeButton={false}
                  render={
                    <a href={APP_URL} target="_blank" rel="noopener noreferrer" />
                  }
                  variant="outline-dark"
                  className="w-full"
                  onClick={() => setOpen(false)}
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
            </div>
          </div>,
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

          <nav className="hidden min-w-0 items-center justify-center gap-8 lg:flex">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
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
                      className="absolute inset-x-0 -bottom-px h-px bg-[#84CC16]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <Button
              nativeButton={false}
              render={
                <a href={APP_URL} target="_blank" rel="noopener noreferrer" />
              }
              variant="ghost-dark"
              size="sm"
              className={cn("hidden whitespace-nowrap lg:inline-flex", springy)}
            >
              Explore Vilar AI
            </Button>
            <Button
              size="sm"
              className={cn("hidden whitespace-nowrap lg:inline-flex", springy)}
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
