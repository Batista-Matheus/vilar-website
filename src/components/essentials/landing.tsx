"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  Pause,
  MoveHorizontal,
  Check,
  Minus,
  Plus,
  House,
  ReceiptText,
  Wrench,
  MessagesSquare,
} from "lucide-react";
import { cash, essentialsBase, price } from "./model";
import "./landing.css";
import type { mount } from "./triplex";
export function Landing({ fr = false }: { fr?: boolean }) {
  const t = (en: string, f: string) => (fr ? f : en);
  const [step, setStep] = useState(0),
    [paused, pause] = useState(false),
    [n, setN] = useState(3);
  const host = useRef<HTMLDivElement>(null),
    poster = useRef<HTMLImageElement>(null),
    engine = useRef<ReturnType<typeof mount> | null>(null),
    reduced = useRef(false);
  const [ready, setReady] = useState(false);
  const [lya, enableLya] = useState(false),
    [minutes, choose] = useState(0);
  const total =
    price(n) +
    (lya ? 995 : 0) +
    (minutes === 50 ? 2995 : minutes === 100 ? 4995 : 0);
  function pick(i: number) {
    setStep(i);
    pause(true);
  }
  useEffect(() => {
    const requestedUnits = Number(new URLSearchParams(location.search).get("units"));
    let live = true;
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = pref.matches;
    const hydrate = requestAnimationFrame(() => {
      if (Number.isInteger(requestedUnits) && requestedUnits >= 1 && requestedUnits <= 25)
        setN(requestedUnits);
      if (pref.matches) pause(true);
    });
    import("./triplex")
      .then(({ mount }) => {
        if (live && host.current && poster.current) {
          engine.current = mount(host.current, poster.current, pick);
          setReady(true);
        }
      })
      .catch(() => {
        if (poster.current) poster.current.hidden = false;
      });
    return () => {
      cancelAnimationFrame(hydrate);
      live = false;
      engine.current?.dispose();
    };
  }, []);
  useEffect(() => {
    engine.current?.set(step, paused, reduced.current && paused);
    if (paused || !ready) return;
    const handle = setTimeout(
      () => setStep((s) => (s + 1) % 4),
      step ? 5800 : 8000,
    );
    return () => clearTimeout(handle);
  }, [step, paused, ready]);
  const labels = [t("All units", "Ensemble"), "101", "201", "301"];
  const stories = [
    [
      t("42 Cedar St", "42, rue Cedar"),
      t("3 units · 1 open repair", "3 logements · 1 réparation"),
    ],
    [
      t("Rent received", "Loyer reçu"),
      t("$1,850 paid in full", "1 850 $ payés en totalité"),
    ],
    [
      t("Partial payment", "Paiement partiel"),
      t("$1,500 paid · $600 due", "1 500 $ payés · solde de 600 $"),
    ],
    [
      t("Repair requested", "Réparation demandée"),
      t("Leaking kitchen tap", "Fuite du robinet de cuisine"),
    ],
  ];
  const HeroIcon = [House, Check, ReceiptText, Wrench][step];
  const cards = [
    [
      ReceiptText,
      t("Rent & Ledger", "Loyers et registre"),
      t(
        "Apply a partial payment to the right month. See what’s still owed and print a receipt or a full statement.",
        "Affectez un paiement partiel au bon mois. Consultez le solde et imprimez un reçu ou un relevé complet.",
      ),
    ],
    [
      Wrench,
      t("See repairs through", "Suivez les travaux"),
      t(
        "A tenant sends a photo. You track the repair from the first message to completion and record the expense.",
        "Un locataire envoie une photo. Suivez la réparation jusqu’à la fin et enregistrez la dépense.",
      ),
    ],
    [
      MessagesSquare,
      t("Keep a record for each unit", "Un dossier par logement"),
      t(
        "Give tenants a place to reach you. Keep your leases, inspection notes and expenses private.",
        "Échangez avec vos locataires tout en gardant vos baux, inspections et dépenses privés.",
      ),
    ],
  ] as const;
  const money = (x: number) =>
    fr ? (x / 100).toFixed(2).replace(".", ",") + " $" : cash(x);
  return (
    <div className="ve-landing" lang={fr ? "fr-CA" : "en-CA"}>
      <section className="ve-hero">
        <div className="ve-inner">
          <div className="ve-copy">
            <div className="ve-tag">
              <span /> Vilar Essentials
            </div>
            <h1>
              {t("Your rentals,", "Vos logements,")}
              <br />
              <em>{t("in one place.", "au même endroit.")}</em>
            </h1>
            <p>
              {t(
                "Track rent, handle repairs and stay in touch with tenants. Built for independent landlords managing 1 to 25 units.",
                "Loyers, réparations et messages au même endroit pour les propriétaires qui gèrent de 1 à 25 logements.",
              )}
            </p>
            <div className="ve-actions">
              <a className="ve-cta" href="/essentials?demo=1">
                {t("Try the demo", "Essayer la démo")} <ArrowRight size={18} />
              </a>
              <a href="#essentials-price">
                {t("See pricing", "Voir les tarifs")} ↓
              </a>
            </div>
            <div className="ve-sub">
              {t(
                `From ${essentialsBase.en} CAD/month for up to 3 units.`,
                `À partir de ${essentialsBase.fr} CA par mois pour 3 logements.`,
              )}
            </div>
          </div>
          <div
            className="ve-model"
            role="group"
            aria-label={t(
              "Interactive three-storey rental property",
              "Immeuble interactif à trois étages",
            )}
          >
            <div className="ve-scene" ref={host}>
              {/* WebGL uses this same-size local image until the scene mounts. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt=""
                ref={poster}
                src={"/essentials/house" + step + ".webp"}
              />
            </div>
            <div className="ve-float" key={step}>
              <HeroIcon size={20} />
              <div>
                <b>{stories[step][0]}</b>
                <small>{stories[step][1]}</small>
              </div>
            </div>
            <div className="ve-controls">
              {labels.map((l, i) => (
                <button
                  key={l}
                  aria-pressed={step === i}
                  onClick={() => pick(i)}
                >
                  {l}
                </button>
              ))}
              {ready && (
                <button
                  className="ve-pause"
                  aria-label={paused ? t("Play", "Lire") : t("Pause", "Pause")}
                  onClick={() => pause(!paused)}
                >
                  {paused ? <Play size={15} /> : <Pause size={15} />}
                </button>
              )}
            </div>
            {ready && (
              <div className="ve-hint">
                <MoveHorizontal size={14} />
                {t("Drag to rotate", "Glissez pour pivoter")}
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="ve-body">
        <div className="ve-inner">
          <div className="ve-tag">
            <span /> {t("The landlord workspace", "Espace propriétaire")}
          </div>
          <h2>
            {t(
              "What needs your attention today?",
              "Quelles sont vos priorités aujourd’hui?",
            )}
          </h2>
          <div className="ve-cards">
            {cards.map(([Icon, title, body], i) => (
              <a
                key={title}
                id={i === 0 ? "rent-ledger" : undefined}
                href={
                  "/essentials?demo=1&view=" +
                  ["rent", "repairs", "messages"][i]
                }
              >
                <Icon size={27} />
                <ArrowUpRight size={19} />
                <h3>{title}</h3>
                <p>{body}</p>
              </a>
            ))}
          </div>
          <div id="essentials-price" className="ve-price">
            <div>
              <div className="ve-tag">
                <span /> {t("Monthly pricing", "Tarifs mensuels")}
              </div>
              <h2>
                {t(
                  "One price across all your properties.",
                  "Un tarif pour tous vos immeubles.",
                )}
              </h2>
              <p>
                {t(
                  `${essentialsBase.en} for the first 3 units, then $2 per additional unit. Up to 25 units per account.`,
                  `${essentialsBase.fr} pour les 3 premiers logements, puis 2 $ par logement supplémentaire. Maximum de 25 par compte.`,
                )}
              </p>
              <p>{t("Ask Lya can check rent balances, list open repairs and draft messages for you to review.", "Lya peut vérifier les soldes de loyer, lister les réparations en cours et rédiger des messages à réviser.")}</p>
              <a className="ve-cta" href="/essentials?demo=1&view=lya">
                {t("Try Ask Lya with sample data","Essayer Lya en anglais")} <ArrowUpRight size={16}/>
              </a>
            </div>
            <div className="ve-calc">
              <div>
                <b>
                  {n}{" "}
                  {t(
                    n === 1 ? "unit" : "units",
                    n === 1 ? "logement" : "logements",
                  )}
                </b>
                <button
                  disabled={n === 1}
                  aria-label={t("Remove unit", "Retirer")}
                  onClick={() => setN(n - 1)}
                >
                  <Minus />
                </button>
                <button
                  aria-label={t("Add unit", "Ajouter")}
                  disabled={n === 25}
                  onClick={() => setN(n + 1)}
                >
                  <Plus />
                </button>
              </div>
              <input
                type="range"
                min="1"
                max="25"
                value={n}
                aria-label={t("Rental units", "Logements")}
                onChange={(e) => setN(+e.target.value)}
              />
              <details className="ve-options">
                <summary>
                  {t("Ask Lya & phone options", "Lya et options téléphoniques")}
                </summary>
                <label>
                  <input
                    type="checkbox"
                    checked={lya}
                    onChange={(e) => enableLya(e.target.checked)}
                  />{" "}
                  Ask Lya · +{money(995)}
                </label>
                <label>
                  {t("AI receptionist", "Réception par IA")}
                  <select
                    value={minutes}
                    onChange={(e) => choose(+e.target.value)}
                  >
                    <option value={0}>{t("None", "Aucune")}</option>
                    <option value={50}>50 min · +{money(2995)}</option>
                    <option value={100}>100 min · +{money(4995)}</option>
                  </select>
                </label>
                <p>
                  {t(
                    "Ask Lya requires account activation. Phone estimates require a separate line and setup. Selecting options here does not start service or billing.",
                    "Lya doit être activée sur votre compte. La réception téléphonique nécessite une ligne et une configuration distinctes. Ces choix ne déclenchent ni activation ni facturation.",
                  )}
                </p>
              </details>
              <output>
                {money(total)}{" "}
                <small>{t("CAD / month + tax", "CA / mois + taxes")}</small>
              </output>
              <a className="ve-cta" href={lya || minutes ? "/essentials?view=lya" : "/essentials"}>
                {t("Open Essentials", "Ouvrir Essentials (anglais)")}{" "}
                <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
