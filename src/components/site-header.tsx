"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const DEMO_URL = "https://vilar-os.vercel.app";

const navLinks = [
  { href: "#product", label: "Product" },
  { href: "#portals", label: "Portals" },
  { href: "#operations", label: "Operations" },
  { href: "#contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:h-20 md:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/vilar-mark.svg"
            alt=""
            width={32}
            height={32}
            className="size-8"
            priority
          />
          <span className="text-lg font-semibold tracking-tight text-white">
            Vilar
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-zinc-300 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            nativeButton={false}
            render={
              <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />
            }
            variant="ghost"
            size="sm"
            className="hidden text-zinc-200 hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            Open demo
          </Button>
          <Button
            nativeButton={false}
            render={<a href="#contact" />}
            size="sm"
            className="hidden bg-brand text-obsidian hover:brightness-95 sm:inline-flex"
          >
            Request access
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10 md:hidden"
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
          className="border-b border-white/10 bg-obsidian/95 px-5 pb-5 backdrop-blur-md md:hidden"
        >
          <nav className="flex flex-col gap-1 pt-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-xl px-3 py-3 text-sm text-zinc-200 transition-colors hover:bg-white/5 hover:text-white"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid gap-2">
            <Button
              nativeButton={false}
              render={
                <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />
              }
              variant="outline"
              className="w-full border-white/15 bg-white/5 text-white hover:bg-white/10"
              onClick={() => setOpen(false)}
            >
              Open demo
            </Button>
            <Button
              nativeButton={false}
              render={<a href="#contact" />}
              className="w-full bg-brand text-obsidian hover:brightness-95"
              onClick={() => setOpen(false)}
            >
              Request access
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
