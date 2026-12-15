import { randomBytes, createHash, randomUUID } from "node:crypto";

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
  const auth = path.startsWith("auth/") && !path.startsWith("auth/v1/admin/");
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
    const [inbox,records,traffic,pilots]=await Promise.all([
      rows("rpc/vilar_admin_inbox?order=id.asc"),
      rows("vilar_admin_records?select=id,revision,kind,body,created_at&order=id.asc"),
      rows("vilar_admin_traffic?order=day.desc&day=gte."+new Date(Date.now()-93*86400000).toISOString().slice(0,10)),
      rows("vilar_admin_pilots?select=lead_id,building,manager_email,modules,starts,ends,mail_state,mailed_at,units_loaded,valid_until,activated_at&order=lead_id.asc")
    ]);
    const stamp=env("VILAR_SALES_RELEASE_AT");
    const release=/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(stamp) && Number.isFinite(Date.parse(stamp)) &&
      new Date(stamp).toISOString()===stamp.replace("Z",".000Z") ? stamp : "";
    return reply({email:user.email,inbox,records,traffic,pilots,release,defaultOwner:env("VILAR_SALES_OWNER").slice(0,90)});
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
    if(rev){
      const [pilot]=await rows("vilar_admin_pilots?select=starts&lead_id=eq."+id);
      if(pilot&&(start!==pilot.starts||!["Pilot","Customer","Lost"].includes(stage)))return invalid();
    }
    const sales:Record<string,unknown>={};
    if(input.sales!==undefined){
      const values=input.sales;
      if(!values||typeof values!=="object"||Array.isArray(values))return invalid();
      const fields=values as Record<string,unknown>;
      for(const [key,limit] of Object.entries({building:160,issue:350,agreement:200,scope:350,participants:350,exitPlan:350})){
        if(fields[key]!==undefined && typeof fields[key]!=="string")return invalid();
        sales[key]=clean(fields[key],limit);
      }
      for(const key of ["qualified","demo","proposal","activation"]){
        const day=date(fields[key]===undefined?"":fields[key]);
        if(day===null || (key!=="activation"&&day>today()))return invalid();
        sales[key]=day;
      }
      for(const key of ["confirmed","teamChecked","receiptChecked","internal"]){
        if(fields[key]!==undefined&&typeof fields[key]!=="boolean")return invalid();
        sales[key]=fields[key]===true;
      }
      if((sales.confirmed&&!meeting)||(!imported&&(sales.teamChecked||sales.receiptChecked)))return invalid();
    }
    body={...(imported?{}:contact),plan,stage,follow,meeting,start,won,amount,notes,sales,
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
const digest=(value:string)=>createHash("sha256").update(value).digest("hex");
async function invitation(filter:string,values:object){
  const result=await call("rest/v1/vilar_admin_invites?select=email,user_id&"+filter,null,{
    method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify(values)
  });
  if(!result.ok)throw Error("invite");
  return (await result.json())[0];
}
async function invite(input:Record<string,unknown>){
  const email=clean(input.email,254).toLowerCase();
  if(!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email))return invalid();
  const key=env("RESEND_API_KEY").match(/re_[A-Za-z0-9_]+/)?.[0],from=env("PILOT_NOTIFY_FROM");
  if(!key||!from)return unavailable();
  const accepted=()=>reply({ok:true},202);
  const now=new Date().toISOString();
  const match="email=eq."+encodeURIComponent(email)+"&claimed_at=is.null&expires_at=gt."+now;
  // Atomic reservation. There is no public path for adding addresses or reissuing tokens.
  const slot=await invitation(match+"&reserved_at=is.null&user_id=is.null",{reserved_at:now});
  if(slot?.email!==email)return accepted();
  const result=await call("auth/v1/admin/generate_link",null,{method:"POST",body:JSON.stringify({type:"invite",email})});
  if(!result.ok){console.error("[vilar] invite generation failed",result.status);return accepted()}
  const grant=await result.json();
  if(!grant.id||grant.email!==email||grant.email_confirmed_at||!/^\w{40,128}$/.test(grant.hashed_token))return accepted();
  if(!await invitation(match+"&user_id=is.null",{user_id:grant.id,token_digest:digest(grant.hashed_token)}))return accepted();
  const link="https://vilar.ca/admin#activate="+grant.hashed_token;
  const mail=await fetch("https://api.resend.com/emails",{method:"POST",redirect:"error",
    headers:{"Content-Type":"application/json",Authorization:"Bearer "+key,"Idempotency-Key":"staff-"+grant.id},
    body:JSON.stringify({from,to:[email],subject:"Vilar Admin · Activate your account",
      text:["You’ve been invited to manage Vilar’s sales and finance workspace.","Open this private link and set your password now. It can only be used once.",link,"If you weren’t expecting this invitation, ignore this email. Never forward the link.","Vilar Technologies Inc."].join("\n\n")}),
    signal:AbortSignal.timeout(8000)});
  if(mail.ok)await invitation("user_id=eq."+grant.id,{sent_at:new Date().toISOString()});
  else console.error("[vilar] invitation delivery failed",mail.status);
  return accepted();
}
async function activate(input:Record<string,unknown>){
  if(typeof input.token!=="string"||!/^\w{40,128}$/.test(input.token)||typeof input.password!=="string"||
    input.password.length<12||Buffer.byteLength(input.password)>72)return null;
  const now=new Date().toISOString();
  const slot=await invitation("token_digest=eq."+digest(input.token)+"&claimed_at=is.null&expires_at=gt."+now,
    {claimed_at:now,token_digest:null});
  if(!slot?.user_id)return null;
  const check=await call("auth/v1/verify",null,{method:"POST",body:JSON.stringify({type:"invite",token_hash:input.token})});
  if(!check.ok)return null;
  const session=await check.json();
  if(!session.access_token||session.user?.id!==slot.user_id||session.user.email!==slot.email||!session.user.email_confirmed_at)return null;
  const changed=await call("auth/v1/user",session.access_token,{method:"PUT",body:JSON.stringify({password:input.password})});
  if(!changed.ok)return null;
  const finish=await call("rest/v1/rpc/vilar_finish_invite",null,{method:"POST",body:JSON.stringify({p_user:slot.user_id})});
  if(!finish.ok||await finish.json()!==true)return null;
  return slot.email;
}

