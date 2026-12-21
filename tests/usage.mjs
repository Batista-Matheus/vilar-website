import assert from "node:assert/strict";
import { bill, monthlyOverages, monthlyUsage } from "../src/lib/rates.ts";

for (const [plan, base, rate, minutes, sms] of [
  [0, 24700, 200, 1.5, 12],
  [1, 29700, 350, 2.5, 15],
  [2, 39700, 500, 3.5, 18],
]) {
  for (const count of [1, 99, 100, 101, 200, 10000]) {
    const units = Math.max(100, count);
    const limits = monthlyUsage(count, plan);
    assert.deepEqual(limits, { minutes: minutes * units, sms: sms * units, chats: "unlimited" });
    const price = base + rate * (units - 100);
    assert.equal(bill(count, plan), price);
    assert.equal(bill(count, plan, 0, true), price * 10);
    const used = { ...limits, chats: 99999 };
    assert.equal(monthlyOverages(limits, used).total, 0);
    assert.deepEqual(
      monthlyOverages(limits, { ...used, minutes: used.minutes + 0.5, sms: used.sms + 1 }),
      { minutes: 10, sms: 6, chats: 0, total: 16 },
    );
  }
}
const usage = { minutes: 180, sms: 1600, chats: 600 };
assert.deepEqual(monthlyOverages(monthlyUsage(100, 0), usage), {
  minutes: 600,
  sms: 2400,
  chats: 0,
  total: 3000,
});
assert.equal(monthlyOverages(monthlyUsage(200, 0), usage).total, 0);
for (const count of [1, 100, 101, 200, 300, 500, 1000, 10000]) {
  const n = Math.max(100, count);
  for (const [channel, minutes, chats, fee] of [
    ["chat", null, n * 5, 4],
    ["voice", n * 1.5, null, 10],
    ["both", n * 1.5, n * 5, 14],
  ]) {
    const limits = monthlyUsage(count, 3, channel);
    assert.deepEqual(limits, { minutes, sms: null, chats });
    const atLimit = { minutes: n * 1.5, chats: n * 5, sms: 1600 };
    assert.equal(monthlyOverages(limits, atLimit).total, 0);
    assert.equal(monthlyOverages(limits, {
      ...atLimit, minutes: atLimit.minutes + 0.5, chats: atLimit.chats + 1,
    }).total, fee);
  }
}
assert.deepEqual(monthlyUsage(500, 3, "both"), { minutes: 750, sms: null, chats: 2500 });
assert.equal(monthlyOverages(monthlyUsage(100, 3, "both"), usage).total, 1000);
assert.throws(() => monthlyUsage(0, 0), RangeError);
console.log("PASS monthly allowances, fractional minutes and metered channels");
