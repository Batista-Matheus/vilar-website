"use client";
import { useState } from "react";
import { ScanLine, RotateCcw } from "lucide-react";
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
const levels=[
 ["Assist","Lya suggests a repair","She identifies the trade and prepares a recommendation. You review the next step."],
 ["Coordinate","Lya prepares the request","You approve the outreach before Lya contacts a vendor."],
 ["Execute","Lya arranges the visit","She requests two times and books authorized work. Your team approves each cost."],
 ["Autonomous","Lya works within your rules","An $85 quote fits a $150 limit. Lya can book it and follow up. A $480 quote waits for approval. If the vendor does not reply within 48 hours, Lya can use an eligible backup."],
];
export function AutomationDemo(){
 const [i,set]=useState(3);
 const [level,title,body]=levels[i];
 return <section id="example" className="lab"><div className="labgrid"><div>
 <span className="eyeline">Lya Pro · Example settings</span>
 <h2>How much can Lya do on her own?</h2>
 <div className="chips">{levels.map(([name],j)=><button key={name} aria-pressed={i===j} onClick={()=>set(j)}>{name}</button>)}</div></div>
 <div className="result" aria-live="polite"><div key={level}><p>{level}</p><b>{title}</b><p>{body}</p></div>
 <a href="/#decisions" className="v-btn">Try an approval →</a></div></div></section>
}
