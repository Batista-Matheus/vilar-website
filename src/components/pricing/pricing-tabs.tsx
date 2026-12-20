"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AudioLines, Building2, Pause, Play } from "lucide-react";
import { LyaOrb } from "../brand/lya-orb";
import { Showcase } from "../architecture/showcase";
import s from "./product-comparison.module.css";

const destinations: Record<string, boolean> = {
  "lya-ai": false,
  "plan-3": false,
  "plan-0": false,
  "plan-1": false,
  modules: false,
  vilar: true,
  "vilar-os": true,
  "plan-2": true,
  essentials: true,
  permanent: true,
  licence: true,
  "self-hosting": true,
  enterprise: true,
};
const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribe(fn: () => void) {
  const mq = matchMedia(reducedQuery);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
}

function Orb({ fr }: { fr: boolean }) {
  const reduced = useSyncExternalStore(
    subscribe,
    () => matchMedia(reducedQuery).matches,
    () => true,
  );
  const [paused, setPaused] = useState<boolean | null>(null);
  const stop = paused ?? reduced;
  return (
    <div className={s.orb}>
      <LyaOrb state="speaking" size={173} paused={stop} decorative />
      <button
        type="button"
        onClick={() => setPaused(!stop)}
        aria-label={
          stop
            ? fr
              ? "Animer la sphère"
              : "Play animation"
            : fr
              ? "Suspendre l’animation"
              : "Pause animation"
        }
      >
        {stop ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </div>
  );
}

export function PricingTabs({
  fr,
  vilar,
  choose,
}: {
  fr: boolean;
  vilar: boolean;
  choose: (v: boolean) => void;
}) {
  const t = (en: string, f: string) => (fr ? f : en);
  useEffect(() => {
    let frame = 0;
    function reveal() {
      const id = location.hash.slice(1);
      if (!id) {
        choose(false);
        return;
      }
      const target = document.getElementById(id);
      if (!target || !target.closest("#plans")) return;
      // Wait for React to unhide the destination before measuring its position.
      if (Object.hasOwn(destinations, id) && destinations[id] !== vilar) {
        choose(destinations[id]);
        return;
      }
      // A fragment may refer to a calculator inside a collapsed panel.
      const fold = target.closest("details");
      if (fold) fold.open = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const anchor = ["lya-ai", "vilar", "vilar-os"].includes(id)
          ? document.getElementById("plans")
          : target;
        anchor?.scrollIntoView({ block: "start", behavior: "instant" });
      });
    }
    function follow(e: MouseEvent) {
      if (e.button !== 0 || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (
        !(a instanceof HTMLAnchorElement) ||
        a.pathname !== location.pathname ||
        a.origin !== location.origin ||
        !a.hash ||
        a.target
      )
        return;
      const target = document.getElementById(a.hash.slice(1));
      if (!target?.closest("#plans")) return;
      // Next links may update history without emitting hashchange.
      e.preventDefault();
      if (location.hash !== a.hash) {
        location.hash = a.hash;
      } else reveal();
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    document.addEventListener("click", follow, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", reveal);
      document.removeEventListener("click", follow, true);
    };
  }, [choose, vilar]);
  function activate(tab: boolean) {
    const hash = tab ? "#vilar" : "#lya-ai";
    if (location.hash !== hash) {
      window.history.pushState(null, "", hash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
    choose(tab);
  }
  return (
    <div className={s.intro}>
      <div className={s.heading}>
        <small>{t("PLANS & PRICING", "FORFAITS ET TARIFS")}</small>
        <h1>{t("Find your plan.", "Trouvez votre forfait.")}</h1>
        <p>
          {vilar
            ? t(
                "Manage your rentals or run an entire building.",
                "Gérez vos logements ou les opérations d’un immeuble.",
              )
            : t(
                "Choose how Lya handles calls, messages and repairs.",
                "Choisissez comment Lya gère les appels, les messages et les réparations.",
              )}
        </p>
        <div
          className={s.tabs}
          role="tablist"
          aria-label={t("Pricing by product", "Tarifs par produit")}
        >
          {([false, true] as const).map((tab) => {
            const id = tab ? "vilar" : "lya";
            const Icon = tab ? Building2 : AudioLines;
            return (
              <button
                role="tab"
                key={id}
                id={id + "-tab"}
                aria-selected={vilar === tab}
                aria-controls={tab ? "vilar" : "lya-ai"}
                tabIndex={vilar === tab ? 0 : -1}
                type="button"
                onClick={() => activate(tab)}
                onKeyDown={(e) => {
                  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
                  e.preventDefault();
                  const target = e.key === "Home" ? false : e.key === "End" ? true : !tab;
                  activate(target);
                  document
                    .getElementById(target ? "vilar-tab" : "lya-tab")
                    ?.focus({ preventScroll: true });
                }}
              >
                <Icon size={19} aria-hidden />
                {tab ? "Vilar" : "Lya AI"}
              </button>
            );
          })}
        </div>
      </div>
      <div className={s.art}>{vilar ? <Showcase fr={fr} /> : <Orb fr={fr} />}</div>
    </div>
  );
}
