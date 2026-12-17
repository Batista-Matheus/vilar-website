"use client";
import { LyaOrb } from "../brand/lya-orb";
import { ResidentStory } from "@/components/home/resident-story";
import { BuildingMonitor } from "@/components/home/building-monitor";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useBooking } from "../booking/booking-context";
import { moduleRates, availability } from "@/lib/lya-pricing";
import { FloorView } from "./floor-view";
import { navLabel } from "@/lib/nav";
import type { frenchPages } from "@/lib/fr-pages";
const checks = [
  "Envoyer une demande dans une autre langue et retrouver le message original.",
  "Suivre un appel urgent si la première personne ne répond pas.",
  "Identifier ce qui retarde la remise en état d’un logement.",
  "Vérifier les minimums, la téléphonie, le matériel et la formation.",
  "Confirmer les modalités d’exportation à la fin du contrat.",
];
const docs = [
  "https://www.condocontrol.com/mobile-app/",
  "https://www.yardi.com/product/rentcafe-resident-portal/",
  "https://www.buildingstack.com/features",
];
export function FrenchSection({
  slug,
  page,
}: {
  slug: string;
  page: (typeof frenchPages)[string];
}) {
  const [index, pick] = useState(0);
  const extra = moduleRates.find((m) => m.slug === slug);
  const { openBooking, openWalkthrough } = useBooking();
  const [title, detail, link] = page.examples[index];
  const model = (
    <Image
      width={page.model.startsWith("floor-") ? 2800 : 1200}
      height={page.model.startsWith("floor-") ? 1644 : 960}
      loading="eager"
      className="g-model"
      src={"/models/" + page.model + ".webp"}
      alt=""
    />
  );
  return (
    <div className="growth" lang="fr-CA">
      <section className="g-hero">
        <div className="g-wrap g-grid">
          <div>
            <span className="g-tag">{navLabel("/" + slug, slug, true)}</span>
            {slug === "ask-lya" && <LyaOrb state="speaking" size={76} />}
            <h1>{page.title}</h1>
            {slug === "residents" && (
              <Link className="g-tag" href="/fr/pricing">
                Application incluse avec Lya Pro et Vilar OS
              </Link>
            )}
            {extra && (
              <Link className="g-tag" href="/fr/pricing#modules">
                {availability(extra.cents, true)}
              </Link>
            )}
            <p>{page.intro}</p>
            <div className="g-acts">
              <button className="g-fill" onClick={() => openBooking("fr")}>
                Demander un essai
              </button>
              <a href="#example">
                {slug === "pilot" ? "Voir les étapes" : "Explorer"}
              </a>
            </div>
          </div>
          {page.model.startsWith("floor-") ? (
            <FloorView>{model}</FloorView>
          ) : (
            model
          )}
        </div>
      </section>
      {slug === "residents" && <ResidentStory fr detail />}
      {slug === "platform" && <BuildingMonitor fr detail />}
      <section id="example" className="g-piece g-paper scroll-mt-16">
        <div className="g-wrap g-grid">
          <div>
            <h2>
              {slug === "pilot"
                ? "Votre calendrier"
                : slug === "compare"
                  ? "Choisissez une plateforme"
                  : slug === "security"
                    ? "Nos pratiques"
                    : slug === "demo"
                      ? "Choisissez un rôle"
                      : "Un exemple concret"}
            </h2>
            <div className="g-switch">
              {page.examples.map(([label], i) => (
                <button
                  key={label}
                  aria-pressed={i === index}
                  onClick={() => pick(i)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div
            className="g-panel"
            role="region"
            aria-label={title}
            aria-live="polite"
          >
            <p>{detail}</p>
            {link && (
              <Link className="underline" href={"/fr/" + link}>
                {navLabel("/" + link, link, true)} →
              </Link>
            )}
            {slug === "automations" && (
              <Link className="g-text" href="/fr#decisions">Essayer une approbation →</Link>
            )}
            {slug === "compare" && (
              <p>
                <a
                  href={docs[index]}
                  className="underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Documentation de {title} ↗
                </a>
              </p>
            )}
          </div>
        </div>
      </section>
      {slug === "compare" && (
        <section className="g-piece" id="checklist">
          <div className="g-wrap g-grid">
            <div>
              <h2>Points à vérifier</h2>
              <button className="g-text" onClick={() => window.print()}>
                Imprimer la liste
              </button>
            </div>
            <div>
              {checks.map((s) => (
                <label className="flex gap-3 py-3" key={s}>
                  <input type="checkbox" />
                  {s}
                </label>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="g-piece">
        <div className="g-wrap">
          {slug === "security" && (
            <p>
              Signalez tout problème à{" "}
              <a href="mailto:security@vilar.ca">security@vilar.ca</a> sans
              accéder aux données d’autrui.
            </p>
          )}
          <h2>Et pour votre immeuble?</h2>
          <div className="g-acts">
            <Link className="g-fill" href="/fr/pricing">
              Calculer les tarifs
            </Link>
            <button onClick={openWalkthrough}>
              Planifier une visite guidée
            </button>
            <Link href="/fr/faq">Consulter la FAQ</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
