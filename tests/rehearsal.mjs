// Offline cases only. No admin API, grants, billing or outbound calls.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  create,
  median,
  measures,
  examples,
  readiness,
  outcome,
  shift,
  report,
  restore,
  phases,
  ticket,
  training,
  intents,
} from "../src/components/admin/rehearsal.ts";
const day = "2026-12-14";
const paid = create(day, 1);
test("Calendar days span year boundaries and Toronto daylight changes", () => {
  assert.equal(shift(day, -30), "2026-11-14");
  assert.equal(shift(day, 60), "2027-02-12");
  assert.equal(shift("2026-03-07", 2), "2026-03-09");
  assert.equal(shift("2026-10-31", 2), "2026-11-02");
  assert.equal(shift("2028-02-28", 1), "2028-02-29");
});
test("Median accepts unsorted data and rejects unknown response times", () => {
  assert.equal(median([3, 8, 2, 20]), 5.5);
  assert.equal(median([5, 2, 10]), 5);
  for (const a of [[], [-1, 5], [NaN, 4], [Infinity]])
    assert.equal(median(a), null);
  const m = measures(paid);
  assert.deepEqual([m.baseMedian, m.endMedian, m.drop], [120, 90, 25]);
});
test("Walk all six checkpoints without a live building", () => {
  const s = create(day);
  assert.equal(phases.length, 6);
  assert(readiness(s)[0]);
  s.day++;
  assert(!readiness(s)[1]);
  training.forEach((_, i) => (s.setup[i] = true));
  assert(readiness(s)[1]);
  s.day++;
  assert.equal(ticket.map((x) => x[0]).join(","), "M01,F01,F01,G01");
  for (let i = 0; i < ticket.length; i++) {
    assert(!readiness(s)[2]);
    s.ticket++;
  }
  assert(readiness(s)[2]);
  s.day++;
  assert(readiness(s)[3]);
  s.resolved = true;
  s.day++;
  assert(readiness(s)[4]);
  s.paid = true;
  assert(!outcome(s).eligible);
  s.day++;
  assert(outcome(s).eligible);
  assert.match(report(s), /VTR-007/);
});
const expected = [
  "Não expandir",
  "Elegível para revisão",
  "Resultado inconclusivo",
  "Não expandir",
  "Expansão bloqueada",
];
examples.forEach((title, i) =>
  test(title, () => {
    const s = create(day, i),
      m = measures(s),
      o = outcome(s);
    assert.equal(o.eligible, i === 1);
    assert.equal(o.title, expected[i]);
    assert.equal(m.final.length, i === 2 ? 4 : 12);
    assert.equal(m.endMedian, [90, 90, 80, 108, 90][i]);
    assert.match(report(s), /SIMULAÇÃO/);
    assert(report(s).includes(expected[i]));
  }),
);
test("Inclusive target, sample size and guard against incomplete evidence", () => {
  assert(outcome({ ...paid, target: "25", minimum: "12" }).eligible);
  for (const patch of [
    { minimum: "13" },
    { minimum: "0" },
    { target: "26" },
    { target: "0" },
    { target: "" },
    { target: "101" },
    { resolved: false },
    { fix: " " },
    { ticket: 3 },
    { setup: [true] },
    { ai: "-1" },
    { quote: "0" },
    { support: "1e2" },
    { intent: intents[3] },
    { deadline: shift(day, 61) },
    { destination: "" },
    { critical: true },
    { paid: false },
  ])
    assert(!outcome({ ...paid, ...patch }).eligible);
});
test("Restore synthetic edits or fall back to the unpaid example", () => {
  assert.deepEqual(restore(JSON.stringify(paid), day), paid);
  for (const raw of [
    null,
    "{",
    "{}",
    JSON.stringify({ ...paid, start: "2026-02-30" }),
    JSON.stringify({ ...paid, day: 17 }),
  ]) {
    assert.deepEqual(restore(raw, day), create(day, 0));
  }
  assert(!report(create(day)).includes("Período final"));
});
