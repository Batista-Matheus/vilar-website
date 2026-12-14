// Fixed vocabulary only. Do not log visitor inputs, identifiers or referring URLs.
const events=new Set(["demo","compare","pilot","pricing","walkthrough_open","pilot_open","quote_open","licence_open","fr_open"]);
export async function POST(request:Request){
 if(request.headers.get("origin")!==new URL(request.url).origin||Number(request.headers.get("content-length"))>64)return new Response(null,{status:400});
 const event=await request.text();
 if(event==="visit"||event==="demo_session"){
   const key=process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
   const base=process.env.SUPABASE_URL?.trim().replace(/\/+$/,"").replace(/\/rest\/v1$/,"");
   if(!key || !base || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base))return new Response(null,{status:503});
   const counted=await fetch(base+"/rest/v1/rpc/vilar_admin_count",{
     method:"POST",headers:{apikey:key,"Content-Type":"application/json",...(key.startsWith("eyJ")?{Authorization:"Bearer "+key}:{})},
     body:JSON.stringify({metric:event}),redirect:"error",signal:AbortSignal.timeout(3500)
   }).catch(()=>null);
   return new Response(null,{status:counted?.ok?204:503});
 }
 if(!events.has(event))return new Response(null,{status:400});
 console.info("[vilar] interest",event);
 return new Response(null,{status:204});
}
