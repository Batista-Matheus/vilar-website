"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RotateCw,
  Pause,
  Play,
  Wrench,
  FileCheck2,
  CalendarClock,
} from "lucide-react";
import type { mount } from "./stage";
import s from "./showcase.module.css";

const query = "(prefers-reduced-motion: reduce)";
function subscribe(cb: () => void) {
  const m = matchMedia(query);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
const reduced = () => matchMedia(query).matches;
export function Showcase({ fr = false, alert }: { fr?: boolean; alert?: number }) {
  const price = alert === undefined;
  const [view, show] = useState(0),
    [play, setPlay] = useState<boolean | null>(null),
    [failed, fail] = useState(false);
  const paused = useSyncExternalStore(subscribe, reduced, () => true);
  const run = play ?? !paused;
  const selected = alert ?? view;
  const t = (en: string, f: string) => (fr ? f : en);
  const names = price
    ? ["Vilar OS", "Vilar Essentials", "Lya AI"]
    : [
        t("Unit 703", "Logement 703"),
        t("Manager’s office", "Bureau de gestion"),
        t("Unit 404", "Logement 404"),
      ];
  const Pin = [Wrench, FileCheck2, CalendarClock][selected];
  const el = useRef<HTMLCanvasElement>(null),
    tag = useRef<HTMLDivElement>(null),
    drag = useRef<number | null>(null);
  const engine = useRef<ReturnType<typeof mount> | null>(null),
    state = useRef({ selected, run });
  useEffect(() => {
    state.current = { selected, run };
    engine.current?.set(selected, run);
  }, [selected, run]);
  useEffect(() => {
    const canvas = el.current!;
    let live = true;
    function lost() {
      if (!live) return;
      engine.current?.dispose();
      engine.current = null;
      delete canvas.dataset.ready;
      fail(true);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./stage")
          .then(({ mount }) => {
            if (!live) return;
            engine.current = mount(canvas, price, tag.current, () => show((v) => (v + 1) % 3));
            engine.current.set(state.current.selected, state.current.run);
          })
          .catch(lost);
      },
      { rootMargin: "240px" },
    );
    observer.observe(canvas);
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      live = false;
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      engine.current?.dispose();
      engine.current = null;
    };
  }, [price]);
  function turn(n: number) {
    setPlay(false);
    engine.current?.turn(n);
  }
  function step(n: number) {
    if (price) {
      show((v) => (v + n + 3) % 3);
      setPlay(false);
    } else turn(0.49 * n);
  }
  const Left = price ? ChevronLeft : RotateCcw,
    Right = price ? ChevronRight : RotateCw;
  const name = names[selected];
  const poster = "/architecture/" + (price ? "plans" : "building") + "-" + selected + ".webp";
  return (
    <div className={price ? s.plans : s.monitor}>
      <div className={s.viewport} style={{ backgroundImage: "url(" + poster + ")" }}>
        <canvas
          className={s.view}
          ref={el}
          tabIndex={failed ? -1 : 0}
          role="img"
          aria-label={
            name +
            " · " +
            t(
              "3D view. Drag or use the arrow keys to rotate.",
              "Vue 3D. Glissez ou utilisez les flèches pour tourner.",
            )
          }
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              turn(e.key === "ArrowLeft" ? -0.43 : 0.43);
            }
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || failed) return;
            drag.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current !== null && e.isPrimary && Math.abs(e.clientX - drag.current) > 1) {
              turn((e.clientX - drag.current) * 0.011);
              drag.current = e.clientX;
            }
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        />
        {!price && (
          <div ref={tag} className={s.pin} aria-hidden>
            <span>
              <Pin size={14} />
              {name}
            </span>
          </div>
        )}
      </div>
      <div className={s.dial}>
        <span>{name}</span>
        {(price || !failed) && (
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={
              price ? t("Previous product", "Produit précédent") : t("Rotate left", "Tourner à gauche")
            }
          >
            <Left size={17} />
          </button>
        )}
        {!failed && (
          <button
            type="button"
            onClick={() => setPlay(!run)}
            aria-label={
              run
                ? t("Pause animation", "Suspendre l’animation")
                : t("Play animation", "Lancer l’animation")
            }
          >
            {run ? <Pause size={15} /> : <Play size={15} />}
          </button>
        )}
        {(price || !failed) && (
          <button
            type="button"
            onClick={() => step(1)}
            aria-label={
              price ? t("Next product", "Produit suivant") : t("Rotate right", "Tourner à droite")
            }
          >
            <Right size={17} />
          </button>
        )}
      </div>
    </div>
  );
}