async function sendAccess(to:string,subject:string,text:string){
  const key=env("RESEND_API_KEY").match(/re_[A-Za-z0-9_]+/)?.[0],from=env("PILOT_NOTIFY_FROM");
  if(!key||!from)return false;
  const res=await fetch("https://api.resend.com/emails",{method:"POST",redirect:"error",
    headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},
    body:JSON.stringify({from,to:[to],subject,text}),signal:AbortSignal.timeout(7000)});
  return res.ok;
}
async function recover(email:string){
  const ack=()=>reply({ok:true},202);
  if(!/^[a-z0-9._+-]+@[a-z0-9.-]+[.][a-z]+$/.test(email)||tooFrequent("recover:"+email))return ack();
  try{
    const slot=await call("rest/v1/rpc/vilar_begin_recovery",null,{method:"POST",body:JSON.stringify({p_email:email})});
    if(!slot.ok||await slot.json()!==true)return ack();
    const created=await call("auth/v1/admin/generate_link",null,{method:"POST",body:JSON.stringify({type:"recovery",email})});
    if(!created.ok)return ack();
    const link=await created.json();
    if(link.email!==email||!/^\w{40,128}$/.test(link.hashed_token))return ack();
    const sent=await sendAccess(email,"Vilar · Reset your password",
      "Use this single-use link to set a new password. Do not forward it.\n\nhttps://app.vilar.ca/#recover="+link.hashed_token+
      "\n\nYour authenticator is still required if you enabled two-step verification. If you did not request this, ignore this message.");
    if(!sent)console.error("[vilar] recovery delivery unavailable");
  }catch{console.error("[vilar] recovery unavailable")}
  return ack();
}

