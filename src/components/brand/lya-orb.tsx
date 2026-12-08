import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type LyaOrbState = "idle" | "listening" | "speaking";

/**
 * Lya's visual identity: a soft liquid sphere where Vilar green,
 * obsidian, white and grey flow into each other. It drifts slowly at rest, faster while
 * she listens and pulses while she speaks. No face, on purpose.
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
      <span className="lya-orb-body absolute">
        <span className="lya-flow">
          <span className="lya-c lya-c-1" />
          <span className="lya-c lya-c-2" />
          <span className="lya-c lya-c-3" />
          <span className="lya-c lya-c-4" />
          <span className="lya-c lya-c-5" />
          <span className="lya-c lya-c-6" />
          <span className="lya-c lya-c-7" />
          <span className="lya-c lya-c-8" />
        </span>
      </span>
      <span className="lya-orb-shade absolute" />
    </div>
  );
}
