"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CalendarCheck,
  Check,
  Headset,
  Mail,
  MessageCircle,
  Pause,
  PhoneCall,
  Play,
  TicketCheck,
  Thermometer,
} from "lucide-react";
import { LyaOrb } from "@/components/brand/lya-orb";
import s from "./building-scene.module.css";

type View = "connect" | "assist";
type Point = [number, number];

// A small orthographic model. Transform all geometry before painting the two
// visible facades, the floor plates and the roof, from bottom to top.
function render(ctx: CanvasRenderingContext2D, time: number, turn: number, phase: number) {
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
  const active = 5;
  const signal = phase === 2 ? "#b1f33d" : "#ffcf83";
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
            ? signal
            : "#4c9a83"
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
    slab(a + 3, b + 3, z + h + 2, 2, lit ? signal : "#79aaa7");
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
    ctx.fillStyle = signal;
    ctx.fill();
  }
}

function AssistTower({phase, paused}: {phase: number; paused: boolean}) {
  const canvas = useRef<HTMLCanvasElement>(null);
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
    const draw = () => render(ctx, elapsed.current, angle, phase);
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
  }, [phase, paused]);
  return <canvas ref={canvas} className={s.model} aria-hidden="true" />;
}

const local = (fr: boolean, en: string, french: string) => fr ? french : en;

function ConnectVisual({phase, fr, paused}: {phase: number; fr: boolean; paused: boolean}) {
  const t = (a: string, b: string) => local(fr, a, b);
  return (
    <div className={s.connectVisual}>
      <div className={s.photo} aria-hidden="true" />
      <div className={s.connectHalo} aria-hidden="true" />
      <div className={s.channelHub}>
        <LyaOrb size={66} state={phase === 1 ? "speaking" : "idle"} decorative paused={paused} />
        <b>Lya</b>
        <small>{t("Leasing assistant", "Assistante location")}</small>
      </div>
      <div className={s.connector} aria-hidden="true"><i /></div>
      <div className={s.communication} key={phase}>
        {phase === 0 ? <>
          <div className={s.cardHead}><MessageCircle size={17}/><b>{t("Website chat", "Clavardage Web")}</b></div>
          <div className={s.incoming}>{t("Can I tour a two-bedroom?", "Puis-je visiter un 4 ½?")}</div>
          <div className={s.reply}>{t("Of course. Saturday at 11 works. Want me to call you?", "Bien sûr. Samedi à 11 h. Je vous appelle?")}</div>
          <div className={s.cardFoot}><PhoneCall size={13}/>{t("Callback requested · 6 pm", "Rappel demandé · 18 h")}</div>
        </> : phase === 1 ? <>
          <div className={s.cardHead}><PhoneCall size={17}/><b>{t("Requested callback", "Rappel demandé")}</b></div>
          <div className={s.wave} aria-hidden="true">{Array.from({length: 15}, (_, i) => <i key={i} style={{animationDelay: `-${i * 90}ms`, height: `${12 + Math.sin(i * 1.7) ** 2 * 35}px`}}/>)}</div>
          <div className={s.reply}>{t("Saturday at 11? I can book that for you.", "Samedi à 11 h? Je peux réserver pour vous.")}</div>
          <div className={s.cardFoot}><Check size={13}/>{t("Visitor accepts", "Le visiteur accepte")}</div>
        </> : <>
          <div className={s.cardHead}><CalendarCheck size={17}/><b>{t("Tour confirmed", "Visite confirmée")}</b></div>
          <div className={s.calendar}><div><small>{t("SAT", "SAM")}</small><strong>11:00</strong></div><div><b>{t("Two-bedroom", "4 ½")}</b><small>{t("Meet in the lobby", "Rendez-vous au hall")}</small></div></div>
          <div className={s.cardFoot}><Check size={13}/>{t("Leasing team notified", "Équipe de location avisée")}</div>
        </>}
      </div>
      <div className={s.connectCaption}><ArrowUpRight size={14}/>{t("Chat + Voice · One conversation", "Clavardage + voix · Une conversation")}</div>
    </div>
  );
}

