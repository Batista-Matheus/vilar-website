"use client";
import { ModelDiorama, towerIndex, towerRoles } from "@/components/shared/model-diorama";
import {hasScene, MotionScene} from "@/components/heroes/motion-scenes";
import { usePathname } from "next/navigation";
import { useState, useEffect, type ReactNode } from "react";
import {
  Play,
  ArrowUpRight,
  Layers,
  Box,
  ChevronRight,
  ChevronLeft,
  Search,
  Pause,
} from "lucide-react";
import { usePromo } from "@/components/promo/promo-context";

import { LyaOrb } from "@/components/brand/lya-orb";
import { useSyncExternalStore } from "react";
const reducedQuery = "(prefers-reduced-motion: reduce)";
function listenForMotion(callback: () => void) {
  const media = window.matchMedia(reducedQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change",callback);
}

type Point = [string, string, string?];
const locations: Record<string, ["tower" | "garage", Point[]]> = {
  platform: [
    "tower",
    [
      [
        towerRoles.en[towerIndex.resident],
        "A resident in Unit 604 reports a burnt-out ceiling light.",
        "#work-orders",
      ],
      [towerRoles.en[towerIndex.manager], "Review repeat repairs and upcoming deadlines.", "#monitor"],
      [towerRoles.en[towerIndex.headOffice], "Compare budgets and approvals.", "#head-office"],
    ],
  ],
  "parking-lockers": [
    "garage",
    [
      ["P04 · Available", "Select a vacant stall on the garage plan."],
      ["Locker row", "Link storage to the right suite."],
      [
        "Resident vehicle",
        "Check a licence plate against an assignment.",
      ],
    ],
  ],
};
function IndexSearch() {
  const [q, query] = useState(""),
    [list, save] = useState<{ id: string; title: string; body: string }[]>([]);
  useEffect(() => {
    // Index the document after its articles have mounted.
    const frame = requestAnimationFrame(() => {
      save(Array.from(document.querySelectorAll("main article[id]"), (el) => ({
        id: el.id,
        title: el.querySelector("h2")?.textContent || "",
        body: el.textContent || "",
      })));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const hits = list.filter((l) =>
    l.body.toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <div className="indexer">
      <label>
        <Search size={19} />
        <input
          type="search"
          placeholder="Search this document"
          aria-label="Search this document"
          value={q}
          onChange={(e) => query(e.target.value)}
        />
      </label>
      <div>
        {hits.map((l) => (
          <a href={"#" + l.id} key={l.id}>
            <span>{l.title}</span>
            <ArrowUpRight size={16} />
          </a>
        ))}
        {q.trim() && list.length > 0 && hits.length === 0 && <p>No matching sections. Try another term.</p>}
      </div>
    </div>
  );
}
function LyaPortrait() {
  const [paused, stop] = useState<boolean | undefined>(undefined);
  const reduce = useSyncExternalStore(listenForMotion, () => window.matchMedia(reducedQuery).matches, () => false);
  const still = paused ?? !!reduce;
  return (
    <div className="portrait">
      <LyaOrb size={318} paused={paused} />
      <button onClick={() => stop(!still)}>
        {still ? <Play size={16} /> : <Pause size={16} />}
        {still ? "Play" : "Pause"} animation
      </button>
    </div>
  );
}
export function Showroom({ children }: { children?: ReactNode }) {
  const page = usePathname().split("/")[1],
    { openPromo } = usePromo();
  const [index, set] = useState(0),
    [screen, show] = useState(false);
  const data = locations[page];
  if (page === "terms" || page === "privacy") return <IndexSearch key={page} />;
  if (page === "pricing") return <>{children}</>;
  if (hasScene(page)) return <MotionScene key={page} page={page}>{children}</MotionScene>;
  if (!data && page !== "ask-lya") return <>{children}</>;
  const [model, points] = data ?? ["tower", []];
  const point = points[index] || points[0];
  const destination = point?.[2] || "#example";
  return (
    <div className="showroom">
      {screen ? (
        <div className="model-ui">{children}</div>
      ) : point ? (
        <>
          <ModelDiorama
            model={model}
            labels={points.map(([title]) => title)}
            active={index}
            onSelect={set}
          />
          <div className="model-note">
            <button
              aria-label="Previous scene detail"
              onClick={() => set((index + points.length - 1) % points.length)}
            >
              <ChevronLeft size={19} />
            </button>
            <div key={point[0]} aria-live="polite">
              <strong>{point[0]}</strong>
              <p>{point[1]}</p>
            </div>
            <a aria-label={"Open " + point[0]} href={destination}>
              <ArrowUpRight size={18} />
            </a>
            <button
              aria-label="Next scene detail"
              onClick={() => set((index + 1) % points.length)}
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </>
      ) : (
        <LyaPortrait />
      )}
      <div className="model-tools">
        {children && (
          <button onClick={() => show(!screen)}>
            {screen ? <Box size={16} /> : <Layers size={16} />}
            {screen
              ? page === "ask-lya"
                ? "Lya"
                : "Building view"
              : "Product view"}
          </button>
        )}
        {page==="platform" && <button onClick={openPromo}>
          <Play size={14} fill="currentColor" /> Watch tour · 15s
        </button>}
      </div>
    </div>
  );
}
