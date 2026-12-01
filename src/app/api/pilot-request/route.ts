/**
 * POST /api/pilot-request
 *
 * Receives the "Start your 30-day pilot" form, stores it in Supabase
 * (public.pilot_requests) and emails it to support@vilar.ca through Resend.
 * A request counts as received when at least one of the two succeeds, so a
 * lead is never lost because only the email or only the database is down.
 *
 * Server-only environment variables (never NEXT_PUBLIC_):
 *   SUPABASE_URL                e.g. https://rkhujzjcsixlgehisgvr.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY   service role key (bypasses RLS; server only)
 *   RESEND_API_KEY              Resend API key
 *   PILOT_NOTIFY_TO             defaults to support@vilar.ca
 *   PILOT_NOTIFY_FROM           e.g. "Vilar Pilot <pilot@vilar.ca>" (a verified Resend sender)
 */

const MAX_BODY_BYTES = 8_000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type PilotRequest = {
  name: string;
  email: string;
  company: string;
  units: number;
  notes: string | null;
};

function clean(value: unknown, max: number): string {
  // Strip control characters (keeps line breaks) and trim.
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

function parse(body: Record<string, unknown>): PilotRequest | string {
  const name = clean(body.name, 120);
  const email = clean(body.email, 254).toLowerCase();
  const company = clean(body.company, 160);
  const notes = clean(body.notes, 2000) || null;
  const units = Number(body.units);
  if (!name) return "Enter your full name.";
  if (!EMAIL_RE.test(email)) return "Enter a valid work email.";
  if (!company) return "Enter your company.";
  if (!Number.isInteger(units) || units < 1 || units > 1_000_000)
    return "Enter the number of units in your portfolio.";
  return { name, email, company, units, notes };
}

/** Read an env var tolerating paste mistakes: surrounding spaces, newlines, quotes. */
function env(name: string): string {
  return String(process.env[name] ?? "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .trim();
}

/** Project URL only: drops a pasted /rest/v1 suffix and trailing slashes. */
function supabaseUrl(): string {
  const url = env("SUPABASE_URL").replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) ? url : "";
}

/**
 * Supabase server key, taken as the first valid token in the value so pasted
 * extras (arrows, labels, spaces) are ignored. Accepts the legacy service_role
 * JWT or the newer sb_secret_ key.
 */
function supabaseKey(): string {
  const raw = env("SUPABASE_SERVICE_ROLE_KEY");
  const key = raw.match(/eyJ[\w-]+\.[\w-]+\.[\w-]+|sb_secret_[\w-]+/)?.[0] ?? "";
  if (raw && !key)
    console.error("[pilot-request] SUPABASE_SERVICE_ROLE_KEY is not a service_role JWT or sb_secret_ key");
  if (key.startsWith("eyJ")) {
    try {
      const role = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role;
      if (role !== "service_role")
        console.error(`[pilot-request] SUPABASE_SERVICE_ROLE_KEY has role "${role}", expected "service_role"`);
    } catch {
      console.error("[pilot-request] SUPABASE_SERVICE_ROLE_KEY is not a readable JWT");
    }
  }
  return key;
}

/** sb_secret_ keys go only in `apikey`; legacy JWT keys also go in Authorization. */
function supabaseHeaders(key: string): Record<string, string> {
  return key.startsWith("eyJ")
    ? { apikey: key, Authorization: `Bearer ${key}` }
    : { apikey: key };
}

/** Resend API key: the first re_ token, ignoring anything pasted around it. */
function resendKey(): string {
  const raw = env("RESEND_API_KEY");
  const key = raw.match(/re_[A-Za-z0-9_]+/)?.[0] ?? "";
  if (raw && !key) console.error("[pilot-request] RESEND_API_KEY does not contain an re_ key");
  return key;
}

/** Log a failure without ever writing a key into the logs. */
function logFailure(step: string, error: unknown) {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  console.error(
    `[pilot-request] ${step} failed:`,
    message.replace(/(eyJ[\w-]+\.[\w-]+\.[\w-]+|sb_secret_\w+|re_\w+)/g, "[redacted]").slice(0, 300),
  );
}

async function store(request: PilotRequest): Promise<string | null> {
  const url = supabaseUrl();
  const key = supabaseKey();
  if (!url || !key) {
    console.error("[pilot-request] storage not configured:", !url ? "SUPABASE_URL missing or invalid" : "SUPABASE_SERVICE_ROLE_KEY missing");
    return null;
  }
  const response = await fetch(`${url}/rest/v1/pilot_requests`, {
    method: "POST",
    headers: {
      ...supabaseHeaders(key),
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({ ...request, source: "website" }),
  });
  if (!response.ok) {
    console.error("[pilot-request] store failed", response.status, (await response.text()).slice(0, 300));
    return null;
  }
  const [row] = (await response.json()) as Array<{ id: string }>;
  return row?.id ?? null;
}

async function markNotified(id: string) {
  const url = supabaseUrl();
  const key = supabaseKey();
  if (!url || !key) return;
  await fetch(`${url}/rest/v1/pilot_requests?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      ...supabaseHeaders(key),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ notified_at: new Date().toISOString() }),
  }).catch(() => undefined);
}

async function notify(request: PilotRequest): Promise<boolean> {
  const key = resendKey();
  const from = env("PILOT_NOTIFY_FROM");
  if (!key || !from) {
    console.error("[pilot-request] email not configured:", !key ? "RESEND_API_KEY missing" : "PILOT_NOTIFY_FROM missing");
    return false;
  }
  const to = env("PILOT_NOTIFY_TO") || "support@vilar.ca";
  const text = [
    "New pilot request from vilar website",
    "",
    `Name:     ${request.name}`,
    `Email:    ${request.email}`,
    `Company:  ${request.company}`,
    `Units:    ${request.units}`,
    "",
    "Buildings & PMS:",
    request.notes || "(not provided)",
    "",
    "Reply to this email to answer the requester directly.",
  ].join("\n");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: request.email,
      subject: `Pilot request · ${request.company} · ${request.units} units`,
      text,
    }),
  });
  if (!response.ok) {
    console.error("[pilot-request] email failed", response.status, (await response.text()).slice(0, 300));
    return false;
  }
  return true;
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES)
    return Response.json({ error: "Request is too large." }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill this field; bots do. Pretend success.
  if (clean(body.website, 200)) return Response.json({ ok: true });

  const parsed = parse(body);
  if (typeof parsed === "string") return Response.json({ error: parsed }, { status: 400 });

  // Each step is isolated: one failing (bad key, network, provider outage) never
  // takes the route down, and the other can still deliver the request.
  const storedId = await store(parsed).catch((error) => {
    logFailure("store", error);
    return null;
  });
  const emailed = await notify(parsed).catch((error) => {
    logFailure("email", error);
    return false;
  });
  if (storedId && emailed) await markNotified(storedId).catch(() => undefined);

  if (!storedId && !emailed) {
    return Response.json(
      { error: "We could not send your request right now." },
      { status: 503 },
    );
  }
  return Response.json({ ok: true });
}
