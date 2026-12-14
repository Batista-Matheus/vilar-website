import { randomUUID } from "node:crypto";

export const runtime = "nodejs";
// Local burst guard supplements the Supabase Auth rate limit.
const attempts=new Map<string,{until:number;count:number}>();
function tooFrequent(email:string){
  const now=Date.now();
  const current=attempts.get(email);
  if(current&&current.until>now)return ++current.count>6;
  if(attempts.size>=1000){
    for(const [key,entry] of attempts)if(entry.until<=now)attempts.delete(key);
    if(attempts.size>=1000)return true;
  }
  attempts.set(email,{until:now+60000,count:1});
  return false;
}
const cookieName = "__Host-vilar-admin";
const env = (name: string) => process.env[name]?.trim().replace(/^["']|["']$/g,"").trim() || "";
function connection() {
  const base = env("SUPABASE_URL").replace(/\/+$/,"").replace(/\/rest\/v1$/,"");
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) || !key) throw new Error("configuration");
  return {base, key};
}
function call(path:string, token:string|null = null, init:RequestInit = {}) {
  const {base,key} = connection();
  const auth = path.startsWith("auth/");
  const apikey = auth ? env("SUPABASE_PUBLISHABLE_KEY") || key : key;
  const bearer = token || (!auth && key.startsWith("eyJ") ? key : null);
  return fetch(base+"/"+path, {
    ...init, cache:"no-store", redirect:"error", signal:AbortSignal.timeout(8000),
    headers:{apikey, "Content-Type":"application/json", ...(bearer ? {Authorization:"Bearer "+bearer}:{}), ...init.headers}
  });
}
function reply(data:object,status=200,token?:string,age=0){
  const headers = new Headers({"Cache-Control":"private, no-store","Vary":"Cookie","X-Robots-Tag":"noindex"});
  if(token!==undefined) headers.set("Set-Cookie",cookieName+"="+token+"; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age="+age);
  return Response.json(data,{status,headers});
}
const denied = () => reply({error:"Please sign in with an authorized Vilar account."},401,"");
const invalid = () => reply({error:"Check the fields and try again."},400);
const unavailable = () => reply({error:"Admin data is unavailable. Check the Supabase configuration and migration."},503);
const session = (req:Request) => (req.headers.get("cookie")||"").split(/;\s*/).find(c=>c.startsWith(cookieName+"="))?.slice(cookieName.length+1) || "";

async function member(token:string){
  if(!/^[a-zA-Z0-9_.-]{24,6000}$/.test(token))return null;
  const res=await call("auth/v1/user",token);
  if(res.status>=500)throw Error("auth");
  if(!res.ok)return null;
  const u=await res.json();
  if(!u.email || !u.email_confirmed_at || !/^[a-f0-9-]{36}$/i.test(u.id))return null;
  // Never bypass a verified second factor with a password-only session.
  if(u.factors?.some((f:{status:string})=>f.status==="verified") &&
    JSON.parse(Buffer.from(token.split(".")[1],"base64url").toString()).aal!=="aal2")return null;
  const allowed=await call("rest/v1/vilar_admin_members?select=user_id&user_id=eq."+u.id);
  if(!allowed.ok)throw Error("members");
  if((await allowed.json())[0]?.user_id!==u.id)return null;
  return {id:u.id as string,email:u.email as string};
}
async function rows(path:string) {
  const items=[];
  for(let page=0;page<100;page++){
    const res=await call("rest/v1/"+path+(path.includes("?")?"&":"?")+"limit=500&offset="+items.length,null,{headers:{Prefer:"count=exact"}});
    if(!res.ok)throw Error("read");
    const batch=await res.json();
    items.push(...batch);
    const total=res.headers.get("content-range")?.split("/")[1];
    if(!batch.length || (total && total!=="*" ? items.length>=Number(total) : batch.length<500))return items;
  }
  throw Error("too many rows");
}
export async function GET(req:Request){
  try{
    const user=await member(session(req));
    if(!user)return denied();
    const [inbox,records,traffic]=await Promise.all([
      rows("rpc/vilar_admin_inbox?order=id.asc"),
      rows("vilar_admin_records?select=id,revision,kind,body,created_at&order=id.asc"),
      rows("vilar_admin_traffic?order=day.desc&day=gte."+new Date(Date.now()-93*86400000).toISOString().slice(0,10))
    ]);
    return reply({email:user.email,inbox,records,traffic});
  }catch{return unavailable()}
}

