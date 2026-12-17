// Quote preferences only. A sales request does not enable tenant features.
export const enterpriseOptions = [
  ["Work orders", "Bons de travail"],
  ["Resident portal", "Portail des résidents"],
  ["Team inbox", "Boîte de réception partagée"],
  ["Amenity bookings", "Réservation des espaces"],
  ["Unit turnovers", "Remise en état"],
  ["AI inspections", "Inspections par IA"],
  ["Parking & lockers", "Stationnement et casiers"],
  ["Vendors & compliance", "Fournisseurs et conformité"],
  ["Automations & reports", "Automatisations et rapports"],
  ["Lya AI & translation", "Lya IA et traduction"],
  ["AI Phone Triage", "Triage téléphonique par IA"],
  ["Vilar Access", "Vilar Access"],
  ["Rent reminders & proposals", "Rappels de loyer et propositions"],
  ["ERP & custom integrations", "ERP et autres intégrations"],
  ["Portfolio management", "Gestion du portefeuille"],
  ["Dedicated support & SLA", "Soutien dédié et niveaux de service"],
] as const;

export function enterpriseNotes(form: FormData, fr: boolean) {
  const labels = enterpriseOptions
    .filter((_, i) => form.has("option-" + i))
    .map(pair => pair[fr ? 1 : 0]);
  const buildings = form.get("buildings");
  return [
    buildings && (fr ? "Immeubles : " : "Buildings: ") + buildings,
    labels.length && (fr ? "Besoins : " : "Requested: ") + labels.join(", "),
    form.get("notes"),
  ].filter(Boolean).join("\n");
}
