"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useState } from "react";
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
}: {
  className?: string;
  autoPlay?: boolean;
  compact?: boolean;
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

  const overallProgress = useMemo(
    () => (sceneIndex + progress) / promoScenes.length,
    [progress, sceneIndex],
  );

  if (PROMO_VIDEO_URL) {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-3xl border border-zinc-800 bg-obsidian shadow-[0_40px_80px_-24px_rgba(0,0,0,0.7)]",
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
        "overflow-hidden rounded-3xl border border-zinc-800 bg-obsidian shadow-[0_40px_80px_-24px_rgba(0,0,0,0.7)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-zinc-800 px-3 py-3 md:gap-3 md:px-4">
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
                      className="absolute inset-0 rounded-xl bg-brand"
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
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-zinc-800 text-white transition-colors hover:bg-white/5"
          aria-label={playing ? "Pause promo" : "Play promo"}
        >
          {playing ? (
            <Pause className="size-4" strokeWidth={1.75} />
          ) : (
            <Play className="size-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      <div
        className={cn(
          "relative w-full overflow-hidden",
          compact ? "aspect-[16/10]" : "aspect-video",
        )}
      >
        <PromoScene scene={sceneId} instanceId={instanceId} />
      </div>

      <div className="border-t border-zinc-800 px-4 py-3">
        <div className="mb-2 flex items-center justify-between gap-3 text-xs text-zinc-500">
          <span className="truncate font-medium text-zinc-300">
            {scene.title}
          </span>
          <span className="metric shrink-0">
            {String(sceneIndex + 1).padStart(2, "0")} / 04 · 20s
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
          <motion.div
            className="h-full rounded-full bg-brand"
            style={{ width: `${overallProgress * 100}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 24 }}
          />
        </div>
        <div className="mt-2 flex gap-1">
          {promoScenes.map((item, index) => (
            <div
              key={item.id}
              className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-800"
            >
              <motion.div
                className="h-full bg-brand/70"
                animate={{
                  width:
                    index < sceneIndex
                      ? "100%"
                      : index === sceneIndex
                        ? `${progress * 100}%`
                        : "0%",
                }}
                transition={{ duration: 0.1, ease: "linear" }}
              />
            </div>
          ))}
        </div>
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
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            aria-label="Close promo"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            className="relative z-10 my-auto w-full max-w-4xl"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-white">Watch 20s Promo</p>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="rounded-xl border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
              >
                Close
              </button>
            </div>
            <PromoReel autoPlay />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