async function secondFactor(token:string,code:unknown){
  if(typeof code!=="string"||!/^\d{6}$/.test(code))return null;
  const current=await call("auth/v1/user",token);
  if(!current.ok)return null;
  const factor=(await current.json()).factors?.find((f:{factor_type:string;status:string})=>f.factor_type==="totp"&&f.status==="verified");
  if(!factor||!/^[a-f0-9-]{36}$/i.test(factor.id))return null;
  const path="auth/v1/factors/"+factor.id;
  const challenge=await call(path+"/challenge",token,{method:"POST",body:"{}"});
  if(!challenge.ok)return null;
  const verify=await call(path+"/verify",token,{method:"POST",body:JSON.stringify({challenge_id:(await challenge.json()).id,code})});
  return verify.ok?await verify.json():null;
}
async function directory(actor:string,input:Record<string,unknown>){
  const {lead,operation,values}=input;
  if(typeof lead!=="string"||lead.length>100||typeof operation!=="string"||!["list","modules","import","permissions","revoke","invite"].includes(operation))return invalid();
  const rpc=async(action:string,data:unknown)=>call("rest/v1/rpc/vilar_directory",null,{method:"POST",
    body:JSON.stringify({p_actor:actor,p_lead:lead,p_action:action,p_input:data})});
  const failed=()=>reply({error:"Check the building, unit and email. Accounts can only belong to one pilot. Wait one minute before resending."},409);
  if(operation!=="invite"){
    if(operation==="import"&&(!Array.isArray(values)||!values.length||values.length>500))return invalid();
    const res=await rpc(operation,values||{});
    return res.ok?reply(await res.json()):failed();
  }
  if(input.send!==true||typeof input.id!=="string")return invalid();
  const secret=randomBytes(32).toString("hex"),hash=digest(secret);
  const slot=await rpc("invite",{id:input.id,digest:hash});
  if(!slot.ok)return failed();
  const {email,kind,existing}=await slot.json();
  const sent=await sendAccess(email,"Vilar OS · "+(kind==="resident"?"Resident":"Team")+" invitation",
    "You have been invited to your building’s Vilar workspace.\n\n"+
    (existing?"Use your existing password to accept.":"Choose your password to accept.")+
    " This private link expires in 48 hours. Do not forward it.\n\nhttps://www.vilar.ca/admin/manager#"+
    (existing?"existing":"person")+"="+secret+"\n\nIf you weren’t expecting this invitation, ignore it.").catch(()=>false);
  await rpc("delivery",{digest:hash,sent});
  return reply({sent});
}
async function managerMail(actor:string,id:string){
  const secret=randomBytes(32).toString("hex");
  const update=async(state:string)=>call("rest/v1/rpc/vilar_manager_mail",null,{method:"POST",body:JSON.stringify({
    p_actor:actor,p_id:id,p_digest:digest(secret),p_state:state
  })});
  const reservation=await update("sending");
  if(!reservation.ok)return false;
  const {email,newAccount,building,ends}=await reservation.json();
  const key=env("RESEND_API_KEY").match(/re_[A-Za-z0-9_]+/)?.[0],from=env("PILOT_NOTIFY_FROM");
  let sent=false;
  try{
    if(key&&from){
      const link=newAccount?"https://www.vilar.ca/admin/manager#join="+secret:"https://app.vilar.ca/";
      const response=await fetch("https://api.resend.com/emails",{method:"POST",redirect:"error",
        headers:{"Content-Type":"application/json",Authorization:"Bearer "+key,"Idempotency-Key":"manager-"+digest(secret)},
        body:JSON.stringify({from,to:[email],subject:"Vilar OS · Your building workspace",
          text:["Welcome to Vilar OS",String(building).replace(/[\r\n]/g," ")+" is ready for you.",
            newAccount?"Set your password using this private link within 48 hours. Use it once and do not forward it.":"Sign in with your existing manager account.",
            link,"Your scheduled pilot end date is "+ends+" (Toronto time).",
            "If this invitation was unexpected, ignore it and contact Vilar. No payment is required."].join("\n\n")}),
        signal:AbortSignal.timeout(8000)});
      sent=response.ok;
    }
  }catch{sent=false}
  await update(sent?"sent":"failed").catch(()=>null);
  return sent;
}

