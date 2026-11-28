import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const DEMO_URL = "https://vilar-os.vercel.app";

export function SiteHeader() {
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
          <a href="#product" className="transition-colors hover:text-white">
            Product
          </a>
          <a href="#portals" className="transition-colors hover:text-white">
            Portals
          </a>
          <a href="#operations" className="transition-colors hover:text-white">
            Operations
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            nativeButton={false}
            render={<a href={DEMO_URL} target="_blank" rel="noopener noreferrer" />}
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
            className="bg-brand text-obsidian hover:brightness-95"
          >
            Request access
          </Button>
        </div>
      </div>
    </header>
  );
}
