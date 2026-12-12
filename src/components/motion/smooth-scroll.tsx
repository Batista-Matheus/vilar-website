"use client";

/**
 * The site's only smooth-scroll engine: Lenis, driven by GSAP's ticker so
 * ScrollTrigger and Lenis read the same frame. Lenis was picked over
 * Locomotive Scroll because it keeps native scrolling (position: sticky,
 * find-in-page, anchor links and the scrollbar keep working) and is a fraction
 * of the size. Never mount a second engine.
 *
 * Under prefers-reduced-motion Lenis is not created at all: the page scrolls
 * natively and every choreography renders its final state.
 */
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { gsap, MOTION_QUERIES, ScrollTrigger } from "@/components/motion/gsap";

let instance: Lenis | null = null;

/** The live Lenis instance, or null under reduced motion / before mount. */
export function getLenis() {
  return instance;
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const query = window.matchMedia(MOTION_QUERIES.reduce);
    let teardown: (() => void) | null = null;

    const mount = () => {
      teardown?.();
      teardown = null;
      if (query.matches) {
        ScrollTrigger.refresh();
        return;
      }

      const lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        anchors: { offset: -80 },
        autoToggle: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        prevent: (node) => Boolean(node.closest?.('[role="dialog"], [data-lenis-prevent]')),
      });
      instance = lenis;

      const onScroll = () => ScrollTrigger.update();
      lenis.on("scroll", onScroll);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Measurements change once web fonts and late media land.
      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh).catch(() => {});
      window.addEventListener("load", refresh);

      teardown = () => {
        window.removeEventListener("load", refresh);
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.off("scroll", onScroll);
        lenis.destroy();
        if (instance === lenis) instance = null;
      };
    };

    mount();
    query.addEventListener("change", mount);
    return () => {
      query.removeEventListener("change", mount);
      teardown?.();
    };
  }, []);

  // New route: start at the top (unless a hash asks otherwise) and re-measure.
  useEffect(() => {
    if (!window.location.hash) instance?.scrollTo(0, { immediate: true, force: true });
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);

  return <>{children}</>;
}
