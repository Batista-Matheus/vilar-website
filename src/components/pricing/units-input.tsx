import {useFrench} from "../layout/language";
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
  const fr=useFrench();
  function step(delta: number) {
    const n = Math.max(1, Math.min(10000, units + delta));
    edit(String(n));
    change(n);
  }
  return (
    <div className="unit-step">
      <button
        type="button"
        aria-label={fr?"Réduire le nombre de logements":"Decrease units"}
        disabled={units <= 1}
        onClick={() => step(-1)}
      >
        <ChevronDown size={18} strokeWidth={2.5} />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        max={10000}
        value={draft}
        onChange={(e) => {
          edit(e.target.value);
          const n = +e.target.value;
          if (Number.isInteger(n) && n >= 1 && n <= 10000) change(n);
        }}
        onBlur={() => edit(String(units))}
      />
      <button
        type="button"
        aria-label={fr?"Augmenter le nombre de logements":"Increase units"}
        disabled={units >= 10000}
        onClick={() => step(1)}
      >
        <ChevronUp size={18} strokeWidth={2.5} />
      </button>
    </div>
  );
}
