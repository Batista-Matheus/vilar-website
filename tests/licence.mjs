import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({
  resolve(name, context, next) {
    return next(name === "./rates" ? "./rates.ts" : name, context);
  },
});
const { estimate, selfOptions, compareHosting, parseCost, managedPricing, breakEvenYear } =
  await import("../src/lib/permanent.ts");
import { total } from "../src/lib/rates.ts";
for (const units of [1, 30, 50, 99, 100, 101, 133, 134, 150, 169, 290, 2000, 2500, 10000]) {
  for (const count of [1, 3, 6])
    for (const plan of ["permanent", "self"]) {
      const q = estimate(units, plan, count);
      const base = 39700 + Math.max(0, units - 100) * 500;
      const expected = plan === "self" ? Math.max(1199500, units * 11995) : 14 * base;
      assert.equal(q.upfront, expected);
      assert.equal(q.monthly, plan === "self" ? 0 : (base * 55) / 100);
      assert.equal(q.fiveYears, q.upfront + 48 * q.monthly);
      assert.equal(q.payment * (count - 1) + q.last, q.upfront);
      const annual = estimate(units, plan, count, true);
      assert.equal(annual.yearly, 10 * q.monthly);
      assert.equal(annual.fiveYears, expected + 4 * annual.yearly);
      if (plan === "permanent") {
        assert.equal(annual.fiveYears, 36 * base);
        assert.equal(annual.upfront + 9 * annual.yearly, 63.5 * base);
      }
    }
}
assert.equal(estimate(100, "permanent", 1).upfront, 555800);
assert.equal(estimate(100, "permanent", 1).monthly, 21835);
assert.equal(estimate(100, "permanent", 1, true).fiveYears, 1429200);
assert.match(managedPricing(), /55%/);
assert.match(managedPricing(true), /55 %/);
const price = estimate(282, "self", 1).upfront;
const sub = Math.round(total(282, 2) * 100);
assert.equal(price, 3382590);
assert.equal(compareHosting(price, sub, 20000, 0).fiveYears, 4342590);
assert.equal(compareHosting(price, sub, 200000, 0).breakEven, null);
assert.equal(compareHosting(price, sub, sub, 0).breakEven, null);
assert.equal(compareHosting(price, sub, 20000, 0, 0, 12 * (sub - 20000)).breakEven, null);
assert.deepEqual(selfOptions(282, price), { support: 29900, lya: 14100, voice: 8460, updates: 338259 });
assert.equal(breakEvenYear(1199500, 595000, 0), 3);
assert.equal(breakEvenYear(1199500, 595000, 595000), null);
assert.equal(breakEvenYear(1199500, 595000, 300000), 4);
for (const n of [1, 99, 107, 108, 150, 282, 290, 2500, 10000]) {
  const p = estimate(n, "self", 1).upfront,
    monthly = Math.round(total(n, 2) * 100);
  for (const h of [0, 20000, 50000, monthly - 1, monthly, monthly + 1])
    for (const annual of [0, Math.round(p / 10)]) {
      const { breakEven, fiveYears } = compareHosting(p, monthly, h, 1234, 0, annual);
      const diff = (m) => m * monthly - (p + 1234 + (m - 12) * h + Math.ceil((m - 12) / 12) * annual);
      assert.equal(fiveYears, 60 * monthly - diff(60));
      if (breakEven === null) assert.ok(12 * (monthly - h) <= annual);
      else {
        assert.ok(diff(breakEven - 1) <= 0);
        for (let m = breakEven; m < breakEven + 25; m++) assert.ok(diff(m) > 0);
      }
    }
}
for (const v of ["", "-1", "abc", "2.001", "1e2", "10000000"]) assert.equal(parseCost(v), null);
assert.equal(parseCost("149,95"), 14995);
assert.equal(parseCost("0"), 0);
console.log("Licence, instalments, annual renewals and break-even calculations passed");
