"use client";
import { useEffect, useRef, type ReactNode } from "react";

// The source is a 5 x 4 contact sheet of 20 real camera positions.
// Only one perspective is visible at a time.
export function FloorView({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrap = frame.current!,
      image = wrap.querySelector("img")!,
      canvas = wrap.querySelector("canvas")!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let position = 0,
      target = 0,
      id = 0,
      last = 0;
    const reduce = matchMedia("(prefers-reduced-motion:reduce)");
    function tick(now: number) {
      id = 0;
      if (!image.naturalWidth || document.hidden) return;
      const dt = Math.min(65, Math.max(0, now - last)) || 16.6;
      last = now;
      position += (target - position) * (1 - Math.exp(-dt / 110));
      const index = Math.floor(position);
      ctx!.clearRect(0, 0, 560, 411);
      function draw(i: number, opacity: number) {
        ctx!.globalAlpha = opacity;
        ctx!.drawImage(
          image,
          (i % 5) * 560,
          Math.floor(i / 5) * 411,
          560,
          411,
          0,
          0,
          560,
          411,
        );
      }
      draw(index, 1);
      if (index < 19) draw(index + 1, position - index);
      if (Math.abs(position - target) > 0.005) start();
    }
    function start() {
      if (!id) id = requestAnimationFrame(tick);
    }
    function change(e: PointerEvent) {
      if (reduce.matches) return;
      const r = wrap.getBoundingClientRect();
      target = Math.min(19, Math.max(0, (19 * (e.clientX - r.left)) / r.width));
      start();
    }
    function reset() {
      target = 0;
      start();
    }
    image.addEventListener("load", start);
    wrap.addEventListener("pointermove", change);
    wrap.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", start);
    start();
    return () => {
      cancelAnimationFrame(id);
      image.removeEventListener("load", start);
      wrap.removeEventListener("pointermove", change);
      wrap.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", start);
    };
  }, []);
  return (
    <div className="v15-floor" ref={frame} aria-hidden="true">
      {children}
      <canvas width={560} height={411} />
    </div>
  );
}
