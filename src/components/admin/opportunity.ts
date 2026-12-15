import type { Lead } from "./model";

export type Progress = {
  building?: string;
  issue?: string;
  qualified?: string;
  confirmed?: boolean;
  demo?: string;
  proposal?: string;
  agreement?: string;
  activation?: string;
  scope?: string;
  participants?: string;
  exitPlan?: string;
  teamChecked?: boolean;
  receiptChecked?: boolean;
  internal?: boolean;
};

export function inquiry(request: string) {
  switch (request.split("\n")[0]?.trim()) {
    case "60-day pilot":
    case "Essai de 60 jours":
      return "Pilot request";
    case "Walkthrough request":
      return "Walkthrough request";
    case "Enterprise quote":
      return "Enterprise quote";
    case "Perpetual licence review":
      return "Licence review";
    default:
      return request ? "Website inquiry" : "Manual lead";
  }
}

export const openLead = (l: Lead) =>
  ["New", "Contacted", "Walkthrough"].includes(l.stage);
export const confirmed = (l: Lead) => Boolean(l.sales?.confirmed && l.meeting);
export const qualified = (l: Lead) =>
  Boolean(
    l.sales?.qualified &&
    l.sales.building?.trim() &&
    l.sales.issue?.trim() &&
    l.units &&
    l.email?.trim(),
  );
export function accepted(l: Lead) {
  const s = l.sales;
  return (
    l.stage !== "Lost" &&
    qualified(l) &&
    Boolean(
      s?.agreement?.trim() &&
      s.activation &&
      s.scope?.trim() &&
      s.exitPlan?.trim() &&
      s.participants?.trim() &&
      l.owner?.trim(),
    )
  );
}
export function suggestedStep(l: Lead) {
  if (accepted(l)) return "Review activation plan";
  if (l.sales?.proposal) return "Follow up on proposal";
  if (l.sales?.demo) return "Prepare proposal";
  if (confirmed(l)) return "Run walkthrough";
  if (qualified(l)) return "Schedule walkthrough";
  switch (inquiry(l.request)) {
    case "Walkthrough request":
      return "Confirm preferred time";
    case "Enterprise quote":
      return "Review quote request";
    case "Licence review":
      return "Review licence requirements";
    case "Pilot request":
      return "Check pilot scope";
    default:
      return "Qualify contact";
  }
}
export function priority(l: Lead, today: string) {
  if (!openLead(l)) return 5;
  if (l.follow && l.follow < today) return 0;
  if (!l.owner.trim()) return 1;
  if (!l.follow || !l.next.trim()) return 2;
  if (l.follow === today) return 3;
  return 4;
}
export function pipeline(leads: Lead[], today: string) {
  const live = leads.filter((l) => !l.sales?.internal);
  const count = (predicate: (l: Lead) => boolean) =>
    new Set(
      live
        .filter(predicate)
        .map((l) => l.email.toLowerCase().trim())
        .filter(Boolean),
    ).size;
  const queue = live
    .filter(openLead)
    .sort(
      (a, b) =>
        priority(a, today) - priority(b, today) ||
        a.follow.localeCompare(b.follow) ||
        a.created.localeCompare(b.created),
    );
  return {
    queue,
    attention: queue.filter((l) => priority(l, today) < 4),
    managers: count(qualified),
    meetings: count(confirmed),
    demos: count((l) => !!l.sales?.demo),
    proposals: count((l) => !!l.sales?.proposal),
    buildings: new Set(
      live.filter(accepted).map((l) => l.sales!.building!.trim().toLowerCase()),
    ).size,
  };
}

// The release instant is fixed by the deployment. A rolling lookback would lose early requests.
export function first48(leads: Lead[], release: string, now: number) {
  const start = Date.parse(release),
    end = start + 48 * 3600000;
  const state = !Number.isFinite(start)
    ? "Not scheduled"
    : now < start
      ? "Scheduled"
      : now < end
        ? "In progress"
        : "Window ended";
  const rows = leads
    .filter((l) => {
      if (!l.received || l.sales?.internal) return false;
      const time = Date.parse(l.received);
      return time >= start && time < end && time <= now;
    })
    .sort((a, b) => Date.parse(b.received!) - Date.parse(a.received!));
  const pending = rows.filter(
    (l) => !l.sales?.teamChecked || !l.sales?.receiptChecked,
  );
  return { state, start, end, rows, pending };
}