function AssistVisual({phase, fr, paused}: {phase: number; fr: boolean; paused: boolean}) {
  const t = (a: string, b: string) => local(fr, a, b);
  return (
    <div className={s.assistVisual}>
      <div className={s.tower}>
        <AssistTower phase={phase} paused={paused}/>
        <div className={s.unitLabel}><i/>{t("Unit 604", "Logement 604")}</div>
      </div>
      <div className={s.incident} key={phase}>
        <div className={s.cardHead}>
          {phase === 0 ? <Thermometer size={18}/> : phase === 1 ? <Headset size={18}/> : <TicketCheck size={18}/>}
          <b>{phase === 0 ? t("No heat", "Panne de chauffage") : phase === 1 ? t("Urgent handoff", "Transfert urgent") : t("Ticket created", "Billet créé")}</b>
        </div>
        <div className={s.incidentStatus}>
          <i/>{phase === 2 ? t("Accepted", "Pris en charge") : t("Urgent", "Urgent")}
        </div>
        {phase === 0 ? <>
          <strong className={s.temperature}>14°C</strong>
          <small>{t("Indoor temperature", "Température intérieure")}</small>
          <div className={s.cardFoot}><PhoneCall size={13}/>{t("Resident call received", "Appel du résident reçu")}</div>
        </> : phase === 1 ? <>
          <div className={s.manager}><LyaOrb size={38} state="speaking" decorative paused={paused}/><div><b>Alex</b><small>{t("On-call manager", "Gestionnaire de garde")}</small></div></div>
          <div className={s.cardFoot}><Headset size={13}/>{t("Lya briefs the manager", "Lya informe le gestionnaire")}</div>
        </> : <>
          <div className={s.ticket}><b>WO-604</b><small>{t("Heating · assigned to team", "Chauffage · assigné à l’équipe")}</small></div>
          <div className={s.cardFoot}><Check size={13}/>{t("Resident kept informed", "Résident informé")}</div>
        </>}
      </div>
      <div className={s.channels}><PhoneCall size={14}/><MessageCircle size={14}/><Mail size={14}/><span>{t("Calls · SMS · Email", "Appels · SMS · Courriel")}</span></div>
    </div>
  );
}

export function BuildingScene({view, fr = false}: {view: View; fr?: boolean}) {
  const stage = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setReduced(mq.matches);
    let intersecting = false;
    const sync = () => setVisible(intersecting && !document.hidden);
    const io = new IntersectionObserver(([entry]) => { intersecting = entry.isIntersecting; sync(); });
    io.observe(el);
    motion();
    mq.addEventListener("change", motion);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); mq.removeEventListener("change", motion); document.removeEventListener("visibilitychange", sync); };
  }, []);
  const stopped = paused || reduced || !visible;
  useEffect(() => {
    if (stopped) return;
    const timer = window.setInterval(() => setPhase(p => (p + 1) % 3), 4400);
    return () => window.clearInterval(timer);
  }, [stopped]);
  const connect = view === "connect";
  const names = connect
    ? [local(fr, "Chat", "Clavardage"), local(fr, "Callback", "Rappel"), local(fr, "Tour booked", "Visite réservée")]
    : [local(fr, "Intake", "Demande"), local(fr, "Handoff", "Transfert"), local(fr, "Ticket", "Billet")];
  const icons = connect ? [MessageCircle, PhoneCall, CalendarCheck] : [PhoneCall, Headset, TicketCheck];
  const label = paused ? local(fr, "Play animation", "Reprendre l’animation") : local(fr, "Pause animation", "Suspendre l’animation");
  return (
    <div ref={stage} className={s.stage} data-view={view} data-phase={phase} data-paused={stopped}>
      <div className={s.header}>
        <small>{local(fr, "Interactive preview", "Aperçu interactif")}</small>
        {!reduced && <button className={s.control} type="button" aria-label={label} title={label} onClick={() => setPaused(p => !p)}>
          {paused ? <Play size={14}/> : <Pause size={14}/>}
        </button>}
      </div>
      {connect ? <ConnectVisual phase={phase} fr={fr} paused={stopped}/> : <AssistVisual phase={phase} fr={fr} paused={stopped}/>}
      <div className={s.timeline} aria-label={local(fr, "Choose a step", "Choisir une étape")}>
        {names.map((name, i) => { const Icon = icons[i]; return <button key={i} type="button" aria-pressed={phase === i} onClick={() => {setPaused(true); setPhase(i);}}><Icon size={16}/>{name}</button>; })}
      </div>
      <small className={s.demoHint}>{local(fr, "Example workflow · No live calls or messages", "Exemple · Aucun appel ni message réel")}</small>
    </div>
  );
}
