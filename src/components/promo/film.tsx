"use client";
import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { PromoReel } from "./promo-reel";
import { usePromo } from "./promo-context";
import { Pause, Play, RotateCcw } from "lucide-react";
const chapters = [
  [
    "The building",
    "Inside Unit 604.",
    "Follow one maintenance request from the resident’s phone to the completed repair.",
    "/platform/",
  ],
  [
    "The request",
    "The ceiling bulb burns out.",
    "The resident messages Lya, who opens a work order for Unit 604.",
    "/?role=resident#workspace",
  ],
  [
    "Assignment",
    "The manager assigns the job.",
    "Maintenance gets the unit number, the location of the light and the resident’s message.",
    "/platform/#work-orders",
  ],
  [
    "Repair",
    "The light comes back on.",
    "Maintenance replaces the bulb, tests the light and marks the job complete.",
    "/platform/#work-orders",
  ],
  [
    "Confirmation",
    "“It’s working again. Thanks!”",
    "Lya notifies the resident, who confirms the fix. The repair stays in Unit 604’s history.",
    "/residents/",
  ],
];
const compact = () => window.matchMedia("(max-width: 700px), (pointer: coarse) and (max-height: 600px)").matches;

function Film() {
  const { closePromo } = usePromo();
  const ref = useRef<HTMLVideoElement>(null);
  const [time, update] = useState(0),
    [playing, set] = useState(false),
    [failed, fail] = useState(false);
  const idx = Math.min(4, Math.floor(time / 3)),
    c = chapters[idx];
  if (failed) return <PromoReel autoPlay theater />;
  return (
    <div className="film">
      <div className="film-scene">
        <video
          ref={ref}
          autoPlay
          muted
          playsInline
          preload="auto"
          poster="/models/tower.webp"
          onError={() => fail(true)}
          onTimeUpdate={({ currentTarget }) => {
            const t = currentTarget.currentTime;
            if (Number.isFinite(t)) update(Math.max(0, Math.min(15, t)));
          }}
          onEnded={() => {
            set(false);
            update(15);
            if (compact()) closePromo();
          }}
          onPlay={() => set(true)}
          onPause={() => set(false)}
          src="/models/tour.mp4"
          aria-label="Animated building walkthrough with on-screen descriptions"
        />
        <div key={c[0]}>
          <small>
            0{idx + 1} / 05　·　{c[0]}
          </small>
          <h3>{c[1]}</h3>
          <p>{c[2]}</p>
          <a href={c[3]}>Explore this workflow →</a>
        </div>
      </div>
      <div className="film-controls">
        <button
          onClick={() => (playing ? ref.current?.pause() : ref.current?.play().catch(() => set(false)))}
          aria-label={playing ? "Pause tour" : "Play tour"}
        >
          {playing ? <Pause /> : time >= 14.99 ? <RotateCcw /> : <Play />}
        </button>
        <input
          type="range"
          aria-label="Tour position"
          min="0"
          max="15"
          step=".05"
          value={time}
          onChange={(e) => {
            ref.current!.currentTime = +e.target.value;
            update(+e.target.value);
          }}
        />
        <span>0:{String(Math.floor(time)).padStart(2, "0")} / 0:15</span>
      </div>
      <div className="film-jump">
        {chapters.map(([name], i) => (
          <button
            key={name}
            aria-pressed={i === idx}
            onClick={() => {
              ref.current!.currentTime = i * 3;
              update(i * 3);
            }}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Cinema() {
  const { open, setOpen } = usePromo(),
    [product, choose] = useState(false);
  const restore = useRef<number | null>(null);
  return (
    <Dialog
      open={open}
      onOpenChangeComplete={(visible) => {
        if (!visible && restore.current !== null) {
          const top = restore.current;
          restore.current = null;
          window.scrollTo({ top, behavior: "instant" });
        }
      }}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) choose(false);
      }}
    >
      <DialogContent
        className="cinema"
        initialFocus={() => {
          if (compact()) restore.current = window.scrollY;
          return true;
        }}
      >
        <DialogTitle className="sr-only">Vilar walkthrough</DialogTitle>
        <div className="film-tabs">
          <button aria-pressed={!product} onClick={() => choose(false)}>
            Building tour
          </button>
          <button aria-pressed={product} onClick={() => choose(true)}>
            Product demo
          </button>
        </div>
        {product ? <PromoReel theater autoPlay /> : <Film />}
      </DialogContent>
    </Dialog>
  );
}
