import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type LyaOrbState = "idle" | "listening" | "speaking";

/**
 * Lya's visual identity: a gaseous sphere where Vilar green and obsidian
 * swirl together. It drifts slowly at rest, faster while she listens and
 * pulses while she speaks. No face, on purpose.
 */
export function LyaOrb({
  state = "idle",
  size = 96,
  className,
}: {
  state?: LyaOrbState;
  size?: number;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`Lya, Vilar's AI assistant${state === "speaking" ? " (speaking)" : state === "listening" ? " (listening)" : ""}`}
      data-state={state}
      className={cn("lya-orb relative inline-block", className)}
      style={{ width: size, height: size, "--s": `${size}px` } as CSSProperties}
    >
      <span className="lya-orb-glow absolute" />
      <span className="lya-orb-body absolute">
        <span className="lya-gas lya-gas-1" />
        <span className="lya-gas lya-gas-2" />
        <span className="lya-gas lya-gas-3" />
      </span>
      <span className="lya-orb-sheen absolute" />
    </div>
  );
}
