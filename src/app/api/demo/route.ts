import { config, cookie, database, deliver, digest, json, token, unsubscribe, valid, web } from "@/lib/demo-server";
import { consent, roles, tools } from "@/lib/demo-copy";
export const runtime="nodejs";
const clean=(v:unknown)=>typeof v==="string"?v.trim().replace(/\s+/g," "):"";
const invalid=()=>json({error:"invalid"},400);
const denied=()=>json({error:"expired"},401);
const unavailable=()=>json({error:"unavailable"},503);
function readCookie(r:Request){
  return r.headers.get("cookie")?.split(/;\s*/).find(v=>v.startsWith(cookie+"="))?.slice(cookie.length+1);
}
async function access(req:Request,data:Record<string,unknown>){
  if(data.fax)return json({queued:true});
  if(process.env.VERCEL_ENV==="preview")return unavailable();
  const name=clean(data.name),company=clean(data.company),units=Number(data.units);
  const email=clean(data.email).toLowerCase(),phone=clean(data.phone),title=clean(data.title);
  const fr=data.lang==="fr",plan=clean(data.plan);
  if(!name||!company||name.length>120||company.length>160||title.length>90||phone.length>40||
    (phone&&!/^[0-9 ()+.#x-]{6,40}$/i.test(phone))||!Number.isInteger(units)||units<1||units>1000000||
    !/^[a-z0-9_.%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)||email.length>254||
    (plan==="Lya Voice"&&units>80)||!["","Lya","Lya Voice","Lya Assist","Lya Pro","Vilar OS"].includes(plan))return invalid();
  const key=token(),hash=digest(key);
  const ip=(req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-real-ip")||"local").split(",")[0].trim();
  const allowed=await database("rpc/vilar_demo_request",{p_hash:hash,p_ip:digest(ip+"|"+new Date().toISOString().slice(0,10)),p_email:email,
    p_profile:{name,company,units,phone,title,plan:plan||null,lang:fr?"fr":"en"}});
  if(!allowed)return json({queued:true});
  const link=web+(fr?"/fr":"")+"/demo#access="+key;
  await deliver(email,fr?"Votre lien d’accès à la démo Vilar":"Your Vilar demo access link",
    (fr?"Ouvrez ce lien puis confirmez votre adresse pour accéder à Vilar OS. Ce lien à usage unique expire dans 30 minutes.":"Open this link and confirm your email to access the Vilar OS demo. This single-use link expires in 30 minutes.")+
    "\n\n"+link+"\n\n"+(fr?"Si vous n’avez pas demandé cet accès, ignorez ce message.":"If you didn’t request access, you can ignore this message.")+
    "\nVilar Technologies Inc. · support@vilar.ca","demo-access-"+hash);
  return json({queued:true});
}
export function GET(){
  const {enabled,address}=config();
  return json({address:enabled?address:""});
}
export async function POST(req:Request){
  try{
    if(!req.headers.get("content-type")?.startsWith("application/json")||Number(req.headers.get("content-length"))>4096)return invalid();
    const raw=await req.text();if(Buffer.byteLength(raw)>4096)return invalid();
    const data=JSON.parse(raw);
    if(!data||typeof data!=="object"||Array.isArray(data))return invalid();
    const backend=req.headers.get("authorization")?.match(/^Bearer ([0-9a-f]{64})$/)?.[1];
    if(!backend&&req.headers.get("origin")!==new URL(req.url).origin)return json({error:"origin"},403);
    if(backend&&!["tour","active","check","stop_stats","stop_mail","logout"].includes(data.op))return denied();
    if(!backend&&data.op==="request")return access(req,data).catch(unavailable);
    if(!backend&&data.op==="unsubscribe")return await unsubscribe(clean(data.code))?json({ok:true}):invalid();
    if(!backend&&data.op==="verify"){
      if(!valid(data.code))return invalid();
      const website=token(),desk=token(),fr=data.lang==="fr",{enabled,address}=config();
      const result=await database("rpc/vilar_demo_verify",{p_hash:digest(data.code),p_web:digest(website),p_desk:digest(desk),
        p_consent:enabled&&data.mail===true?consent(fr)+" · "+address+" · support@vilar.ca":null,
        p_stats:data.stats===true&&req.headers.get("dnt")!=="1"&&req.headers.get("sec-gpc")!=="1"});
      return result?.expires?json({desk,expires:result.expires,analytics:result.analytics},200,website,result.expires):denied();
    }
    const secret=backend||readCookie(req);
    if(!valid(secret))return denied();
    if(backend && data.op==="tour"){
      const {event,step,lang}=data;
      if(!["start","step","save","unsave","approve","requote","skip","finish","pilot"].includes(event)
        || !Number.isInteger(step) || step<1 || step>7 || !["en","fr"].includes(lang)
        || (event==="start" && step!==1) || (["approve","requote"].includes(event) && step!==4)
        || (["finish","pilot"].includes(event) && step!==7))return invalid();
      const result=await database("rpc/vilar_demo_tour",{p_hash:digest(secret),p_event:event,p_step:step,p_lang:lang});
      return result?json(result):denied();
    }
    if(data.op==="pricing"&&(req.headers.get("dnt")==="1"||req.headers.get("sec-gpc")==="1"))return json({ok:true});
    if(!backend&&!["check","pricing","launch","stop_stats","stop_mail","logout"].includes(data.op))return invalid();
    const desk=!backend&&data.op==="launch"?token():undefined;
    const result=await database("rpc/vilar_demo_session",{p_hash:digest(secret),p_scope:backend?"desk":"web",p_action:data.op,
      p_tool:tools.includes(data.tool)?data.tool:null,p_role:roles.includes(data.role)?data.role:null,p_new:desk?digest(desk):null});
    if(!result)return denied();
    return json({...result,desk},200,data.op==="logout"&&!backend?"":undefined);
  }catch(e){return e instanceof SyntaxError?invalid():unavailable()}
}