async function acceptManager(input:Record<string,unknown>){
  const expired=()=>reply({error:"This invitation is unavailable. Ask your Vilar contact for a fresh link."},400);
  const {token,password}=input;
  const person=input.action==="accept-person";
  if(typeof token!=="string"||!/^[a-f0-9]{64}$/.test(token)||typeof password!=="string"||password.length<(person&&input.existing?1:12)||Buffer.byteLength(password)>72)return invalid();
  const claim=async (user:string|null)=>{
    const res=await call("rest/v1/rpc/"+(person?"vilar_claim_person":"vilar_claim_manager"),null,{method:"POST",body:JSON.stringify({p_digest:digest(token),p_user:user})});
    if(!res.ok)return null;
    return await res.json().catch(()=>null);
  };
  const email=await claim(null);
  if(!email||typeof email!=="string")return expired();
  if(tooFrequent("manager-"+digest(token)))return reply({error:"Please wait a minute before retrying."},429);
  // The secret was delivered exclusively to this address. Never change an existing account.
  const create=person&&input.existing?new Response(null,{status:409}):await call("auth/v1/admin/users",null,{method:"POST",body:JSON.stringify({email,password,email_confirm:true})});
  let uid="";
  if(create.ok){
    const account=await create.json();
    if(account.email===email&&account.email_confirmed_at)uid=account.id;
  }else if([400,409,422].includes(create.status)){
    // Recovery if the previous account creation succeeded but the binding timed out.
    const login=await call("auth/v1/token?grant_type=password",null,{method:"POST",body:JSON.stringify({email,password})});
    if(login.ok){
      const s=await login.json();
      if(s.user?.email===email&&s.user.email_confirmed_at){
        if(!s.user.factors?.some((f:{status:string})=>f.status==="verified"))uid=s.user.id;
        else if((await secondFactor(s.access_token,input.code))?.access_token)uid=s.user.id;
      }
      if(s.access_token)await call("auth/v1/logout?scope=local",s.access_token,{method:"POST"}).catch(()=>null);
    }
  }
  if(!uid)return reply({error:"Account setup failed. Use a strong password or contact Vilar if the account already exists."},400);
  if(await claim(uid)!==email)return expired();
  return reply({ok:true});
}