function date(v:unknown,time=false) {
  if(v==="")return "";
  if(typeof v!=="string" || !(time?/^\d{4}-\d\d-\d\dT\d\d:\d\d$/:/^\d{4}-\d\d-\d\d$/).test(v))return null;
  const d=new Date(v+(time?":00Z":"T12:00:00Z"));
  return !isNaN(+d)&&d.toISOString().startsWith(v)?v:null;
}
const clean=(value:unknown,n:number)=>typeof value==="string"?value.trim().slice(0,n):"";
const cash=(n:unknown)=>typeof n==="number" && Number.isFinite(n) && n>=0 && n<=1e8?Math.round(n*100)/100:null;
const today=()=> new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Toronto"}).format(new Date());
async function save(input:Record<string,unknown>,user:string){
  const kind=input.kind;
  if(kind!=="lead"&&kind!=="cost")return invalid();
  const rev=Number(input.revision);
  if(!Number.isSafeInteger(rev)||rev<0||rev>2e9)return invalid();
  const id=clean(input.id,100)||kind+"-"+randomUUID();
  const imported=kind==="lead"&&/^in-[a-f\d-]{1,70}$/i.test(id);
  if(!imported&&(!id.startsWith(kind+"-")||!/^(lead|cost)-[a-f\d-]{36}$/i.test(id)))return invalid();
  const amount=cash(input.amount);
  if(amount===null)return invalid();
  const name=clean(input.name,120);
  const notes=clean(input.notes,2500);
  let body:Record<string,unknown>={name,amount,notes};
  if(kind==="cost"){
    if(!name)return invalid();
  }else{
    const stage=clean(input.stage,30);
    const plan=clean(input.plan,40);
    const contact={company:clean(input.company,160),name,email:clean(input.email,254),units:Number(input.units)};
    const follow=date(input.follow), meeting=date(input.meeting,true), start=date(input.start), won=date(input.won);
    if(!["New","Contacted","Walkthrough","Pilot","Customer","Lost"].includes(stage)||
       !["Core","Essential","Professional","Professional Plus","Complete","Enterprise","Custom"].includes(plan)||
       [follow,meeting,start,won].includes(null) || (stage==="Pilot"&&(!start || start>today())) ||
       (stage==="Customer"&&(!won || won>today())) || (stage==="Walkthrough"&&!meeting))return invalid();
    if(!imported && (!name||!contact.company||!/^\S+@\S+\.\S+$/.test(contact.email)||
        !Number.isInteger(contact.units)||contact.units<1||contact.units>1000000))return invalid();
    if(imported && !rev){
      const existing=await rows("rpc/vilar_admin_inbox?select=id&id=eq."+id.slice(3));
      if(existing[0]?.id!==id.slice(3))return invalid();
    }
    body={...(imported?{}:contact),plan,stage,follow,meeting,start,won,amount,notes,
      owner:clean(input.owner,90),next:clean(input.next,200)};
  }
  const path="rest/v1/vilar_admin_records"+(rev?"?id=eq."+id+"&revision=eq."+rev:"");
  const res=await call(path,null,{
    method:rev?"PATCH":"POST",headers:{Prefer:"return=representation"},
    body:JSON.stringify({id,kind,body,changed_by:user,changed_at:new Date().toISOString(),revision:rev+1})
  });
  if(res.status===409 || (res.ok && !(await res.json()).length))return reply({error:"Another change was saved first. Close this panel and refresh."},409);
  if(!res.ok)throw Error("write");
  return reply({ok:true,id});
}
export async function POST(req:Request){
  if(req.headers.get("origin")!==new URL(req.url).origin || !req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"Invalid origin or content type."},403);
  if(Number(req.headers.get("content-length"))>16000)return invalid();
  const raw=await req.text();
  if(Buffer.byteLength(raw)>16000)return invalid();
  let input;
  try{input=JSON.parse(raw)}catch{return invalid()}
  if(!input||typeof input!=="object"||Array.isArray(input))return invalid();
  try{
    if(input.action==="logout"){
      const token=session(req);
      if(token)await call("auth/v1/logout?scope=local",token,{method:"POST"}).catch(()=>null);
      return reply({ok:true},200,"");
    }
    if(input.action==="login"){
      const email=clean(input.email,254).toLowerCase();
      if(!email||typeof input.password!=="string"||!input.password)return invalid();
      if(tooFrequent(email))return reply({error:"Too many attempts. Please try again later."},429);
      const res=await call("auth/v1/token?grant_type=password",null,{method:"POST",body:JSON.stringify({email,password:input.password})});
      if(res.status===429)return reply({error:"Too many attempts. Please try again later."},429);
      if(res.status>=500)return unavailable();
      if(!res.ok)return denied();
      const {access_token,expires_in}=await res.json();
      if(!access_token||!await member(access_token))return denied();
      attempts.delete(email);
      return reply({ok:true},200,access_token,Math.min(3600,Math.floor(Number(expires_in)||3600)));
    }
    if(input.action!=="save")return invalid();
    const user=await member(session(req));
    if(!user)return denied();
    return await save(input,user.id);
  }catch{return unavailable()}
}

