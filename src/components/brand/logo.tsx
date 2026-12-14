"use client";
import { useFrench } from "../layout/language";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string; theme?: "dark" | "light" }) {
  const fr=useFrench();
  return (
    <Link
      href={fr?"/fr":"/"}
      className={cn("inline-flex items-center", className)}
      aria-label={fr?"Accueil Vilar":"Vilar home"}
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
