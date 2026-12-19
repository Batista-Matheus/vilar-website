"use client";
import { useEffect, useRef, useState } from "react";
import {
  CalendarCheck,
  Headset,
  MessageCircle,
  Pause,
  PhoneCall,
  Play,
  Wrench,
} from "lucide-react";
import { LyaOrb } from "@/components/brand/lya-orb";
import s from "./building-scene.module.css";

type View = "pricing" | "connect" | "assist";
type Point = [number, number];

// A small orthographic model. Transform all geometry before painting the two
// visible facades, the floor plates and the roof, from bottom to top.
function render(ctx: CanvasRenderingContext2D, time: number, turn: number, view: View) {
  const { width, height } = ctx.canvas;
  const scale = Math.min(width / 430, height / 246);
  ctx.setTransform(scale, 0, 0, scale, width / 2, height / 2);
  ctx.clearRect(-width / scale / 2, -height / scale / 2, width / scale, height / scale);
  const yaw = 0.61 + Math.sin(time * 0.48) * 0.16 + turn * 0.25;
  const co = Math.cos(yaw),
    sn = Math.sin(yaw);
  const project = (x: number, y: number, z: number): Point => [
    co * x - sn * y,
    81 + 0.31 * (sn * x + co * y) - z,
  ];
  function path(points: Point[], stroke: string, fill?: string | CanvasGradient, weight = 0.65) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }
  function slab(x: number, y: number, z: number, depth: number, tone: string) {
    const p = (a: number, b: number, h = 0) => project(a * x, b * y, z + h);
    path(
      [p(-1, 1), p(1, 1), p(1, -1), p(1, -1, -depth), p(1, 1, -depth), p(-1, 1, -depth)],
      "#8bffdf64",
      "#205659",
    );
    path([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], "#c1fff2ba", tone);
  }
  for (let i = -10; i <= 10; i++) {
    path([project(-300, i * 28, 0), project(300, i * 28, 0)], "#9ae9dc24");
    path([project(i * 28, -300, 0), project(i * 28, 300, 0)], "#9ae9dc24");
  }
  const pulse = (time * 0.21) % 1;
  ctx.beginPath();
  ctx.ellipse(0, 81, 108 + pulse * 92, 33 + pulse * 29, 0, 0, 2 * Math.PI);
  ctx.strokeStyle = "rgba(172,255,212," + 0.68 * (1 - pulse) + ")";
  ctx.stroke();
  slab(79, 54, 5, 7, "#296365");
  slab(67, 44, 8, 3, "#123b41");
  const lift = (1 - Math.cos(time * 0.93)) * 0.5;
  const active = view === "assist" ? 5 : view === "connect" ? 1 : 3;
  for (let level = 0; level < 8; level++) {
    const z = 8 + level * 18 + (level > active ? lift * 10 : 0);
    const lit = level === active;
    const h = 16 + (lit ? lift * 10 : 0);
    const a = level >= 6 ? 47 : 60,
      b = level >= 6 ? 27 : 36;
    for (const front of [false, true]) {
      const face = (u: number, v: number) =>
        front ? project(a * (2 * u - 1), b, z + v * h) : project(a, b * (2 * u - 1), z + v * h);
      const rect = (l: number, t: number, r: number, d: number) => [
        face(l, t),
        face(r, t),
        face(r, d),
        face(l, d),
      ];
      const grad = ctx.createLinearGradient(...face(0, 0), ...face(1, 1));
      grad.addColorStop(0, front ? "#244f56" : "#376a6b");
      grad.addColorStop(1, front ? "#0b2c39" : "#143f48");
      path(rect(0, 0, 1, 1), "#91e9d666", grad);
      const bays = front ? 8 : 5;
      for (let j = 0; j < bays; j++) {
        const glass = lit
          ? j % 3 === 0
            ? "#dcff8a"
            : "#90dc84"
          : (j * 9 + level * 7 + (front ? 2 : 0)) % 11 < 3
            ? "#ffe1a7"
            : "#85dbd94d";
        path(rect((j + 0.09) / bays, 0.08, (j + 0.93) / bays, 0.95), "#d3fffa60", glass);
        path(
          [face((j + 0.5) / bays, 0.08), face((j + 0.5) / bays, 0.95)],
          "#163948bb",
          undefined,
          0.85,
        );
        if ((front && j % 3 === 0) || (!front && j === 1))
          path(rect(j / bays, 0, (j + 0.15) / bays, 1), "", "#a6cdc8");
      }
      if (level > 0) path(rect(0.01, 0, 0.99, 0.32), "#d2fffeb3", "#18494880");
    }
    slab(a + 3, b + 3, z + h + 2, 2, lit ? "#beff68" : "#79aaa7");
    if (level === 7) {
      slab(38, 21, z + h + 3, 1, "#214b53");
      slab(22, 12, z + h + 11, 8, "#8abcb5");
      for (let k = -1; k <= 1; k++)
        path(
          [project(-17, k * 5, z + h + 11.5), project(17, k * 5, z + h + 11.5)],
          "#346973",
          undefined,
          2,
        );
    }
  }
  // Trace one conversation through the building.
  const anchor = project(-18, 36, 8 + active * 18 + 8 + lift * 4);
  const route: Point[] = [
    [-147, -33],
    [-105, -33],
    [-105, anchor[1]],
    anchor,
    [100, anchor[1]],
    [100, 39],
    [150, 39],
  ];
  path(route, "#a3fdce8c", undefined, 1);
  const q = (time * 1.25) % (route.length - 1),
    k = Math.floor(q);
  const [x, y] = route[k].map((v, j) => v + (route[k + 1][j] - v) * (q - k));
  for (const [px, py] of [anchor, [x, y]]) {
    ctx.beginPath();
    ctx.arc(px, py, 8, 0, 2 * Math.PI);
    ctx.fillStyle = "#b4ff6150";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, py, 3.1, 0, 2 * Math.PI);
    ctx.fillStyle = "#edffbb";
    ctx.fill();
  }
}

