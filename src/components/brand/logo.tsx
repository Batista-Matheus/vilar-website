import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  theme = "dark",
}: {
  className?: string;
  theme?: "dark" | "light";
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2", className)}
      aria-label="Vilar home"
    >
      <Image
        src="/vilar-mark.svg"
        alt=""
        width={28}
        height={28}
        className="size-7"
        priority
      />
      <span
        className={cn(
          "text-lg font-bold tracking-tight lowercase",
          theme === "dark" ? "text-white" : "text-obsidian",
        )}
      >
        vilar
        <span className="text-brand">.</span>
      </span>
    </Link>
  );
}
