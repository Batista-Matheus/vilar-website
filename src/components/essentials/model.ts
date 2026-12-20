export type Unit = {
  id: string;
  owner_id: string;
  label: string;
  occupant: string;
  email: string;
  rent: number;
  start_month: string;
  slot: number | null;
  shared: boolean;
  end_month: string | null;
};
export type Kind =
  "payment" | "expense" | "repair" | "message" | "inspection" | "document";
export type Entry = {
  id: string;
  unit_id: string;
  author_id: string;
  kind: Kind;
  amount: number;
  period: string;
  day: string;
  note: string;
  status: string;
  attachment: string | null;
};
export type Data = { units: Unit[]; entries: Entry[] };
export const price = (n: number) => {
  if (!Number.isInteger(n) || n < 1 || n > 25)
    throw Error("Choose 1 to 25 units.");
  return 1395 + Math.max(n - 3, 0) * 200;
};
export const cash = (c: number) =>
  "$" +
  (c / 100).toLocaleString("en-CA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export const essentialsBase = {
  en: cash(price(1)),
  fr: (price(1) / 100).toFixed(2).replace(".", ",") + " $",
};
export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export const periodName = (s: string) =>
  new Date(s + "-15T12:00:00").toLocaleDateString("en-CA", {
    month: "long",
    year: "numeric",
  });
export const sum = (a: Entry[]) => a.reduce((n, x) => n + x.amount, 0);
export function ledger(data: Data, p: string) {
  return data.units
    .filter((u) => u.start_month <= p && (!u.end_month || p <= u.end_month))
    .map((u) => {
      const payments = data.entries.filter(
        (e) => e.unit_id === u.id && e.kind === "payment" && e.period === p,
      );
      const paid = sum(payments);
      return {
        u,
        paid,
        due: Math.max(0, u.rent - paid),
        credit: Math.max(0, paid - u.rent),
        payments,
      };
    });
}
export const demoId = "owner";
export function sample(): Data {
  const p = today().slice(0, 7);
  const prev = new Date(p + "-01T12:00Z");
  prev.setUTCMonth(prev.getUTCMonth() - 1);
  const before = prev.toISOString().slice(0, 7);
  const units = ["Jamie Chen", "Alex Martin", "Taylor Reid"].map(
    (occupant, i) => ({
      id: "u" + i,
      slot: i + 1,
      owner_id: demoId,
      occupant,
      label: "42 Cedar St · " + (i + 1) + "01",
      email: ["jamie", "alex", "taylor"][i] + "@example.com",
      rent: [185000, 210000, 245000][i],
      shared: true,
      start_month: before,
      end_month: null,
    }),
  );
  const entries: Entry[] = [];
  function item(i: number, kind: Kind, note: string, amount = 0, month = p) {
    entries.unshift({
      id: String(entries.length + 1),
      kind,
      amount,
      note,
      period: month,
      day: month + "-01",
      unit_id: units[i].id,
      author_id: kind === "repair" || kind === "message" ? "tenant" : demoId,
      status: kind === "repair" ? "Open" : "",
      attachment: null,
    });
  }
  units.forEach((u, i) => item(i, "payment", "Bank transfer", u.rent, before));
  item(0, "payment", "Interac e-Transfer", 185000);
  item(1, "payment", "Partial payment", 150000);
  item(2, "payment", "Bank transfer", 245000);
  item(2, "expense", "Furnace service", 17850);
  item(1, "message", "I’ll send the remaining $600 on Friday.");
  item(2, "repair", "Kitchen tap is dripping under the sink.");
  return { units, entries };
}
