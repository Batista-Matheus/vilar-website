"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Maximize2, Pause, Play, X } from "lucide-react";
import { useCallback, useEffect, useId, useState } from "react";
import { PromoScene } from "@/components/promo/promo-scenes";
import {
  PROMO_SCENE_DURATION_MS,
  PROMO_VIDEO_URL,
  promoScenes,
  type PromoSceneId,
} from "@/lib/promo";
import { cn } from "@/lib/utils";

export function PromoReel({
  className,
  autoPlay = true,
  compact = false,
  theater = false,
  onRequestTheater,
}: {
  className?: string;
  autoPlay?: boolean;
  compact?: boolean;
  theater?: boolean;
  onRequestTheater?: () => void;
}) {
  const instanceId = useId();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [progress, setProgress] = useState(0);

  const scene = promoScenes[sceneIndex];
  const sceneId = scene.id as PromoSceneId;

  const goTo = useCallback((index: number) => {
    setSceneIndex(index);
    setProgress(0);
  }, []);

  useEffect(() => {
    if (!playing || PROMO_VIDEO_URL) return;
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const elapsed = now - started;
      const ratio = Math.min(1, elapsed / PROMO_SCENE_DURATION_MS);
      setProgress(ratio);
      if (ratio >= 1) {
        setSceneIndex((current) => (current + 1) % promoScenes.length);
        setProgress(0);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, sceneIndex]);

  if (PROMO_VIDEO_URL) {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-3xl border border-white/10 bg-obsidian shadow-[0_40px_80px_-24px_rgba(0,0,0,0.7)]",
          className,
        )}
      >
        <div className="relative aspect-video w-full">
          <iframe
            src={PROMO_VIDEO_URL}
            title="Vilar product promo"
            className="absolute inset-0 h-full w-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-3xl border border-white/10 bg-obsidian shadow-[0_40px_80px_-24px_rgba(0,0,0,0.75)]",
        theater && "rounded-2xl border-[#65A30D]/30 shadow-[0_0_0_1px_rgba(101,163,13,0.2)]",
        className,
      )}
    >
      {/* Segmented progress — top */}
      <div className="flex gap-1 bg-[#0a0a0c] px-3 pt-3">
        {promoScenes.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Go to ${item.label}`}
            onClick={() => {
              goTo(index);
              setPlaying(true);
            }}
            className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-800"
          >
            <motion.div
              className="h-full rounded-full bg-[#65A30D]"
              animate={{
                width:
                  index < sceneIndex
                    ? "100%"
                    : index === sceneIndex
                      ? `${progress * 100}%`
                      : "0%",
              }}
              transition={{ duration: 0.08, ease: "linear" }}
            />
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5 md:gap-3 md:px-4">
        <LayoutGroup id={`promo-scene-pills-${instanceId}`}>
          <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {promoScenes.map((item, index) => {
              const active = index === sceneIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    goTo(index);
                    setPlaying(true);
                  }}
                  className={cn(
                    "relative shrink-0 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition-colors md:px-3 md:text-xs",
                    active ? "text-obsidian" : "text-zinc-400 hover:text-white",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId={`promo-active-pill-${instanceId}`}
                      className="absolute inset-0 rounded-xl bg-[#65A30D]"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  ) : null}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="metric hidden text-[10px] text-zinc-500 sm:inline">
            {String(sceneIndex + 1).padStart(2, "0")} / 04 · 20s
          </span>
          {!theater && onRequestTheater ? (
            <button
              type="button"
              onClick={onRequestTheater}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-white/10 text-white transition-colors hover:bg-white/5"
              aria-label="Open fullscreen theater"
            >
              <Maximize2 className="size-4" strokeWidth={1.75} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            className="inline-flex size-9 items-center justify-center rounded-xl border border-white/10 text-white transition-colors hover:bg-white/5"
            aria-label={playing ? "Pause promo" : "Play promo"}
          >
            {playing ? (
              <Pause className="size-4" strokeWidth={1.75} />
            ) : (
              <Play className="size-4" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "relative w-full overflow-hidden",
          theater
            ? "aspect-[16/9] max-h-[min(78vh,52rem)]"
            : compact
              ? "aspect-[16/10]"
              : "aspect-video",
        )}
      >
        <PromoScene
          scene={sceneId}
          instanceId={instanceId}
          progress={progress}
        />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-2.5 text-xs text-zinc-500">
        <span className="truncate font-medium text-zinc-300">{scene.title}</span>
        <span className="shrink-0 text-[#65A30D]">app.vilaros.ca</span>
      </div>
    </div>
  );
}

export function PromoModalShell({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0"
            aria-label="Close promo theater"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            className="relative z-10 w-full max-w-6xl"
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">
                  Fullscreen Theater · 20s Promo
                </p>
                <p className="text-xs text-zinc-400">
                  Camera zoom · live cursor · Vilar OS
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
              >
                <X className="size-3.5" strokeWidth={1.75} />
                Close
              </button>
            </div>
            <PromoReel autoPlay theater />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
