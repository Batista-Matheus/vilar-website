import type { Entry, Unit } from "./model";
type Row = { u: Unit; paid: number; due: number; credit: number };
type Snapshot = {
  rows: Row[];
  units: Unit[];
  events: Entry[];
  month: string;
  period: string;
};
export type Plan = { task: string; draft: string };
const dollars = (n: number) =>
  "CAD " +
  (n / 100).toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
    currencyDisplay: "narrowSymbol",
  });
const total = (a: number[]) => a.reduce((n, v) => n + v, 0);
export function answer(
  plan: Plan,
  { rows, units, events, month, period }: Snapshot,
) {
  const { task, draft } = plan;
  const label = (e: Entry) => units.find((u) => u.id === e.unit_id)!.label;
  const active = units.filter((u) => u.slot !== null);
  const owing = rows.filter((r) => r.due > 0);
  const repairs = events.filter(
    (e) =>
      e.kind === "repair" &&
      e.status !== "Complete" &&
      active.some((u) => u.id === e.unit_id),
  );
  const messages = events.filter(
    (e) =>
      e.kind === "message" &&
      units.some((u) => e.unit_id === u.id && e.author_id !== u.owner_id),
  );
  const paid = total(rows.map((r) => r.paid)),
    due = total(rows.map((r) => r.due));
  const expenses = events.filter(
    (e) => e.kind === "expense" && e.day.startsWith(month),
  );
  const income = total(
    events
      .filter((e) => e.kind === "payment" && e.day.startsWith(month))
      .map((e) => e.amount),
  );
  const spent = total(expenses.map((e) => e.amount));
  const result = (
    title: string,
    details: string[] = [],
    page = "",
    message?: { unit: Unit; text: string },
  ) => ({ title, details, page, message });
  const missing = result("Choose one active unit above to prepare a message.");
  switch (task) {
    case "balances":
      return result(
        !rows.length
          ? "No tenancies for " + period + "."
          : due
            ? dollars(due) + " outstanding for " + period + "."
            : "No outstanding rent for " + period + ".",
        owing.map((r) => r.u.label + " · " + dollars(r.due) + " due"),
        "rent",
      );
    case "payments":
      return result(
        dollars(paid) + " applied to " + period + " rent.",
        rows.map(
          (r) =>
            r.u.label +
            " · " +
            dollars(r.paid) +
            " received" +
            (r.credit ? " · " + dollars(r.credit) + " credit" : ""),
        ),
        "rent",
      );
    case "expenses":
      return result(
        dollars(spent) + " spent in " + period + ".",
        [
          "Payments received by transaction date " + dollars(income),
          "Net cash flow " + dollars(income - spent),
          ...expenses
            .slice(0, 8)
            .map((e) => label(e) + " · " + dollars(e.amount) + " · " + e.note),
        ],
        "expenses",
      );
    case "repairs":
      return result(
        repairs.length
          ? repairs.length +
              " pending " +
              (repairs.length === 1 ? "repair" : "repairs") +
              " across all dates."
          : "No pending repairs for active units.",
        repairs
          .slice(0, 10)
          .map((e) => label(e) + " · " + e.status + " · " + e.note),
        "repairs",
      );
    case "messages":
      return result(
        messages.length
          ? "Recent tenant messages across all dates."
          : "No tenant messages in this view.",
        messages
          .slice(0, 5)
          .map((e) => label(e) + " · " + e.day + " · " + e.note),
        "messages",
      );
    case "rentDraft": {
      if (!owing.length)
        return result(
          "No outstanding rent to follow up on for " + period + ".",
        );
      const selected = owing.filter((r) => r.u.slot !== null);
      if (selected.length !== 1) return missing;
      const { u, due } = selected[0];
      const text =
        draft.includes("[balance]") && draft.includes("[month]")
          ? draft
          : "Hi, our records show [balance] outstanding for [month]. If you have already paid, could you confirm the payment date? Thank you.";
      return result("Rent reminder for " + u.label, [], "", {
        unit: u,
        text: text
          .replace("[month]", period)
          .replace("[balance]", dollars(due)),
      });
    }
    case "repairDraft": {
      const targets = active.filter((u) =>
        repairs.some((e) => e.unit_id === u.id),
      );
      if (!targets.length)
        return result("There are no open repairs to follow up on.");
      if (targets.length !== 1) return missing;
      return result("Repair follow-up for " + targets[0].label, [], "", {
        unit: targets[0],
        text:
          draft ||
          "Hi, could you share an update on the repair and let me know when you’re available for a visit? Thanks.",
      });
    }
    case "summary":
      return result(
        "Your rentals in " + period,
        [
          dollars(paid) + " applied to rent · " + dollars(due) + " outstanding",
          dollars(spent) +
            " spent · " +
            dollars(income - spent) +
            " net cash flow by transaction date",
          repairs.length + " pending repairs across all dates",
          ...owing.map(
            (r) => r.u.label + " · " + dollars(r.due) + " outstanding",
          ),
        ],
        "reports",
      );
    default:
      return result(
        "I can check rent, cash flow, open repairs and recent tenant messages or draft a follow-up. Choose a month and unit above.",
      );
  }
}
