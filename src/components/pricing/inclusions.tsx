import { Check, Minus } from "lucide-react";
import { planOrder, tiers, type Channel } from "@/lib/rates";
import s from "./product-comparison.module.css";

export function Inclusions({
  fr,
  channel,
  vilar,
}: {
  fr: boolean;
  channel: Channel;
  vilar: boolean;
}) {
  const t = (en: string, f: string) => (fr ? f : en);
  const optional = t("Add-on", "Option");
  const names = vilar
    ? ["Vilar Essentials", "Vilar OS", "Permanent"]
    : planOrder.filter((i) => i !== 2).map((i) => tiers[i].name);
  type Cell = boolean | string;
  const rows: [string, Cell, Cell, Cell][] = vilar
    ? [
        [
          t("Billing", "Facturation"),
          t("Per account", "Par compte"),
          t("Per building", "Par immeuble"),
          t("Per building", "Par immeuble"),
        ],
        [
          t("Payment", "Paiement"),
          t("Monthly", "Mensuel"),
          t("Monthly or yearly", "Mensuel ou annuel"),
          t("Licence + services", "Licence + services"),
        ],
        [
          t("Units included", "Logements inclus"),
          "3",
          String(tiers[2].included),
          String(tiers[2].included),
        ],
        [t("Maintenance requests", "Demandes d’entretien"), true, true, true],
        [t("Lya chat and voice", "Clavardage et appels Lya"), optional, true, true],
        [t("Turnovers and Compliance", "Remise en état et conformité"), false, true, true],
        ["Vilar Access", false, true, true],
        [t("Parking & Lockers", "Stationnement et casiers"), false, true, true],
        [t("Head Office reports", "Rapports du siège social"), false, true, true],
        [t("Perpetual licence", "Licence perpétuelle"), false, false, true],
      ]
    : [
        [t("Website chat", "Clavardage Web"), channel !== "voice", true, true],
        [t("Phone line", "Ligne téléphonique"), channel !== "chat", true, true],
        [
          t("Callback after chat, by request", "Rappel demandé après le clavardage"),
          channel === "both",
          true,
          true,
        ],
        [
          t("Leasing questions and tour scheduling", "Questions sur la location et visites"),
          true,
          true,
          true,
        ],
        [t("General resident questions", "Questions générales des résidents"), true, true, true],
        [
          t("Urgent handoff to on-call staff", "Transfert des urgences à la garde"),
          false,
          true,
          true,
        ],
        [
          t(
            "Maintenance tickets in a compatible PMS",
            "Demandes d’entretien dans un PMS compatible",
          ),
          false,
          true,
          true,
        ],
        [t("Two-way SMS and email", "Textos et courriels bidirectionnels"), false, true, true],
        [t("Resident App", "Appli des résidents"), false, false, true],
        [
          t("Vendor scheduling, approvals and follow-up", "Fournisseurs, approbations et suivi"),
          false,
          false,
          true,
        ],
        [t("Turnovers and Compliance", "Remise en état et conformité"), false, false, optional],
        ["Vilar Access", false, false, optional],
        [t("Parking & Lockers", "Stationnement et casiers"), false, false, optional],
      ];
  return (
    <details className={s.matrix} id="features">
      <summary>
        {t("Compare all features", "Comparer toutes les fonctionnalités")}{" "}
        <span aria-hidden="true">+</span>
      </summary>
      <div
        className={s.scroll}
        tabIndex={0}
        role="region"
        aria-label={t("Included features", "Fonctionnalités incluses")}
      >
        <table>
          <thead>
            <tr>
              <th scope="col">{t("Feature", "Fonctionnalité")}</th>
              {names.map((name) => (
                <th scope="col" key={name}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, ...cells]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {cells.map((value, i) => (
                  <td key={i}>
                    {typeof value === "string" ? (
                      value
                    ) : (
                      <>
                        {value ? <Check size={17} aria-hidden /> : <Minus size={16} aria-hidden />}
                        <span className="sr-only">
                          {value ? t("Included", "Inclus") : t("Not included", "Non inclus")}
                        </span>
                      </>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {vilar
          ? t(
              "Permanent includes 12 months of managed services. Service renewals start in month 13.",
              "Permanent inclut 12 mois de services gérés. Le renouvellement des services commence au 13ᵉ mois.",
            )
          : t(
              "Connect reflects your channel selection above. Pro modules are optional and priced below.",
              "La colonne Connect reflète les canaux choisis plus haut. Les modules Pro sont offerts en option aux tarifs ci-dessous.",
            )}
      </p>
    </details>
  );
}
