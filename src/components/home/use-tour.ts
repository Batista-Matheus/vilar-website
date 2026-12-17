"use client";
import { useEffect, useRef, useState } from "react";

// Timecodes in the architectural film. Each stop is a camera move, a hold and a departure.
export const cuts = [0, 6.78, 13.99, 20.98, 27.96, 34.9];
export const arrivals = [0, 7.67, 15.4, 22.09, 28.86, 36.03];
export const exits = [5.0, 12.21, 19.95, 26.7, 33.55, 41.14];
export const END = exits[5];
export const floors = [13.86, 14.34, 20.48, 21.62, 27.31, 28.39, 34.17, 35.42];
// Keep range motion on the media clock. React only needs to update the copy
// when a chapter, floor, work log, clock second or completion state changes.
const labels = [
  ...cuts,
  ...floors,
  END - 0.07,
  ...arrivals.flatMap((start, i) =>
    [0.22, 0.49, 0.76].map((k) => start + (exits[i] - start) * k),
  ),
].sort((a, b) => a - b);
function labelAt(t: number) {
  let n = 0;
  while (n < labels.length && t >= labels[n]) n++;
  return n * 100 + Math.floor(t);
}
type Mode = "entrance" | "tour" | "chapter" | "still" | "manual";
const clamp = (n: number) => Math.min(END, Math.max(0, n));
export function chapterAt(t: number) {
  let i = 0;
  while (i < 5 && t >= cuts[i + 1]) i++;
  return i;
}
type Controls = {
  play: () => void;
  pause: () => void;
  visit: (i: number) => void;
  seek: (t: number) => void;
  start: () => void;
};
export function useTour(autoStart = false) {
  const slider = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLElement>(null),
    stage = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLVideoElement>(null),
    movie = useRef<HTMLVideoElement>(null);
  const controls = useRef<Controls | null>(null);
  const [time, setTime] = useState(0),
    [mode, setMode] = useState<Mode>("entrance");
  const [cover, setCover] = useState(true),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = root.current!,
      frame = stage.current!,
      v = movie.current!,
      a = intro.current!;
    const pref = window.matchMedia("(prefers-reduced-motion: reduce)");
    let state: Mode = "entrance",
      ambient = true,
      alive = true,
      job = 0,
      goal = 0,
      drawn = -1,
      copy = -1,
      seekTarget = -1;
    let stop = END,
      expected = -100,
      anchor = 0,
      span = 0,
      carry = 0,
      until = 0,
      last = 0;
    let active = true,
      suspended = false;
    function layout() {
      const top = parseFloat(getComputedStyle(frame).top) || 0;
      anchor =
        window.scrollY +
        el.getBoundingClientRect().top -
        (top || document.querySelector("header")?.offsetHeight || 0);
      span = Math.max(0, el.offsetHeight - frame.offsetHeight);
    }
    function display(t: number) {
      const step = Math.round(t * 60) / 60;
      if (drawn !== step) {
        drawn = step;
        if (slider.current) {
          slider.current.value = String(t);
          slider.current.style.backgroundSize =
            (100 * t) / END + "% 3px, 100% 3px";
        }
      }
      const label = labelAt(t);
      if (label !== copy) {
        copy = label;
        setTime(t);
      }
    }
    function set(s: Mode) {
      state = s;
      setMode(s);
    }
    function showIntro(on: boolean) {
      ambient = on;
      setCover(on);
      if (on) v.pause();
      else a.pause();
    }
    function pause() {
      a.pause();
      v.pause();
      set("still");
      suspended = false;
    }
    function seekMedia(t: number) {
      goal = clamp(t);
      if (v.error) display(goal);
      seekTarget = goal;
      if (v.readyState > 0 && !v.seeking) {
        if (Math.abs(v.currentTime - goal) > 0.016) v.currentTime = goal;
        else display(goal);
        seekTarget = -1;
      }
    }
    function ready() {
      if (seekTarget >= 0) seekMedia(seekTarget);
      if (!ambient && !v.seeking && v.readyState >= 2) display(v.currentTime);
    }
    function movePage(t: number) {
      if (!span) return;
      const y = Math.round(anchor + (span * t) / END);
      if (Math.abs(y - window.scrollY) < 1) return;
      expected = y;
      window.scrollTo({ top: y, behavior: "instant" });
    }
    function run(media: HTMLVideoElement) {
      if (document.hidden || !active) {
        suspended = true;
        return;
      }
      media.play().catch((err) => {
        if (!alive || err.name === "AbortError" || media !== (ambient ? a : v))
          return;
        set("still");
      });
    }
    function begin(t: number, part = -1) {
      const position = clamp(t);
      suspended = false;
      seekTarget = -1;
      showIntro(false);
      set(part === -1 ? "tour" : "chapter");
      stop = part === -1 ? END : exits[part];
      if (v.error) display(position);
      carry = 0;
      v.currentTime = position;
      movePage(position);
      run(v);
    }
    function seek(t: number) {
      pause();
      showIntro(false);
      carry = 0;
      seekMedia(t);
      movePage(goal);
    }
    function visit(i: number) {
      layout();
      if (!span && window.scrollY > anchor + 5)
        window.scrollTo({ top: anchor, behavior: "instant" });
      if (i === 0) {
        pause();
        showIntro(true);
        display(0);
        movePage(0);
        a.currentTime = 0;
        if (!pref.matches) {
          set("entrance");
          run(a);
        }
      } else if (pref.matches) seek(exits[i] - 0.045);
      else begin(cuts[i] + 0.08, i);
    }
    function start() {
      if (!ambient) {
        begin(0);
        return;
      }
      // The entrance clip runs forwards and back. Join the long take at the matching pose.
      const pos = Math.min(a.currentTime, Math.max(0, 10 - a.currentTime));
      begin(pos);
    }
    function play() {
      if (ambient) start();
      else begin(v.currentTime >= END - 0.1 ? 0 : v.currentTime);
    }
    controls.current = { play, pause, visit, seek, start };
    function onScroll() {
      if (!span) return;
      const y = window.scrollY;
      if (Math.abs(y - expected) <= 1.1) return;
      expected = -100;
      const raw = (END * (y - anchor)) / span;
      if (raw < -0.2 || raw > END + 0.5) {
        if (state === "tour" || state === "chapter") pause();
        return;
      }
      if (ambient && raw < 0.08) return;
      if (ambient) {
        carry = Math.min(a.currentTime, Math.max(0, 10 - a.currentTime));
        if (raw > 1.4) carry = 0;
        showIntro(false);
      }
      if (raw < 0.08) {
        visit(0);
        return;
      }
      if (state !== "manual") {
        v.pause();
        suspended = false;
        set("manual");
      }
      // Decay the offset by the lobby so the first wheel motion does not restart the orbit.
      goal = clamp(raw + carry * Math.max(0, 1 - raw / cuts[1]));
      until = performance.now() + 600;
      if (v.error) display(goal);
      else if (!v.readyState || Math.abs(goal - v.currentTime) > 7) {
        seekTarget = goal;
        if (v.networkState === HTMLMediaElement.NETWORK_IDLE && !v.readyState)
          v.load();
        ready();
      }
    }
    function tick(now: number) {
      const dt = Math.min(90, now - last);
      last = now;
      if (active && !document.hidden) {
        if (state === "tour" || state === "chapter") {
          const t = v.currentTime;
          if (t >= stop - 0.012 || v.ended) {
            pause();
            display(stop);
            movePage(stop);
          } else if (!v.seeking) {
            display(t);
            movePage(t);
          }
        } else if (
          state === "manual" &&
          now <= until + 60 &&
          !v.seeking &&
          v.readyState > 0
        ) {
          const diff = goal - v.currentTime;
          const delta =
            Math.abs(diff) < 0.095 || now >= until
              ? diff
              : diff * (1 - Math.exp(-dt / 67));
          const next = clamp(v.currentTime + delta);
          if (Math.abs(delta) > 0.011) {
            v.currentTime = next;
          }
        }
      }
      job = requestAnimationFrame(tick);
    }
    function visibility() {
      const media = ambient ? a : v;
      if (document.hidden || !active) {
        if (!media.paused) {
          suspended = true;
          media.pause();
        }
      } else if (suspended && state !== "still" && state !== "manual") {
        suspended = false;
        run(media);
      }
    }
    function preference() {
      layout();
      if (pref.matches) pause();
      else if (ambient) {
        set("entrance");
        run(a);
      }
    }
    function moved() {
      layout();
      if (
        span > 0 &&
        Math.abs(window.scrollY - expected) > 2 &&
        window.scrollY >= anchor + 2
      )
        onScroll();
    }
    function mediaError() {
      pause();
      setFailed(true);
    }
    const io = new IntersectionObserver(
      (entries) => {
        active = entries[0].isIntersecting;
        visibility();
      },
      { threshold: 0 },
    );
    io.observe(frame);
    const resize = new ResizeObserver(moved);
    resize.observe(el);
    resize.observe(frame);
    document.addEventListener("visibilitychange", visibility);
    pref.addEventListener("change", preference);
    v.addEventListener("loadedmetadata", ready);
    v.addEventListener("seeked", ready);
    v.addEventListener("error", mediaError);
    window.addEventListener("scroll", onScroll, { passive: true });
    layout();
    if (autoStart && !pref.matches) begin(0);
    else if (window.scrollY > anchor + 2 && span > 0) onScroll();
    else preference();
    job = requestAnimationFrame(tick);
    return () => {
      alive = false;
      controls.current = null;
      a.pause();
      v.pause();
      cancelAnimationFrame(job);
      resize.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", visibility);
      pref.removeEventListener("change", preference);
      v.removeEventListener("loadedmetadata", ready);
      v.removeEventListener("seeked", ready);
      v.removeEventListener("error", mediaError);
    };
  }, [autoStart]);
  return {
    root,
    slider,
    stage,
    intro,
    movie,
    cover,
    controls,
    time,
    failed,
    mode,
    index: chapterAt(time),
  };
}
