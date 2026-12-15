import assert from "node:assert/strict";
import {
  pipeline,
  priority,
  first48,
  accepted,
  inquiry,
  suggestedStep,
  confirmed,
} from "../src/components/admin/opportunity.ts";
const now = "2026-11-01",
  start = "2026-10-31T16:00:00Z",
  end = Date.parse(start) + 48 * 3600000;
const data = {
  building: "Test place",
  issue: "Maintenance",
  qualified: now,
  confirmed: true,
  demo: now,
  proposal: now,
};
const lead = {
  created: now,
  stage: "Contacted",
  email: "Lead@example.invalid",
  meeting: now + "T11:00",
  owner: "Sales",
  units: 10,
  next: "Call",
  follow: now,
  sales: data,
  received: start,
};
const logged = {
  ...lead,
  sales: {
    ...data,
    agreement: "Test agreement",
    activation: now,
    scope: "Work orders",
    participants: "Team",
    exitPlan: "Export",
  },
};
assert.equal(accepted(lead), false);
assert(accepted(logged));
assert(!accepted({ ...logged, stage: "Lost" }));
assert(!accepted({ ...logged, owner: " " }));
assert(!confirmed({ ...lead, meeting: "" }));
assert(!confirmed({ ...lead, sales: {} }));
const test = {
  ...logged,
  email: "internal@example.invalid",
  sales: { ...logged.sales, internal: true, building: "Other" },
};
const totals = pipeline(
  [lead, logged, { ...logged, email: "lead@example.invalid" }, test],
  now,
);
assert.deepEqual(
  [
    totals.managers,
    totals.meetings,
    totals.demos,
    totals.proposals,
    totals.buildings,
  ],
  [1, 1, 1, 1, 1],
);
assert.equal(totals.queue.length, 3);
const queue = pipeline(
  [
    lead,
    { ...lead, stage: "Pilot" },
    { ...lead, stage: "Customer" },
    { ...lead, stage: "Lost" },
    { ...lead, owner: "" },
    { ...lead, follow: "" },
    { ...lead, follow: "2026-10-21" },
    { ...lead, follow: "2026-11-02" },
  ],
  now,
);
assert.deepEqual(
  queue.queue.map((l) => priority(l, now)),
  [0, 1, 2, 3, 4],
);
assert.equal(queue.attention.length, 4);
assert.equal(inquiry("Essai de 60 jours\nBonjour"), "Pilot request");
assert.equal(
  suggestedStep({
    ...lead,
    sales: undefined,
    request: "Walkthrough request\nExample",
  }),
  "Confirm preferred time",
);
assert.equal(suggestedStep(logged), "Review activation plan");
assert.equal(first48([lead], "", end).state, "Not scheduled");
assert.equal(first48([lead], start, Date.parse(start) - 1).state, "Scheduled");
assert.equal(first48([lead], start, end - 1).state, "In progress");
const audit = first48(
  [
    lead,
    test,
    { ...lead, received: undefined },
    { ...lead, received: new Date(end).toISOString() },
    {
      ...lead,
      received: new Date(end - 1).toISOString(),
      sales: { teamChecked: true, receiptChecked: true },
    },
  ],
  start,
  end + 86400000,
);
assert.equal(audit.state, "Window ended");
assert.equal(audit.rows.length, 2);
assert.equal(audit.pending.length, 1);
console.log(
  "PASS: priority, goals, de-duplication, written agreements, test exclusion, independent email checks and fixed 48h window over Toronto DST",
);
