import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
export const setting=(name:string)=>(process.env[name]||"").trim().replace(/^["']|["']$/g,"").trim();
export const web="https://www.vilar.ca";
export const desk="https://demo.vilar.ca";
export const cookie="__Host-vilar-demo";
export const token=()=>randomBytes(32).toString("hex");
export const digest=(s:string)=>createHash("sha256").update(s).digest("hex");
export const valid=(x:unknown):x is string=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
export function matches(a:string,b:string){
  return !!a&&!!b&&timingSafeEqual(Buffer.from(digest(a),"hex"),Buffer.from(digest(b),"hex"));
}
export function config(){
  const address=setting("VILAR_MAILING_ADDRESS");
  return {address,enabled:process.env.VERCEL_ENV!=="preview"&&!!address&&!!setting("CRON_SECRET")&&setting("VILAR_DEMO_FOLLOWUP")==="1"};
}
export function preference(id:string){
  const key=setting("CRON_SECRET");
  if(!key)throw new Error("Signing not configured");
  return id+"."+createHmac("sha256",key).update("vilar-demo-stop-v1:"+id).digest("hex");
}
export async function database(path:string,body?:object,method="POST"){
  const base=setting("SUPABASE_URL").replace(/\/+$/,"").replace(/\/rest\/v1$/,"");
  const key=setting("SUPABASE_SERVICE_ROLE_KEY");
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)||!key)throw new Error("configuration");
  const r=await fetch(base+"/rest/v1/"+path,{cache:"no-store",method,redirect:"error",headers:{
    "Content-Type":"application/json",apikey:key,...(key.startsWith("eyJ")?{Authorization:"Bearer "+key}:{})
  },body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(6500)});
  if(!r.ok)throw new Error("database");
  const data=await r.text();return data?JSON.parse(data):null;
}
export async function deliver(to:string,subject:string,text:string,id:string,optout?:string){
  const key=setting("RESEND_API_KEY").match(/re_[A-Za-z0-9_]+/)?.[0];
  const from=setting("PILOT_NOTIFY_FROM");
  if(!key||!from)throw new Error("mail");
  const r=await fetch("https://api.resend.com/emails",{method:"POST",redirect:"error",
    headers:{Authorization:"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":id},
    body:JSON.stringify({from,to:[to],reply_to:setting("PILOT_NOTIFY_TO")||"support@vilar.ca",subject,text,
      ...(optout?{headers:{"List-Unsubscribe":"<"+optout+">","List-Unsubscribe-Post":"List-Unsubscribe=One-Click"}}:{})}),
    signal:AbortSignal.timeout(6500)});
  if(!r.ok)throw new Error("mail");
  const result=await r.json();
  if(!result.id)throw new Error("mail");
  return String(result.id);
}
export async function unsubscribe(code:string){
  const id=code.split(".")[0];
  if(!/^[a-f0-9-]{36}$/.test(id)||!matches(code,preference(id)))return false;
  await database("vilar_demo_leads?id=eq."+id,{unsubscribed_at:new Date().toISOString(),follow_state:"stopped"},"PATCH");
  return true;
}
export function json(data:object,status=200,session?:string,expires?:string){
  const headers=new Headers({"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex"});
  if(session!==undefined)headers.set("Set-Cookie",cookie+"="+session+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+
    (expires?Math.max(0,Math.min(604800,Math.floor((Date.parse(expires)-Date.now())/1000))):0));
  return Response.json(data,{status,headers});
}
