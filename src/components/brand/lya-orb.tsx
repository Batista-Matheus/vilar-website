import { cn } from "@/lib/utils";

export type LyaOrbState = "idle" | "listening" | "speaking";

/**
 * Lya's visual identity: a Vilar-green sphere that breathes while she
 * listens and pulses while she speaks. No face, on purpose.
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
      className={cn("lya-orb relative inline-grid place-items-center", className)}
      style={{ width: size, height: size }}
    >
      <span className="lya-orb-halo absolute inset-0 rounded-full" />
      <span className="lya-orb-halo lya-orb-halo-2 absolute inset-0 rounded-full" />
      <span className="lya-orb-core absolute inset-[12%] rounded-full" />
    </div>
  );
}