export async function POST(req:Request){
  if(req.headers.get("origin")!==new URL(req.url).origin || !req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"Invalid origin or content type."},403);
  if(Number(req.headers.get("content-length"))>180000)return invalid();
  const raw=await req.text();
  if(Buffer.byteLength(raw)>180000)return invalid();
  let input;
  try{input=JSON.parse(raw)}catch{return invalid()}
  if(!input||typeof input!=="object"||Array.isArray(input))return invalid();
  try{
    if(input.action==="logout"){
      const token=session(req);
      if(token)await call("auth/v1/logout?scope=local",token,{method:"POST"}).catch(()=>null);
      return reply({ok:true},200,"");
    }
    if(input.action==="recover")return await recover(clean(input.email,254).toLowerCase());
    if(input.action==="accept-person"||input.action==="accept-manager")return await acceptManager(input);
    if(input.action==="invite")return await invite(input);
    if(input.action==="activate"){
      const email=await activate(input);
      if(!email)return reply({error:"Activation failed. Your link may have expired or already been used. Contact Vilar for a new link."},400);
      input={action:"login",email,password:input.password};
    }
    if(input.action==="login"){
      const email=clean(input.email,254).toLowerCase();
      if(!email||typeof input.password!=="string"||!input.password)return invalid();
      if(tooFrequent(email))return reply({error:"Too many attempts. Please try again later."},429);
      const res=await call("auth/v1/token?grant_type=password",null,{method:"POST",body:JSON.stringify({email,password:input.password})});
      if(res.status===429)return reply({error:"Too many attempts. Please try again later."},429);
      if(res.status>=500)return unavailable();
      if(!res.ok)return denied();
      const login=await res.json();
      const verified=login.user?.factors?.some((f:{status:string})=>f.status==="verified");
      if(verified&&!input.code)return reply({error:"Enter your six-digit authenticator code along with your email and password."},401);
      const {access_token,expires_in}=verified?await secondFactor(login.access_token,input.code)||{}:login;
      if(!access_token||!await member(access_token))return denied();
      attempts.delete(email);
      console.info("[vilar] admin signed in");
      return reply({ok:true},200,access_token,Math.min(3600,Math.floor(Number(expires_in)||3600)));
    }
    if(!["save","approve","onboard","resend-manager","directory"].includes(input.action))return invalid();
    const user=await member(session(req));
    if(!user)return denied();
    if(input.action==="directory")return await directory(user.id,input);
    if(input.action==="resend-manager"){
      if(typeof input.id!=="string"||input.send!==true)return invalid();
      return await managerMail(user.id,input.id)?reply({ok:true}):reply({error:"Unable to resend. Wait one minute, then check the pilot status and retry."},409);
    }
    if(input.action==="approve"||input.action==="onboard"){
      const {id,revision,modules}=input;
      if(typeof id!=="string"||!/^(lead|in)-[a-f0-9-]{1,70}$/i.test(id)||!Number.isSafeInteger(revision)||revision<1||
        !Array.isArray(modules)||!modules.includes("work_orders")||modules.length>(input.action==="onboard"?12:4)||
        new Set(modules).size!==modules.length||
        !modules.every(m=>["work_orders","unit_turnovers","vendors","compliance_records","inbox","amenities","parking","inspections","triage","access","finance","insights"].includes(m)))return invalid();
      const onboard=input.action==="onboard";
      const units=input.unit_numbers;
      if(onboard&&(input.send!==true||!Array.isArray(units)||!units.length||units.length>5000||
        !units.every(x=>typeof x==="string"&&/^[a-z0-9][a-z0-9.-]{0,23}$/i.test(x))||
        new Set(units.map(x=>x.toUpperCase())).size!==units.length||typeof input.manager_email!=="string"||
        input.manager_email.length>254||!/^[a-z0-9._+-]+@[a-z0-9.-]+[.][a-z]+$/i.test(input.manager_email)))return invalid();
      const response=await call("rest/v1/rpc/"+(onboard?"vilar_onboard":"vilar_approve_pilot"),null,{method:"POST",body:JSON.stringify({
        ...(onboard?{p_units:units}:{}),p_actor:user.id,p_id:id,p_revision:revision,p_modules:modules,p_building:clean(input.building,140),
        p_address:clean(input.address,240),p_manager:clean(input.manager_email,254).toLowerCase()
      })});
      if(onboard){
        if(!response.ok)return reply({error:"Check the unit count and lead version. Use a new email or a confirmed account without another assignment."},409);
        const sent=await managerMail(user.id,id).catch(()=>false);
        return reply({ok:true,sent});
      }
      if(!response.ok)return reply({error:"Could not approve. Refresh the lead and check the building details. The manager needs a confirmed, unassigned Vilar OS account."},409);
      return reply({ok:true});
    }
    return await save(input,user.id);
  }catch{return unavailable()}
}

