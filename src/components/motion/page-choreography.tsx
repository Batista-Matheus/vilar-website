"use client";

/**
 * Site-wide choreography, re-run on every route. Pages opt in with data
 * attributes instead of each wiring its own timelines:
 *
 *   [data-split-hero]      first-paint heading: words rise in a composed intro
 *   [data-hero-item]       intro supporting copy / CTAs (transform only, never hidden)
 *   [data-hero-visual]     intro media: rises and settles after the heading
 *   [data-split="rise"]    section heading: words rise when it scrolls in
 *   [data-split="scrub"]   statement: words brighten with scroll position
 *   [data-rise]            block that fades up when it scrolls in
 *   [data-rule]            hairline that draws across when it scrolls in
 *
 * Under prefers-reduced-motion nothing is set up: every element is already in
 * its final state in the markup, and the CSS pre-hide only exists while the
 * `js-motion` class is on <html> (never added under reduced motion).
 */
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { gsap, MOTION_QUERIES, ScrollTrigger, useGSAP } from "@/components/motion/gsap";

export function PageChoreography() {
  const pathname = usePathname();
  const root = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const main = document.querySelector("main");
      if (!main) return;
      root.current = main;
      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES.motion, () => {
        const q = <T extends Element = HTMLElement>(sel: string) =>
          Array.from(main.querySelectorAll<T>(sel));

        /* ── Intro ─────────────────────────────────────────────────── */
        const heroWords = q("[data-split-hero] .split-word");
        const heroItems = q("[data-hero-item]");
        const heroVisual = q("[data-hero-visual]");

        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        if (heroWords.length) {
          intro.fromTo(
            heroWords,
            // y: 0 overrides the CSS pre-hide GSAP would otherwise read as an offset.
            { y: 0, yPercent: 112, rotate: 4 },
            { y: 0, yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.055, clearProps: "transform" },
            0.05,
          );
        }
        if (heroItems.length) {
          intro.fromTo(
            heroItems,
            { y: 18 },
            { y: 0, duration: 1, stagger: 0.07, clearProps: "transform" },
            0.25,
          );
        }
        if (heroVisual.length) {
          intro.fromTo(
            heroVisual,
            { autoAlpha: 0, y: 48, scale: 0.97 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, clearProps: "transform,opacity,visibility" },
            0.35,
          );
        }
        // Hand the first frame over from the CSS pre-hide to GSAP.
        document.documentElement.classList.add("motion-ready");

        /* ── Section headings: word by word ────────────────────────── */
        for (const heading of q("[data-split='rise']:not([data-split-hero])")) {
          const words = heading.querySelectorAll(".split-word");
          gsap.fromTo(
            words,
            { yPercent: 112 },
            {
              yPercent: 0,
              duration: 1.05,
              stagger: 0.04,
              scrollTrigger: { trigger: heading, start: "top 88%", once: true },
            },
          );
        }

        /* ── Statements that brighten with scroll ──────────────────── */
        for (const statement of q("[data-split='scrub']")) {
          const words = statement.querySelectorAll(".split-word");
          gsap.fromTo(
            words,
            // 0.45 keeps the dim words at >= 3:1 (large text) on light and dark grounds.
            { opacity: 0.45 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.12,
              scrollTrigger: {
                trigger: statement,
                start: "top 82%",
                end: "bottom 45%",
                scrub: 0.6,
              },
            },
          );
        }

        /* ── Blocks and hairlines ──────────────────────────────────── */
        const risers = q("[data-rise]");
        gsap.set(risers, { autoAlpha: 0, y: 36 });
        ScrollTrigger.batch(risers, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 1.1,
              stagger: 0.08,
              clearProps: "transform",
            }),
        });

        for (const rule of q("[data-rule]")) {
          gsap.fromTo(
            rule,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 1.4,
              ease: "expo.inOut",
              transformOrigin: "left center",
              scrollTrigger: { trigger: rule, start: "top 92%", once: true },
            },
          );
        }
      });

      mm.add(MOTION_QUERIES.reduce, () => {
        document.documentElement.classList.add("motion-ready");
      });

      return () => mm.revert();
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
