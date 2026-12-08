import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string; theme?: "dark" | "light" }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center", className)}
      aria-label="Vilar home"
    >
      <Image
        src="/vilar-logo.png"
        alt="vilar."
        width={611}
        height={200}
        className="h-7 w-auto md:h-8"
        priority
      />
    </Link>
  );
}
