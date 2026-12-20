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
for (const count of [1, 100, 101, 10000]) {
  for (const [channel, minutes, chats, total] of [
    ["chat", null, 500, 400],
    ["voice", 150, null, 600],
    ["both", 150, 500, 1000],
  ]) {
    const limits = monthlyUsage(count, 3, channel);
    assert.deepEqual(limits, { minutes, sms: null, chats });
    assert.equal(monthlyOverages(limits, usage).total, total);
  }
}
assert.throws(() => monthlyUsage(0, 0), RangeError);
console.log("PASS monthly allowances, fractional minutes and metered channels");
