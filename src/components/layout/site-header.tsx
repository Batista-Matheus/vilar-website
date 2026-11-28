"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { useBooking } from "@/components/booking/booking-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DEMO_URL = "https://vilar-os.vercel.app";

const navLinks = [
  { href: "/platform", label: "Platform" },
  { href: "/automations", label: "AI & Automations" },
  { href: "/compliance", label: "Ontario Compliance" },
  { href: "/residents", label: "Resident App" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { openBooking } = useBooking();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-obsidian/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 lg:h-[4.25rem] lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-xl px-3 py-2 text-sm transition-colors duration-150",
                pathname === link.href
                  ? "bg-white/10 text-white"
                  : "text-zinc-400 hover:bg-white/5 hover:text-white",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            nativeButton={false}
            render={
              <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />
            }
            variant="outline-dark"
            size="sm"
            className="hidden xl:inline-flex"
          >
            Live Interactive Demo
          </Button>
          <Button
            size="sm"
            className="hidden sm:inline-flex"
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

      {open ? (
        <div
          id="mobile-nav"
          className="border-t border-zinc-800 bg-obsidian px-5 pb-5 lg:hidden"
        >
          <nav className="flex flex-col gap-1 pt-3">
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
          <div className="mt-3 grid gap-2">
            <Button
              nativeButton={false}
              render={
                <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />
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
      ) : null}
    </header>
  );
}
