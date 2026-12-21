import { registerHooks } from "node:module";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/components/essentials/answers.ts";
import {
  sample,
  today,
  ledger,
  periodName,
} from "../src/components/essentials/model.ts";

registerHooks({
  resolve(n, c, next) {
    if (n === "@/lib/demo-server")
      return next(
        new URL("../src/lib/demo-server.ts", import.meta.url).href,
        c,
      );
    return next(n, c);
  },
});
const { POST } = await import("../src/app/api/essentials/lya/route.ts");
const { POST: phone } =
  await import("../src/app/api/essentials/reception/route.ts");
const origin = "https://www.vilar.ca";
const secret = "s".repeat(72),
  token = "t".repeat(32),
  account = "AC" + "0".repeat(32);
Object.assign(process.env, {
  VERCEL_ENV: "production",
  VILAR_PUBLIC_LYA_SIGNING_KEY: secret,
  SUPABASE_URL: "https://fixture.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "fixture",
  TWILIO_ACCOUNT_SID: account,
  TWILIO_AUTH_TOKEN: token,
});
const owner = "10000000-0000-4000-8000-000000000001";
let access = false,
  allow = true,
  body,
  calls = [];
global.fetch = async (url, opts) => {
  if (url.endsWith("/auth/v1/user"))
    return Response.json({ id: owner, email_confirmed_at: "2026" });
  if (url.includes("essentials_lya_access?"))
    return Response.json(access ? [{ owner_id: owner }] : []);
  if (url.endsWith("vilar_allow_public_lya")) return Response.json(allow);
  if (
    url.endsWith("essentials_reception") ||
    url.endsWith("essentials_call_duration")
  ) {
    calls.push(JSON.parse(opts.body));
    return Response.json(true);
  }
  assert.equal(url, "https://app.vilar.ca/api/public-lya");
  assert.equal(
    opts.headers["X-Vilar-Signature"],
    createHmac("sha256", secret)
      .update("public-lya.v1." + opts.headers["X-Vilar-Time"] + "." + opts.body)
      .digest("hex"),
  );
  body = JSON.parse(opts.body);
  return Response.json({ task: "balances", draft: "" });
};
const ask = (data, auth = false, site = origin) =>
  POST(
    new Request(origin + "/api/essentials/lya", {
      method: "POST",
      headers: {
        origin: site,
        "content-type": "application/json",
        ...(auth ? { authorization: "Bearer " + "a".repeat(100) } : {}),
      },
      body: JSON.stringify(data),
    }),
  );
test("Owner approval, quotas and question-only relay", async () => {
  const q = { question: "Who owes rent?", demo: false };
  assert.equal((await ask(q)).status, 403);
  assert.equal((await ask(q, true)).status, 403);
  assert.equal((await ask({ ...q, demo: true }, true)).status, 400);
  assert.equal((await ask({ ...q, demo: true, entries: [] })).status, 400);
  assert.equal(
    (await ask({ ...q, demo: true }, false, "https://other.invalid")).status,
    403,
  );
  for (const question of [
    "Contact me@example.test",
    "unit 204",
    "PIN 1222",
    "100 King St",
  ])
    assert.equal((await ask({ question, demo: true })).status, 422);
  assert.equal(body, undefined);
  access = true;
  assert.equal((await ask(q, true)).status, 200);
  assert.deepEqual(body, {
    question: q.question,
    mode: "essentials",
    lang: "en-CA",
    previous: "",
    facts: "",
    sound: false,
  });
  assert.equal((await ask({ ...q, demo: true })).status, 200);
  allow = false;
  assert.equal((await ask(q, true)).status, 429);
});
test("Amounts stay local and follow filters, payments and active tenancies", () => {
  const a = sample(),
    month = today().slice(0, 7);
  const render = (task) =>
    answer(
      { task, draft: "" },
      {
        month,
        period: periodName(month),
        units: a.units,
        events: a.entries,
        rows: ledger(a, month),
      },
    );
  assert.match(render("balances").title, /600\.00/);
  assert.match(render("payments").title, /5,800\.00/);
  assert.match(render("expenses").details[1], /5,621\.50/);
  assert.match(render("messages").details[0], /Friday/);
  assert.equal(render("rentDraft").message.unit.id, "u1");
  assert.match(render("rentDraft").message.text, /600\.00/);
  assert.equal(render("repairDraft").message.unit.id, "u2");
  assert.equal(render("send").message, undefined);
  a.entries.find((e) => e.kind === "repair").status = "Complete";
  assert.equal(render("repairDraft").message, undefined);
  a.entries.push({ ...ledger(a, month)[1].payments[0], amount: 60000 });
  assert.equal(render("rentDraft").message, undefined);
  assert.match(render("balances").title, /No outstanding/);
});
test("Phone callbacks require an approved signed inbound request and do not store speech", async () => {
  const send = (fields, good = true, query = "") => {
    const url = origin + "/api/essentials/reception" + query;
    const params = {
      CallSid: "CA" + "1".repeat(32),
      AccountSid: account,
      To: "+14165550110",
      From: "+14165550111",
      Direction: "inbound",
      ...fields,
    };
    const sig = createHmac("sha1", good ? token : "invalid")
      .update(
        url +
          Object.keys(params)
            .sort()
            .map((k) => k + params[k])
            .join(""),
      )
      .digest("base64");
    return phone(
      new Request(url, {
        method: "POST",
        headers: {
          "x-twilio-signature": sig,
          "content-type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams(params),
      }),
    );
  };
  assert.equal((await send({}, false)).status, 403);
  assert.equal((await send({ Direction: "outbound-api" })).status, 403);
  assert.equal(calls.length, 0);
  assert.match(await (await send({})).text(), /Gather/);
  assert.equal(calls[0].p_caller, null);
  const callback = "?step=callback";
  assert.match(
    await (await send({ SpeechResult: "emergency" }, true, callback)).text(),
    /cannot dispatch/,
  );
  assert.equal(calls.length, 1);
  assert.match(
    await (
      await send({ SpeechResult: "repair private text" }, true, callback)
    ).text(),
    /inbox/,
  );
  assert.equal(calls[1].p_topic, "Repair");
  assert.ok(!JSON.stringify(calls).includes("private text"));
  assert.match(
    await (await send({ Digits: "2" }, true, callback)).text(),
    /leasing/,
  );
  assert.equal(
    (
      await send(
        { CallStatus: "completed", CallDuration: "67" },
        true,
        "?step=completed",
      )
    ).status,
    204,
  );
  assert.equal(calls.at(-1).p_seconds, 67);
});
