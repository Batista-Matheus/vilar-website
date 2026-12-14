// Fixed vocabulary only. Do not log visitor inputs, identifiers or referring URLs.
const events=new Set(["demo","compare","pilot","pricing","walkthrough_open","pilot_open","quote_open","licence_open","fr_open"]);
export async function POST(request:Request){
 if(request.headers.get("origin")!==new URL(request.url).origin||Number(request.headers.get("content-length"))>64)return new Response(null,{status:400});
 const event=await request.text();
 if(!events.has(event))return new Response(null,{status:400});
 console.info("[vilar] interest",event);
 return new Response(null,{status:204});
}
