"use client";
import { useState } from "react";
import { ScanLine, RotateCcw, Check } from "lucide-react";
const start = [
  "604",
  "308",
  "705",
  "",
  "1004",
  "",
  "1204",
  "906",
  "604",
  "705",
  "308",
  "",
  "906",
  "1004",
];
const space = (i: number) => (i < 8 ? "P0" : "L0") + (i < 8 ? i + 1 : i - 7);
export function ParkingDemo() {
  const [mapped, map] = useState(false),
    [values, save] = useState(start),
    [selected, select] = useState(3),
    [unit, write] = useState(""),
    [message, report] = useState("");
  function pick(i: number) {
    select(i);
    write(values[i]);
    report("");
  }
  function assign(v: string) {
    save(values.map((s, i) => (selected === i ? v : s)));
    write(v);
    report(
      space(selected) + (v ? " assigned to Unit " + v : " is now available"),
    );
  }
  return (
    <section className="lab" id="example">
      <div className="labgrid">
        <div>
          <span className="eyeline">AI floor plan mapping</span>
          <h2>Start with the plan you already have.</h2>
          <p>
            Upload your garage floor plan. Vilar AI outlines the parking stalls
            and storage lockers. Review the markings, then add unit numbers,
            vehicle details and assignments. Your team can see what’s available
            at a glance.
          </p>
          <div className="chips mt-6">
            <button
              aria-pressed={!mapped}
              onClick={() => {
                map(false);
                save(start);
                select(3);
                write("");
                report("");
              }}
            >
              <RotateCcw size={14} />
              Reset plan
            </button>
            <button aria-pressed={mapped} onClick={() => map(true)}>
              <ScanLine size={17} />
              Map sample plan
            </button>
          </div>
          <p className="mt-4 text-sm text-zinc-600">
            Interactive preview · Sample plan and assignments only. Select a
            marked space to try a change.
          </p>
        </div>
        <div className="garage">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <b>P1 · Sample garage</b>
            <span aria-live="polite">
              {mapped
                ? values.filter((v) => !v).length +
                  " free · " +
                  values.filter(Boolean).length +
                  " occupied"
                : "Original floor plan"}
            </span>
          </div>
          <div className={"plan " + (mapped ? "mapped" : "")}>
            {[0, 4, 8].map((n, k) => (
              <div key={n}>
                {k === 1 && <div className="lane">DRIVE AISLE　 →</div>}
                <div className={"spaces " + (k === 2 ? "lockers" : "")}>
                  {values.slice(n, k === 2 ? 14 : n + 4).map((v, j) => {
                    const i = n + j;
                    return (
                      <button
                        key={i}
                        disabled={!mapped}
                        className={v ? "taken" : "free"}
                        aria-pressed={selected === i && mapped}
                        onClick={() => pick(i)}
                      >
                        {mapped && (
                          <span>
                            {space(i)}
                            <small>{v || "Free"}</small>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          {mapped ? (
            <form
              className="assign"
              onSubmit={(e) => {
                e.preventDefault();
                if (unit.trim()) assign(unit.trim());
              }}
            >
              <label>
                {space(selected)} · Unit
                <input
                  required
                  maxLength={7}
                  aria-label="Unit number"
                  placeholder="804"
                  value={unit}
                  onChange={(e) => write(e.target.value)}
                />
              </label>
              <button disabled={!unit.trim()}>Assign</button>
              <button
                type="button"
                disabled={!values[selected]}
                onClick={() => assign("")}
              >
                Release
              </button>
              <small role="status">
                {message || "8 parking stalls · 6 storage lockers"}
              </small>
            </form>
          ) : (
            <p className="text-sm text-zinc-300">
              P1-garage.pdf · Ready for AI mapping
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
const shift = [
  [
    "8:00 AM",
    "Unit 604 · Plumbing",
    "A resident reports a dripping faucet.",
    "Review the work order",
    "The work order is ready for maintenance to schedule.",
  ],
  [
    "10:30 AM",
    "Unit 906 · Turnover",
    "Painting is complete. Cleaning is next.",
    "Review the cleaning task",
    "The cleaning task is ready for the turnover team.",
  ],
  [
    "3:00 PM",
    "Unit 703 · Move-in",
    "The elevator reservation is confirmed.",
    "Review the reminder",
    "The move-in reminder is ready for the resident.",
  ],
];
export function AutomationDemo() {
  const [i, set] = useState(0),
    [done, update] = useState<boolean[]>([false, false, false]);
  const [, title, body, action, result] = shift[i];
  return (
    <section id="example" className="lab">
      <div className="labgrid">
        <div>
          <span className="eyeline">Interactive example · One shift</span>
          <h2>What needs your approval today?</h2>
          <div className="chips">
            {shift.map(([t], j) => (
              <button key={j} aria-pressed={i === j} onClick={() => set(j)}>
                {done[j] && <Check size={14} />}
                {t}
              </button>
            ))}
          </div>
          <p className="mt-5 text-sm">
            {done.filter(Boolean).length} of 3 reviewed · Sample activity
          </p>
        </div>
        <div className="result" aria-live="polite">
          <div key={title + done[i]}>
            <p>{title}</p>
            <b>{done[i] ? "Reviewed" : action}</b>
            <p>{done[i] ? result : body}</p>
          </div>
          <button
            onClick={() => update(done.map((d, j) => (j === i ? !d : d)))}
          >
            {done[i] ? "Undo review" : "Mark as reviewed →"}
          </button>
        </div>
      </div>
    </section>
  );
}
