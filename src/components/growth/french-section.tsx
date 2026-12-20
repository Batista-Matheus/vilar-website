"use client";
import { RepairStory } from "../heroes/repair-story";
import { ModelDiorama, towerRoles } from "@/components/shared/model-diorama";
import { SolutionLinks } from "../solutions/solution";
import { PhoneStudio } from "./phone-studio";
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
              {slug==="platform"&&<Link href="/fr/ask-lya#phone-routing">Acheminement des appels</Link>}
              <a href={slug==="ask-lya"?"#phone-routing":"#example"}>
                {slug === "pilot" ? "Voir les étapes" : "Explorer"}
              </a>
            </div>
          </div>
          {slug === "platform" ? (
            <div>
              <ModelDiorama model="tower" labels={towerRoles.fr} active={index} onSelect={pick} />
              <div className="g-acts justify-center" aria-live="polite">
                <a href="#example">{index + 1} · {towerRoles.fr[index]} <span aria-hidden>↓</span></a>
              </div>
            </div>
          ) : slug === "automations" ? <RepairStory fr /> : page.model.startsWith("floor-") ? (
            <FloorView>{model}</FloorView>
          ) : (
            model
          )}
        </div>
      </section>
      {slug === "ask-lya" && <><SolutionLinks fr/><PhoneStudio fr /></>}
      {slug === "residents" && <ResidentStory fr detail />}
      {slug === "platform" && <div id="work-orders"><BuildingMonitor fr detail /></div>}
      <section id="example" className="g-piece g-paper scroll-mt-16">
        <div className="g-wrap g-grid">
          <div>
            <h2>
              {slug === "pilot"
                ? "Votre calendrier"
                : slug === "security"
                  ? "Nos pratiques"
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
          </div>
        </div>
      </section>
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
