import { Check, Minus } from "lucide-react";
import { planOrder, tiers, type Channel } from "@/lib/rates";
import s from "./product-comparison.module.css";

export function Inclusions({ fr, channel }: { fr: boolean; channel: Channel }) {
  const t = (en: string, f: string) => (fr ? f : en);
  const optional = t("Add-on", "Option");
  const rows: [string, boolean, boolean, boolean | string][] = [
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
    [t("Urgent handoff to on-call staff", "Transfert des urgences à la garde"), false, true, true],
    [
      t("Maintenance tickets in a compatible PMS", "Demandes d’entretien dans un PMS compatible"),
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
    [
      t("Portfolio reports and rent reminders", "Rapports du parc et rappels de loyer"),
      false,
      false,
      false,
    ],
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
              {planOrder.map((i) => (
                <th scope="col" key={i}>
                  {tiers[i].name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, ...cells]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {[...cells, true].map((value, i) => (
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
        {t(
          "Connect reflects your channel selection above. Pro modules are optional and priced below.",
          "La colonne Connect reflète les canaux choisis plus haut. Les modules Pro sont offerts en option aux tarifs ci-dessous.",
        )}
      </p>
    </details>
  );
}
