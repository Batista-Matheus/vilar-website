// Run with Node 22.18+ or 24. No remote calls or production credentials.
import assert from "node:assert/strict";
import {POST} from "../src/app/api/pilot-request/route.ts";
import {POST as measure} from "../src/app/api/interest/route.ts";
import {total} from "../src/lib/rates.ts";
Object.assign(process.env,{SUPABASE_URL:"https://example.supabase.co",SUPABASE_SERVICE_ROLE_KEY:"sb_secret_test",RESEND_API_KEY:"re_test",PILOT_NOTIFY_FROM:"test@example.invalid",PILOT_NOTIFY_TO:"team@example.invalid"});
const leads=new Map(),outbox=new Map();
let db=true,mail=true;
global.fetch=async (url,opts)=>{
 if(url.startsWith("https://example.supabase.co/rest/v1/pilot_requests")){
   if(!db)return new Response(null,{status:503});
   if(opts.method==="PATCH")return new Response(null,{status:204});
   if(opts.method==="POST"){
    let row=JSON.parse(opts.body);
    if(leads.has(row.id))return new Response(null,{status:409});
    leads.set(row.id,row);return new Response(null,{status:201});
   }
   const id=url.split("id=eq.")[1];
   return Response.json(leads.has(id)?[{id}]:[]);
 }
 assert.equal(url,"https://api.resend.com/emails");
 if(!mail)return new Response(null,{status:503});
 outbox.set(opts.headers["Idempotency-Key"],JSON.parse(opts.body));return Response.json({ok:true});
};
const origin="https://vilar.ca";
const request=(data,site=origin)=>new Request(origin+"/api/pilot-request",{method:"POST",headers:{origin:site,"Content-Type":"application/json"},body:JSON.stringify(data)});
const data={name:"Test",units:200,company:"Example",email:"test@example.invalid",intent:"pilot",submission:"abc"};
for(const body of [null,{...data,email:"test"},{...data,units:0},{...data,intent:"walkthrough"},{...data,intent:"other"}])assert.equal((await POST(request(body))).status,400);
assert.equal((await POST(request(data,"https://example.invalid"))).status,403);
assert.equal((await POST(request({...data,website:"filled"}))).status,200);
assert.equal(leads.size,0);
for(let i=0;i<2;i++)assert.equal((await POST(request(data))).status,200);
assert.equal(leads.size,1);assert.equal(outbox.size,2);
const day=new Date(Date.now()+2*86400000);
while(!day.getUTCDay()||day.getUTCDay()===6)day.setUTCDate(day.getUTCDate()+1);
const preferred=day.toISOString().slice(0,10)+" 09:30 America/Toronto";
assert.equal((await POST(request({...data,intent:"walkthrough",preferred}))).status,200);
assert.equal(leads.size,2);assert.ok([...leads.values()][1].notes.includes(preferred));
assert.match([...outbox.values()].at(-1).text,/No appointment/);
db=false;assert.equal((await POST(request({...data,intent:"fr"}))).status,200);
mail=false;assert.equal((await POST(request({...data,intent:"licence"}))).status,503);
db=true;assert.equal((await POST(request({...data,intent:"quote"}))).status,200);
for(const [event,code] of [["demo",204],["personal@example.invalid",400]])assert.equal((await measure(new Request(origin+"/api/interest",{method:"POST",headers:{origin},body:event}))).status,code);
// Lya, Lya Pro and Vilar OS are the three published subscription tiers.
assert.deepEqual([total(200,0),total(200,1),total(200,2),total(80,2)],[358,698,1190,476]);
console.log("PASS · lead handling, failure paths, duplicate submissions, interest events and CAD pricing");

