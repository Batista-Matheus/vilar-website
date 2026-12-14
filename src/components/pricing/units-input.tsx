import { ChevronDown, ChevronUp } from "lucide-react";
export function UnitsInput({
  id,
  units,
  draft,
  edit,
  change,
}: {
  id: string;
  units: number;
  draft: string;
  edit: (s: string) => void;
  change: (n: number) => void;
}) {
  function step(delta: number) {
    const n = Math.max(50, Math.min(10000, units + delta));
    edit(String(n));
    change(n);
  }
  return (
    <div className="unit-step">
      <button
        type="button"
        aria-label="Decrease units"
        disabled={units <= 50}
        onClick={() => step(-1)}
      >
        <ChevronDown size={18} strokeWidth={2.5} />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={50}
        max={10000}
        value={draft}
        onChange={(e) => {
          edit(e.target.value);
          const n = +e.target.value;
          if (Number.isInteger(n) && n >= 50 && n <= 10000) change(n);
        }}
        onBlur={() => edit(String(units))}
      />
      <button
        type="button"
        aria-label="Increase units"
        disabled={units >= 10000}
        onClick={() => step(1)}
      >
        <ChevronUp size={18} strokeWidth={2.5} />
      </button>
    </div>
  );
}
