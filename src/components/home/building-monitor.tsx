"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CalendarClock,
  FileCheck2,
  RotateCcw,
  RotateCw,
  Wrench,
  Pause,
  Play,
} from "lucide-react";
import Link from "next/link";
import { drawTower } from "./tower-canvas";

const motionQuery = "(prefers-reduced-motion:reduce)";
function subscribe(cb: () => void) {
  const media = matchMedia(motionQuery);
  media.addEventListener("change", cb);
  return () => media.removeEventListener("change", cb);
}
const levels = [7, 0, 4];
export function BuildingMonitor({
  fr = false,
  detail = false,
}: {
  fr?: boolean;
  detail?: boolean;
}) {
  const t = (en: string, f: string) => (fr ? f : en);
  const [selected, select] = useState(0),
    [playing, play] = useState<boolean | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null),
    angle = useRef(0.61),
    target = useRef(0.61),
    drag = useRef<number | null>(null);
  const data = fr
    ? [
        [
          "Réparations répétées",
          "Logement 703",
          "Deux demandes de plomberie à des dates différentes en 30 jours. Lya signale la répétition à l’équipe.",
        ],
        [
          "Documents à renouveler",
          "Gestionnaire",
          "L’attestation de la WSIB du fournisseur expire dans 14 jours. Lya prévient le gestionnaire.",
        ],
        [
          "Échéances",
          "Logement 404",
          "Avec les modules correspondants, Lya signale les inspections dans les sept jours et les remises en état dans les deux jours.",
        ],
      ]
    : [
        [
          "Repeat repairs",
          "Unit 703",
          "Two plumbing requests on different days in 30 days. Lya flags the pattern for your team to investigate.",
        ],
        [
          "Vendor documents",
          "Building Manager",
          "The technician’s WSIB clearance expires in 14 days. Lya alerts the manager before the next visit.",
        ],
        [
          "Upcoming deadlines",
          "Unit 404",
          "With the relevant modules, Lya flags inspections due within a week and turnovers due within two days.",
        ],
      ];
  const icons = [Wrench, FileCheck2, CalendarClock];
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let id = 0,
      last = 0,
      visible = false,
      amount = 0;
    function tick(now: number) {
      id = 0;
      if (!visible || document.hidden) return;
      const dt = last
        ? Math.max(0, Math.min(0.048, (now - last) / 1000))
        : 1 / 60;
      last = now;
      const auto = playing ?? !reduced.matches;
      if (auto && drag.current === null) target.current += dt * 0.105;
      angle.current +=
        (target.current - angle.current) *
        (reduced.matches ? 1 : 1 - Math.exp(-dt * 11));
      amount = reduced.matches ? 1 : Math.min(1, amount + dt * 2.1);
      drawTower(
        ctx!,
        angle.current,
        levels[selected],
        1 - Math.pow(1 - amount, 3),
      );
      if (
        auto ||
        amount < 1 ||
        Math.abs(angle.current - target.current) > 0.0001
      )
        start();
    }
    function start() {
      if (!id && visible && !document.hidden) id = requestAnimationFrame(tick);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        last = 0;
        start();
      },
      { rootMargin: "120px" },
    );
    const ro = new ResizeObserver(([entry]) => {
      const size = Math.round(
        entry.contentRect.width * Math.min(devicePixelRatio, 1.7),
      );
      if (size && el.width !== size) {
        el.width = el.height = size;
        drawTower(ctx!, angle.current, levels[selected], 1);
      }
      start();
    });
    io.observe(el);
    ro.observe(el);
    el.addEventListener("vilar-rotate", start);
    reduced.addEventListener("change", start);
    document.addEventListener("visibilitychange", start);
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(id);
      el.removeEventListener("vilar-rotate", start);
      reduced.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", start);
    };
  }, [playing, selected]);
  function turn(by: number) {
    target.current += by;
    play(false);
    canvas.current?.dispatchEvent(new Event("vilar-rotate"));
  }
  const reduce = useSyncExternalStore(
    subscribe,
    () => matchMedia(motionQuery).matches,
    () => false,
  );
  const running = playing ?? !reduce;
  return (
    <section className="bm-monitor" id="monitor">
      <div className="v15-wrap">
        <div className="bm-stage">
          <canvas
            ref={canvas}
            width="800"
            height="800"
            tabIndex={0}
            role="img"
            aria-label={t(
              "3D building. Drag or use the left and right keys to rotate.",
              "Immeuble 3D. Glissez ou utilisez les touches gauche et droite pour tourner.",
            )}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                turn(e.key === "ArrowLeft" ? -0.38 : 0.38);
              }
            }}
            onPointerDown={(e) => {
              drag.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
              play(false);
            }}
            onPointerMove={(e) => {
              if (drag.current !== null) {
                turn((e.clientX - drag.current) * 0.009);
                drag.current = e.clientX;
              }
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          />
          <div className="bm-dial">
            <span aria-live="polite">{data[selected][1]}</span>
            <button
              type="button"
              aria-label={t("Rotate left", "Tourner à gauche")}
              onClick={() => turn(-0.6)}
            >
              <RotateCcw size={18} />
            </button>
            <button
              type="button"
              className={playing === null ? "bm-auto" : ""}
              aria-label={
                running
                  ? t("Pause rotation", "Suspendre la rotation")
                  : t("Start rotation", "Démarrer la rotation")
              }
              onClick={() => play(!running)}
            >
              {running ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              type="button"
              aria-label={t("Rotate right", "Tourner à droite")}
              onClick={() => turn(0.6)}
            >
              <RotateCw size={18} />
            </button>
          </div>
        </div>
        <div className="v15-copy">
          <span className="v15-tag">
            {t("Building Manager · Example", "Vue du gestionnaire · Exemple")}
          </span>
          <h2>
            {t(
              "What Lya watches between calls.",
              "Ce que Lya surveille entre les appels.",
            )}
          </h2>
          <div className="bm-items">
            {data.map(([name, place, desc], i) => {
              const Icon = icons[i];
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={selected === i}
                  onClick={() => {
                    if (i !== selected) {
                      select(i);
                      target.current = angle.current + 0.44;
                    }
                  }}
                >
                  <Icon size={20} />
                  <span>
                    <strong>{name}</strong>
                    {i === selected && <span>{desc}</span>}
                  </span>
                  <small>{place}</small>
                </button>
              );
            })}
          </div>
          <div className="ly-paths">
            <Link
              className="v15-text"
              href={detail ? (fr ? "/fr#decisions" : "/#decisions") : "#decisions"}
            >
              {t("Try a spending decision", "Essayer une approbation")}
            </Link>
            <Link
              className="v15-text"
              href={(fr ? "/fr" : "") + (detail ? "/pricing" : "/automations")}
            >
              {detail
                ? t("See plans", "Voir les forfaits")
                : t("Explore Lya Pro", "Découvrir Lya Pro")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
