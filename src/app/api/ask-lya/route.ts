import {createHmac} from "node:crypto";
import {database} from "@/lib/demo-server";
import {publicFacts} from "@/lib/public-lya";

export const runtime="nodejs";
export const maxDuration=50;
const reply=(data:object,status=200)=>Response.json(data,{status,headers:{
  "Cache-Control":"no-store, private","X-Robots-Tag":"noindex","Referrer-Policy":"no-referrer"
}});
const clean=(x:unknown)=>typeof x==="string"?x.replace(/[\u0000-\u001f\u007f]+/g," ").replace(/\s+/g," ").trim():"";
// No voice uploads, contact details or codes. Avoid forwarding clearly private inputs.
const sensitive=/(?:@|https?:\/\/|www\.|(?:\+?\d[\s().-]*){9,}|\b(?:pin|password|passcode|senha|access code|code d.accès|door code|código)\b.{0,22}\d{3,})/iu;
const down=()=>reply({error:"unavailable"},503);
export async function POST(req:Request){
 const url=new URL(req.url);
 if(!["www.vilar.ca","vilar.ca"].includes(url.hostname)||req.headers.get("origin")!==url.origin||url.protocol!=="https:"
    ||!req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"origin"},403);
 if(Number(req.headers.get("content-length"))>4096)return reply({error:"size"},413);
 const secret=process.env.VILAR_PUBLIC_LYA_SIGNING_KEY?.trim();
 if(!secret||secret.length<64||process.env.VERCEL_ENV!=="production")return down();
 try{
   const raw=await req.text();
   if(Buffer.byteLength(raw)>4096)return reply({error:"size"},413);
   const input=JSON.parse(raw);
   const question=clean(input?.question),previous=clean(input?.previous);
   if(!question||question.length>320||previous.length>320)return reply({error:"question"},400);
   if(sensitive.test(question)||sensitive.test(previous))return reply({error:"private"},422);
   const lang=["en-CA","fr-CA","pt-BR"].includes(input.lang)?input.lang:"en-CA";
   const sign=(text:string)=>createHmac("sha256",secret).update(text).digest("hex");
   const ip=(req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")||"shared").split(",")[0].trim().slice(0,64);
   const bucket=sign("public-lya.limit."+new Date().toISOString().slice(0,10)+"."+ip);
   if(await database("rpc/vilar_allow_public_lya",{p_bucket:bucket})!==true)return reply({error:"limit"},429);
   const body=JSON.stringify({question,previous,lang,sound:input.sound===true,facts:publicFacts(question,previous)});
   const stamp=String(Date.now());
   const result=await fetch("https://app.vilar.ca/api/public-lya",{
     method:"POST",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(41500),
     headers:{"Content-Type":"application/json","X-Vilar-Time":stamp,"X-Vilar-Signature":sign("public-lya.v1."+stamp+"."+body)},body
   });
   if(!result.ok)return down();
   const {answer,topic,audio}=await result.json();
   if(typeof answer!=="string"||answer.length>500||typeof topic!=="string")return down();
   return reply({answer,topic,audio:typeof audio==="string"&&audio.length<1950000?audio:null});
 }catch(e){return e instanceof SyntaxError?reply({error:"invalid"},400):down()}
}
