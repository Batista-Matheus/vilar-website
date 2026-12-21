import { createHmac } from "node:crypto";
import { database, setting } from "@/lib/demo-server";

export const maxDuration = 30;
const reply = (data: object, status = 200) =>
  Response.json(data, {
    status,
    headers: {
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex",
    },
  });
const privateText =
  /@|https?:|www\.|(?:\d[\s().+-]*){7}|\b(?:pin|password|passcode|access code|door code|unit|suite|apt|apartment)\s*[:#-]?\s*\d|\b\d+\s+[\w'-]+\s+(?:st|street|road|rd|ave|avenue|drive|dr|lane|blvd|court|place)\b/i;
const down = () => reply({ error: "offline" }, 503);
const tasks = [
  "summary",
  "balances",
  "payments",
  "expenses",
  "repairs",
  "messages",
  "rentDraft",
  "repairDraft",
  "help",
];
async function getOwner(req: Request) {
  const token = req.headers.get("authorization") || "";
  const base = setting("SUPABASE_URL")
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/, "");
  if (
    !/^Bearer [\w.-]{60,5000}$/.test(token) ||
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)
  )
    return null;
  const r = await fetch(base + "/auth/v1/user", {
    headers: {
      authorization: token,
      apikey: setting("SUPABASE_SERVICE_ROLE_KEY"),
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!r.ok) return null;
  const user = await r.json();
  if (
    !user.email_confirmed_at ||
    user.is_anonymous ||
    !/^[a-f0-9-]{36}$/.test(user.id)
  )
    return null;
  const grants = await database(
    "essentials_lya_access?select=owner_id&enabled=is.true&owner_id=eq." +
      user.id +
      "&limit=1",
    undefined,
    "GET",
  );
  return grants?.[0]?.owner_id === user.id ? user.id : null;
}
export async function POST(req: Request) {
  const url = new URL(req.url);
  if (
    url.protocol !== "https:" ||
    !["vilar.ca", "www.vilar.ca"].includes(url.hostname) ||
    req.headers.get("origin") !== url.origin ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return reply({ error: "origin" }, 403);
  const secret = setting("VILAR_PUBLIC_LYA_SIGNING_KEY");
  if (secret.length < 64 || process.env.VERCEL_ENV !== "production")
    return down();
  try {
    if (Number(req.headers.get("content-length")) > 1800)
      return reply({ error: "size" }, 413);
    const raw = await req.text();
    if (Buffer.byteLength(raw) > 1800) return reply({ error: "size" }, 413);
    const input = JSON.parse(raw);
    const question =
      typeof input?.question === "string"
        ? input.question.replace(/\s+/g, " ").trim()
        : "";
    if (
      !question ||
      question.length > 280 ||
      typeof input.demo !== "boolean" ||
      Object.keys(input).some((k) => k !== "question" && k !== "demo")
    )
      return reply({ error: "question" }, 400);
    if (privateText.test(question)) return reply({ error: "private" }, 422);
    // No account data is available in public demo mode.
    if (input.demo && req.headers.has("authorization"))
      return reply({ error: "session" }, 400);
    const ip = (
      req.headers.get("x-vercel-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "shared"
    )
      .split(",")[0]
      .trim()
      .slice(0, 64);
    const owner = input.demo ? null : await getOwner(req);
    if (!input.demo && !owner) return reply({ error: "activation" }, 403);
    const sign = (s: string) =>
      createHmac("sha256", secret).update(s).digest("hex");
    const bucket = sign(
      "essentials." +
        new Date().toISOString().slice(0, 10) +
        "." +
        (owner || ip),
    );
    if (
      (await database("rpc/vilar_allow_public_lya", { p_bucket: bucket })) !==
      true
    )
      return reply({ error: "limit" }, 429);
    const body = JSON.stringify({
      mode: "essentials",
      question,
      previous: "",
      lang: "en-CA",
      sound: false,
      facts: "",
    });
    const stamp = String(Date.now());
    const r = await fetch("https://app.vilar.ca/api/public-lya", {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(17500),
      headers: {
        "Content-Type": "application/json",
        "X-Vilar-Time": stamp,
        "X-Vilar-Signature": sign("public-lya.v1." + stamp + "." + body),
      },
      body,
    });
    if (!r.ok) return down();
    const { task, draft } = await r.json();
    if (!tasks.includes(task)) return down();
    return reply({
      task,
      draft: typeof draft === "string" && draft.length <= 320 ? draft : "",
    });
  } catch (e) {
    return e instanceof SyntaxError ? reply({ error: "invalid" }, 400) : down();
  }
}
