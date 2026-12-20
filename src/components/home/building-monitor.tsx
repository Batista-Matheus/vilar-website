"use client";
import { useState } from "react";
import { CalendarClock, FileCheck2, Wrench } from "lucide-react";
import Link from "next/link";
import { Showcase } from "../architecture/showcase";

export function BuildingMonitor({ fr = false, detail = false }: { fr?: boolean; detail?: boolean }) {
  const t = (en: string, f: string) => (fr ? f : en);
  const [selected, select] = useState(0);
  const data = fr
    ? [
        [
          "Réparations répétées",
          "Logement 703",
          "Deux demandes de plomberie à des dates différentes en 30 jours. Lya signale la répétition à l’équipe.",
        ],
        [
          "Documents à renouveler",
          "Gestionnaire",
          "L’attestation de la WSIB du fournisseur expire dans 14 jours. Lya prévient le gestionnaire.",
        ],
        [
          "Échéances",
          "Logement 404",
          "Avec les modules correspondants, Lya signale les inspections dans les sept jours et les remises en état dans les deux jours.",
        ],
      ]
    : [
        [
          "Repeat repairs",
          "Unit 703",
          "Two plumbing requests on different days in 30 days. Lya flags the pattern for your team to investigate.",
        ],
        [
          "Vendor documents",
          "Building Manager",
          "The technician’s WSIB clearance expires in 14 days. Lya alerts the manager before the next visit.",
        ],
        [
          "Upcoming deadlines",
          "Unit 404",
          "With the relevant modules, Lya flags inspections due within a week and turnovers due within two days.",
        ],
      ];
  const icons = [Wrench, FileCheck2, CalendarClock];
  return (
    <section className="bm-monitor" id="monitor">
      <div className="v15-wrap">
        <Showcase fr={fr} alert={selected} />
        <div className="v15-copy">
          <span className="v15-tag">
            {t("Building Manager · Example", "Vue du gestionnaire · Exemple")}
          </span>
          <h2>{t("What Lya watches between calls.", "Ce que Lya surveille entre les appels.")}</h2>
          <div className="bm-items">
            {data.map(([name, place, desc], i) => {
              const Icon = icons[i];
              return (
                <button key={name} type="button" aria-pressed={selected === i} onClick={() => select(i)}>
                  <Icon size={20} />
                  <span>
                    <strong>{name}</strong>
                    {i === selected && <span>{desc}</span>}
                  </span>
                  <small>{place}</small>
                </button>
              );
            })}
          </div>
          <div className="ly-paths">
            <Link
              className="v15-text"
              href={detail ? (fr ? "/fr#decisions" : "/#decisions") : "#decisions"}
            >
              {t("Try a spending decision", "Essayer une approbation")}
            </Link>
            <Link className="v15-text" href={(fr ? "/fr" : "") + (detail ? "/pricing" : "/automations")}>
              {detail ? t("See plans", "Voir les forfaits") : t("Explore Lya Pro", "Découvrir Lya Pro")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
