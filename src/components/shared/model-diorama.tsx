import Image from "next/image";
import type { ReactNode } from "react";

const positions = {
  tower: [[49, 47], [57, 19], [34, 73]],
  garage: [[46, 61], [69, 32], [79, 66]],
} as const;

// Both Vilar OS and the call simulator use these labels in tower pin order.
export const towerRoles = {
  en: ["Resident", "Head office", "Building manager"],
  fr: ["Locataire", "Siège social", "Gestionnaire"],
} as const;

type DioramaProps = {
  model: keyof typeof positions;
  labels: readonly string[];
  active: number;
  onSelect: (index: number) => void;
  children?: ReactNode;
};

// Coordinates are relative to the original 5:4 render, including its transparent margins.
export function ModelDiorama({ model, labels, active, onSelect, children }: DioramaProps) {
  return (
    <div className="diorama">
      <Image
        unoptimized
        alt=""
        src={`/models/${model}.webp`}
        width="1200"
        height="960"
        fetchPriority="high"
      />
      {children}
      {positions[model].map(([x, y], i) => (
        <button
          type="button"
          aria-label={labels[i]}
          key={i}
          aria-pressed={active === i}
          style={{ left: x + "%", top: y + "%" }}
          onClick={() => onSelect(i)}
        >
          <span>{i + 1}</span>
        </button>
      ))}
    </div>
  );
}

export const towerPins = positions.tower;
