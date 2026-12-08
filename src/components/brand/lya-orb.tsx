import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type LyaOrbState = "idle" | "listening" | "speaking";

/**
 * Lya's visual identity: liquid Vilar green flowing inside an obsidian
 * glass sphere. It flows slowly at rest, faster while she listens and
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
  const filterId = `lya-wave-${useId().replace(/:/g, "")}`;
  return (
    <div
      role="img"
      aria-label={`Lya, Vilar's AI assistant${state === "speaking" ? " (speaking)" : state === "listening" ? " (listening)" : ""}`}
      data-state={state}
      className={cn("lya-orb relative inline-block", className)}
      style={{ width: size, height: size, "--s": `${size}px` } as CSSProperties}
    >
      <svg className="lya-orb-svgdefs" aria-hidden="true">
        <filter id={filterId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves={2} seed={4}>
            <animate
              attributeName="baseFrequency"
              dur="10s"
              values="0.012 0.018;0.018 0.012;0.012 0.018"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale={Math.round(size / 6)} />
          <feGaussianBlur stdDeviation={Math.max(1.5, size / 40)} />
        </filter>
      </svg>
      <span className="lya-orb-glow absolute" />
      <span className="lya-orb-body absolute">
        <span className="lya-liquid" style={{ filter: `url(#${filterId})` }}>
          <span className="lya-blob lya-blob-1" />
          <span className="lya-blob lya-blob-2" />
          <span className="lya-blob lya-blob-3" />
        </span>
      </span>
      <span className="lya-orb-rim absolute" />
      <span className="lya-orb-sheen absolute" />
    </div>
  );
}
