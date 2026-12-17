import { createHash } from "node:crypto";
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
const EMAIL_RE = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/;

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

const topics = {
 pilot:"30-day pilot", walkthrough:"Walkthrough request", quote:"Enterprise quote",
 licence:"Perpetual licence review", fr:"Essai de 30 jours"
};
type Intent=keyof typeof topics;
async function store(request:PilotRequest,id:string){
 const key=supabaseKey(), url=supabaseUrl();
 if(!key||!url)return false;
 const endpoint=url+"/rest/v1/pilot_requests";
 const headers={...supabaseHeaders(key),"Content-Type":"application/json"};
 const response=await fetch(endpoint,{
  method:"POST",headers:{...headers,Prefer:"return=minimal"},
  body:JSON.stringify({...request,id,source:"website"}),signal:AbortSignal.timeout(6500)
 });
 if(response.ok)return true;
 // Older installations can have a database-generated numeric ID. Use
 // the original insert contract only after a definitive type rejection.
 if(response.status===400){
   const code=(await response.json().catch(()=>({})))?.code;
   if(code==="22P02"||code==="428C9"){
     const legacy=await fetch(endpoint,{method:"POST",headers:{...headers,Prefer:"return=representation"},
      body:JSON.stringify({...request,source:"website"}),signal:AbortSignal.timeout(4500)});
     if(legacy.ok)return String((await legacy.json())[0].id);
   }
 }
 if(response.status===409){
  const res=await fetch(endpoint+"?select=id&id=eq."+id,{headers,cache:"no-store",signal:AbortSignal.timeout(4000)});
  if(res.ok)return (await res.json())[0]?.id===id;
 }
 console.error("[pilot-request] storage failed",response.status);return false;
}
async function notify(lead:PilotRequest,intent:Intent,id:string,receipt:boolean){
 const key=resendKey(),from=env("PILOT_NOTIFY_FROM");
 if(!key||!from)return false;
 const team=env("PILOT_NOTIFY_TO")||"support@vilar.ca";
 const title=topics[intent];
 const text=receipt?
  (intent==="fr"?"Merci pour votre demande d’essai. Notre équipe vous contactera par courriel.":intent==="walkthrough"?"Thanks for requesting a walkthrough. We will check your preferred time and email you to confirm. No appointment has been reserved yet.":"Thank you for your request. Our team will follow up by email to discuss the next steps.")+"\n\nVilar Technologies Inc. · support@vilar.ca":
  [title,lead.name,lead.email,lead.company,lead.units+" units",lead.notes,id].filter(Boolean).join("\n");
 const mailKey=receipt?createHash("sha256").update(lead.email+"|"+intent+"|"+new Date().toISOString().slice(0,10)).digest("hex")+"-receipt":id+"-team";
 const response=await fetch("https://api.resend.com/emails",{method:"POST",
  headers:{"Content-Type":"application/json",Authorization:"Bearer "+key,"Idempotency-Key":mailKey},
  body:JSON.stringify({from,to:[receipt?lead.email:team],reply_to:receipt?team:lead.email,
   subject:receipt?"Vilar · "+title+(intent==="fr"?" — demande reçue":" received"):"Vilar · "+title+" · "+lead.units+" units",text}),
  signal:AbortSignal.timeout(6000)});
 if(!response.ok)console.error("[pilot-request] delivery failed",receipt?"receipt":"team",response.status);
 return response.ok;
}
function bad(error="Invalid request.",status=400){return Response.json({error},{status})}
export async function POST(req:Request){
 const origin=req.headers.get("origin");
 if(origin&&origin!==new URL(req.url).origin)return bad("Invalid origin.",403);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return bad("JSON required.",415);
 const raw=await req.text();
 if(Buffer.byteLength(raw)>MAX_BODY_BYTES)return bad("Request is too large.",413);
 let body:Record<string,unknown>;
 try{body=JSON.parse(raw)}catch{return bad()}
 if(!body||typeof body!=="object"||Array.isArray(body))return bad();
 if(clean(body.website,200))return Response.json({ok:true});
 const parsed=parse(body);if(typeof parsed==="string")return bad(parsed);
 const kind=body.intent??"pilot";
 if(typeof kind!=="string"||!Object.hasOwn(topics,kind))return bad();
 const intent=kind as Intent;
 const preferred=intent==="walkthrough"?clean(body.preferred,60):"";
 if(intent==="walkthrough"){
  if(!/^\d{4}-\d\d-\d\d (09:30|11:00|13:30|15:00|16:00) America\/Toronto$/.test(preferred))return bad();
  const day=preferred.slice(0,10),d=new Date(day+"T12:00:00Z");
  if(isNaN(+d)||d.toISOString().slice(0,10)!==day||[0,6].includes(d.getUTCDay())||day<=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Toronto"}).format(new Date())||+d>Date.now()+16*86400000)return bad();
 }
 const lead={...parsed,notes:[topics[intent],preferred,parsed.notes].filter(Boolean).join("\n").slice(0,2000)};
 // Derive an opaque UUID from the submission and the exact payload. A retry
 // reuses the primary key and both delivery keys without a schema migration.
 const seed=typeof body.submission==="string"?body.submission.slice(0,64):new Date().toISOString().slice(0,13);
 const hash=createHash("sha256").update(seed+JSON.stringify(lead)).digest("hex");
 const id=[hash.slice(0,8),hash.slice(8,12),"4"+hash.slice(13,16),"8"+hash.slice(17,20),hash.slice(20,32)].join("-");
 const stored=await store(lead,id).catch(e=>{logFailure("store",e);return false});
 const sent=await notify(lead,intent,id,false).catch(e=>{logFailure("team",e);return false});
 if(!stored&&!sent)return bad("We could not send your request right now.",503);
 if(stored&&sent){
  await fetch(supabaseUrl()+"/rest/v1/pilot_requests?id=eq."+encodeURIComponent(typeof stored==="string"?stored:id),{method:"PATCH",
   headers:{...supabaseHeaders(supabaseKey()),"Content-Type":"application/json"},
   body:JSON.stringify({notified_at:new Date().toISOString()}),signal:AbortSignal.timeout(3000)}).catch(()=>undefined);
 }
 const receipt=await notify(lead,intent,id,true).catch(e=>{logFailure("receipt",e);return false});
 console.info("[vilar] request accepted",{id,intent,stored:Boolean(stored),sent,receipt});
 return Response.json({ok:true});
}
