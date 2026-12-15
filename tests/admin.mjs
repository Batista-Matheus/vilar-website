// Node 24. Isolated HTTP fixtures. No customer data or credentials.
import assert from "node:assert/strict";
import {GET,POST} from "../src/app/api/admin/route.ts";
import {POST as count} from "../src/app/api/interest/route.ts";
const host="https://example.invalid", origin="https://site.invalid";
const url="https://test.supabase.co", token="test-access-"+("x".repeat(38));
Object.assign(process.env,{SUPABASE_URL:url,SUPABASE_SERVICE_ROLE_KEY:"sb_secret_fixture",SUPABASE_PUBLISHABLE_KEY:"sb_publishable_test"});
const user={id:"13333333-1234-4444-8888-0123456789ab",email:"admin@example.invalid",email_confirmed_at:"2026-01-01"};
const rows=[], events=[];
let access=false, reads=0, fail=false;
global.fetch=async (target,options)=>{
  assert(target.startsWith(url+"/"));
  const path=new URL(target).pathname;
  const body=options.body&&JSON.parse(options.body);
  if(path==="/auth/v1/token")return Response.json({access_token:token,expires_in:3600});
  if(path==="/auth/v1/logout")return new Response(null,{status:204});
  if(path==="/auth/v1/user"){
    if(options.headers.Authorization!=="Bearer "+token)return new Response(null,{status:401});
    return Response.json(user);
  }
  assert.equal(options.headers.apikey,"sb_secret_fixture");
  if(path.endsWith("/vilar_admin_pilots"))return Response.json([]);
  if(path.endsWith("/vilar_approve_pilot")){
    assert.equal(body.p_actor,user.id);assert.deepEqual(body.p_modules,["work_orders"]);return Response.json("building");
  }
  if(path.endsWith("/vilar_admin_members"))return Response.json(access?[{user_id:user.id}]:[]);
  if(path.endsWith("/vilar_admin_count")){events.push(body.metric);return new Response(null,{status:204})}
  reads++;
  if(fail)return new Response(null,{status:503});
  if(path.endsWith("vilar_admin_records")){
    if(options.method==="POST")rows.push(body);
    if(options.method==="PATCH"){
      const row=rows.find(r=>r.id===body.id);
      if(!row||row.revision!==body.revision-1)return Response.json([]);
      Object.assign(row,body);
    }
    return Response.json(rows);
  }
  if(path.endsWith("vilar_admin_inbox"))return Response.json([{id:user.id,company:"Example"}]);
  if(path.endsWith("vilar_admin_traffic"))return Response.json([]);
  throw Error("Unexpected path");
};
const request=(body, cookie="", source=origin)=>new Request(origin+"/api/admin",{method:body?"POST":"GET",headers:{cookie,origin:source,"content-type":"application/json"},body:body&&JSON.stringify(body)});
const login={action:"login",email:user.email,password:"fictional"};
assert.equal((await GET(request())).status,401);
assert.equal((await POST(request(login,"",host))).status,403);
assert.equal((await POST(request(login))).status,401);
assert.equal(reads,0);
access=true;
const res=await POST(request(login));
const cookie=res.headers.get("set-cookie").split(";")[0];
assert.match(res.headers.get("set-cookie"),/Secure; HttpOnly; SameSite=Strict/);
assert.equal((await res.text()).includes(token),false);
const approval={action:"approve",id:"in-"+user.id,revision:1,modules:["work_orders"],manager_email:"manager@example.invalid",building:"Testing",address:"Test road"};
assert.equal((await POST(request(approval))).status,401);
assert.equal((await POST(request({...approval,modules:["private"]},cookie))).status,400);
assert.equal((await POST(request({...approval,user:"fake"},cookie))).status,200);
const get=()=>GET(request(undefined,cookie));
const fetchData=await get();
assert.match(fetchData.headers.get("cache-control"),/no-store/);
assert.equal((await fetchData.json()).inbox[0].company,"Example");
const save=obj=>POST(request({action:"save",revision:0,...obj},cookie));
const item={kind:"lead",stage:"Pilot",amount:990,plan:"Complete",start:"2026-01-01",follow:"",meeting:"",won:"",id:"in-"+user.id};
assert.equal((await save({...item,start:""})).status,400);
assert.equal((await save({...item,stage:"Customer"})).status,400);
assert.equal((await save({...item,stage:"Walkthrough"})).status,400);
assert.equal((await save({...item,stage:"Invalid"})).status,400);
assert.equal((await save({...item,name:"Not stored",owner:"Operations"})).status,200);
assert.equal(rows[0].body.name,undefined);
assert.equal(rows[0].changed_by,user.id);
assert.equal((await save({...item,revision:1})).status,200);
assert.equal((await save({...item,revision:1})).status,409);
const cost={kind:"cost",name:"Cloud",amount:100};
assert.equal((await save({...cost,amount:-1})).status,400);
assert.equal((await save(cost)).status,200);
assert.equal((await save({...item,id:"",name:"Example",email:user.email,units:5,company:"Company"})).status,200);
process.env.VILAR_SALES_RELEASE_AT="2026-12-14T18:00:00Z";
process.env.VILAR_SALES_OWNER="Sales team";
const snapshot=await (await get()).json();
assert.equal(snapshot.release,process.env.VILAR_SALES_RELEASE_AT);
assert.equal(snapshot.defaultOwner,"Sales team");
process.env.VILAR_SALES_RELEASE_AT="2026-02-30T18:00:00Z";
assert.equal((await (await get()).json()).release,"");
const progress={building:"  Test  ",issue:"Work orders",qualified:"2026-01-01",proposal:"2026-03-05",agreement:"REF",teamChecked:true,receiptChecked:false,unknown:123};
const change={...item,revision:2,sales:progress};
for(const sales of [true,[],null,{confirmed:true},{internal:"yes"},{demo:"2100-01-01"},{activation:"2026-02-29"},{agreement:{}}]){
  assert.equal((await save({...change,sales})).status,400);
}
assert.equal((await save(change)).status,200);
assert.equal((await save(change)).status,409);
const stored=(await (await get()).json()).records[0].body;
assert.equal(stored.sales.building,"Test");
assert.equal(stored.sales.teamChecked,true);
assert.equal(stored.sales.receiptChecked,false);
assert.equal(stored.sales.unknown,undefined);
assert.equal(stored.stage,"Pilot");
assert.equal(stored.sales.proposal,progress.proposal);
fail=true;
assert.equal((await get()).status,503);
fail=false;
access=false;
assert.equal((await get()).status,401);
assert.equal((await save(cost)).status,401);
assert.equal((await POST(request({action:"logout"},cookie))).headers.get("set-cookie").endsWith("Max-Age=0"),true);
for(const event of ["visit","demo_session"])assert.equal((await count(new Request(origin+"/api/interest",{method:"POST",headers:{origin},body:event}))).status,204);
assert.deepEqual(events,["visit","demo_session"]);
console.log("PASS: staff access, session, request mapping, CRM writes, conflict checks, finance and traffic");

