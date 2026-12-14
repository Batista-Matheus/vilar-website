import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";
export type LyaOrbState = "idle" | "listening" | "speaking";
export function LyaOrb({
  state = "idle",
  size = 96,
  className,
  paused,
  decorative = false,
}: {
  state?: LyaOrbState;
  size?: number;
  className?: string;
  paused?: boolean;
  decorative?: boolean;
}) {
  return (
    <canvas
      width={size}
      height={size}
      className={cn("lya-aura", className)}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : "Lya · " + state}
      data-state={state}
      data-paused={paused}
      style={{ "--orb": size + "px" } as CSSProperties}
    />
  );
}
