import test from "node:test";
import assert from "node:assert/strict";
import {
  price,
  sample,
  ledger,
  today,
} from "../src/components/essentials/model.ts";
test("Essentials charges once across all buildings", () => {
  assert.deepEqual(
    [1, 3, 5, 10, 15, 20, 25].map(price),
    [995, 995, 1395, 2395, 3395, 4395, 5395],
  );
  for (const n of [0, 26, 2.2, NaN]) assert.throws(() => price(n));
});
test("Partial payments, separate rent periods, credit and final month", () => {
  const a = sample(),
    month = today().slice(0, 7);
  const row = () => ledger(a, month)[1];
  assert.equal(row().due, 60000);
  a.entries.push({ ...row().payments[0], amount: 60000 });
  assert.equal(row().due, 0);
  a.entries.push({ ...row().payments[0], amount: 105 });
  assert.equal(row().credit, 105);
  assert.equal(ledger(a, a.units[1].start_month)[1].credit, 0);
  a.units[1].end_month = a.units[1].start_month;
  assert.equal(ledger(a, month).length, 2);
});
