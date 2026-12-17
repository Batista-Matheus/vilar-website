// Run with Node 24. Stub every external operation before importing the routes.
import {registerHooks} from "node:module";
import {strict as assert} from "node:assert";
registerHooks({resolve(name,context,next){
  if(name.startsWith("@/lib/demo-"))return next(new URL("../src/"+name.slice(2)+".ts",import.meta.url).href,context);
  return next(name,context);
}});
Object.assign(process.env,{SUPABASE_URL:"https://demo-fixture.supabase.co",SUPABASE_SERVICE_ROLE_KEY:"dummy",
  PILOT_NOTIFY_FROM:"qa@example.invalid",PILOT_NOTIFY_TO:"qa@example.invalid",RESEND_API_KEY:"re_fake",
  VERCEL_ENV:"test",VILAR_MAILING_ADDRESS:"",VILAR_DEMO_FOLLOWUP:"1",CRON_SECRET:"fake_secret"});
const main="https://www.vilar.ca",db="https://demo-fixture.supabase.co/rest/v1/";
const requests=[],letters=[],id="33333333-2222-4444-aaaa-999999999999";
const expires=new Date(Date.now()+604800000).toISOString();
let due=[],willing=true;
global.fetch=async(url,opts)=>{
  const body=opts.body?JSON.parse(opts.body):null;
  if(url==="https://api.resend.com/emails"){
    letters.push({...body,idempotency:opts.headers["Idempotency-Key"]});
    return Response.json({id:"id-fixture"});
  }
  assert.ok(url.startsWith(db));
  requests.push({url,body});
  if(url.endsWith("vilar_demo_request"))return Response.json(true);
  if(url.endsWith("vilar_demo_verify"))return Response.json({expires,analytics:body.p_stats});
  if(url.endsWith("vilar_demo_tour"))return Response.json({expires,analytics:true});
  if(url.endsWith("vilar_demo_session"))return Response.json({expires,analytics:true});
  if(url.endsWith("vilar_demo_claim"))return Response.json(due.splice(0));
  if(url.includes("/vilar_demo_leads?")&&opts.method==="GET")return Response.json(willing?[{id}]:[]);
  if(opts.method==="DELETE"||opts.method==="PATCH")return new Response(null,{status:204});
  throw new Error("Unexpected operation");
};
const {POST,GET:config}=await import("../src/app/api/demo/route.ts");
const {GET:cron}=await import("../src/app/api/demo-followup/route.ts");
const {POST:stop}=await import("../src/app/api/demo/stop/route.ts");
const send=(body,headers={})=>POST(new Request(main+"/api/demo",{method:"POST",headers:{origin:main,"content-type":"application/json",...headers},body:JSON.stringify(body)}));
const signup={op:"request",email:"staff@example.invalid",name:"Mock Name",company:"Mock House",units:200,plan:"Lya Pro"};
assert.equal((await send(signup,{origin:"https://bad.invalid"})).status,403);
assert.equal((await send({...signup,units:0})).status,400);
assert.equal((await send({...signup,fax:"bot"})).status,200);
assert.equal(letters.length,0);
assert.equal((await send(signup)).status,200);
assert.equal(letters.length,1);
const code=letters[0].text.match(/#access=([a-f0-9]{64})/)[1];
assert.ok(code&&!JSON.stringify(requests).includes(code));
assert.equal((await config().json()).address,"");
const confirm={op:"verify",code,mail:true,stats:true};
const session=await send(confirm,{"sec-gpc":"1"});
assert.equal(requests.at(-1).body.p_consent,null);
assert.equal(requests.at(-1).body.p_stats,false);
assert.match(session.headers.get("set-cookie"),/HttpOnly; Secure; SameSite=Lax/);
const {desk}=await session.json();
assert.equal((await send({op:"launch"},{authorization:"Bearer "+desk})).status,401);
assert.equal((await send({op:"active",role:"Resident",tool:"free text"},{authorization:"Bearer "+desk})).status,200);
assert.equal(requests.at(-1).body.p_role,"Resident");assert.equal(requests.at(-1).body.p_tool,null);
for (const tool of ["guide:access:start","guide:rent:finish","guide:invalid:start","guide:access:free text"]){
 const result=await send({op:"active",tool},{authorization:"Bearer "+desk});
 assert.equal(result.status,200);
 assert.equal(requests.at(-1).body.p_tool,tool.includes("invalid")||tool.includes("free text")?null:tool);
 assert.equal(requests.at(-1).body.p_role,null);
}
const marker={op:"tour",step:4,lang:"fr",event:"requote",extra:"untrusted"};
const auth={authorization:"Bearer "+desk};
assert.equal((await send(marker)).status,401);
for(const params of [{event:"message"},{step:8},{step:5},{lang:"bad"},{step:4.1},{event:"finish"}]){
  assert.equal((await send({...marker,...params},auth)).status,400);
}
assert.equal((await send(marker,auth)).status,200);
assert.ok(requests.at(-1).url.endsWith("/vilar_demo_tour"));
assert.deepEqual(Object.keys(requests.at(-1).body).sort(),["p_event","p_hash","p_lang","p_step"]);
assert.notEqual(requests.at(-1).body.p_hash,desk);
const run=(secret="fake_secret")=>cron(new Request(main+"/api/demo-followup",{headers:{authorization:"Bearer "+secret}}));
assert.equal((await run("bad")).status,401);assert.equal((await (await run()).json()).enabled,false);
process.env.VILAR_MAILING_ADDRESS="Example PO Box, QA only";
await send({...confirm,mail:false});assert.equal(requests.at(-1).body.p_consent,null);
await send(confirm);assert.match(requests.at(-1).body.p_consent,/PO Box/);assert.equal(requests.at(-1).body.p_stats,true);
const lead={demo_id:id,recipient:signup.email,language_code:"en",try_number:1};
due.push(lead);willing=false;
await run();assert.equal(letters.length,1);
due.push(lead);willing=true;
await run();await run();
assert.equal(letters.length,2);
assert.equal(letters[1].idempotency,"demo-followup-"+id);
assert.match(letters[1].text,/PO Box/);
const link=letters[1].headers["List-Unsubscribe"].slice(1,-1);
const optout=(url)=>stop(new Request(url,{method:"POST",body:new URLSearchParams({"List-Unsubscribe":"One-Click"})}));
assert.equal((await optout(link+"x")).status,400);
assert.equal((await optout(link)).status,200);
assert.equal(requests.at(-1).body.follow_state,"stopped");
console.log("PASS: verified access, permission gates, privacy, scheduler, safe links, opt-out and duplicate suppression");