export function BuildingScene({ view = "pricing", fr = false }: { view?: View; fr?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const elapsed = useRef(0);
  useEffect(() => {
    const el = canvas.current,
      ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = 0,
      visible = false,
      target = 0,
      angle = 0;
    const draw = () => render(ctx, elapsed.current, angle, view);
    function tick(now: number) {
      if (now - last >= 1000 / 30) {
        elapsed.current += Math.min((now - last) / 1000, 0.055);
        last = now;
        angle += (target - angle) * 0.11;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    const sync = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      draw();
      if (visible && !document.hidden && !paused && !reduce.matches)
        frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 2);
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      if (el.width && el.height) draw();
    });
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const move = (event: PointerEvent) => {
      target = (2 * event.offsetX) / el.clientWidth - 1;
    };
    const reset = () => {
      target = 0;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", reset);
    io.observe(el);
    resize.observe(el);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      resize.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
    };
  }, [view, paused]);
  const Left = view === "assist" ? Wrench : MessageCircle;
  const Right = view === "connect" ? CalendarCheck : view === "assist" ? Headset : PhoneCall;
  const label = paused
    ? fr
      ? "Reprendre l’animation"
      : "Play animation"
    : fr
      ? "Suspendre l’animation"
      : "Pause animation";
  return (
    <div className={s.stage}>
      <canvas ref={canvas} className={s.model} aria-hidden="true" />
      <div className={s.left} aria-hidden="true">
        <Left size={23} />
      </div>
      <div className={s.orb}>
        <LyaOrb state="speaking" size={56} decorative paused={paused || undefined} />
      </div>
      <div className={s.right} aria-hidden="true">
        <Right size={22} />
      </div>
      <button
        className={s.control}
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setPaused((v) => !v)}
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}
