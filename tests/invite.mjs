import assert from "node:assert/strict";
import {POST} from "../src/app/api/admin/route.ts";
const origin="https://site.invalid",email="staff@example.invalid",id="13333333-1234-4444-8888-0123456789ab";
const token="a".repeat(64), key="eyJfixture",session="test-session-".repeat(4);
Object.assign(process.env,{SUPABASE_URL:"https://test.supabase.co",SUPABASE_SERVICE_ROLE_KEY:key,SUPABASE_PUBLISHABLE_KEY:"anon",PILOT_NOTIFY_FROM:"team@example.invalid",RESEND_API_KEY:"re_fixture"});
let sent=0,member=false;
const slot={email};
global.fetch=async (target,options)=>{
  const {pathname,searchParams:q}=new URL(target);
  const body=options.body&&JSON.parse(options.body);
  if(pathname.endsWith("/vilar_admin_invites")){
    for(const [k,v] of q) {
      if(v==="is.null"&&slot[k]||v.startsWith("eq.")&&v.slice(3)!==slot[k])return Response.json([]);
    }
    Object.assign(slot,body);return Response.json([slot]);
  }
  if(pathname.endsWith("generate_link")){
    assert.equal(options.headers.Authorization,"Bearer "+key);
    assert.deepEqual(body,{type:"invite",email});
    return Response.json({id,email,hashed_token:token});
  }
  if(target==="https://api.resend.com/emails"){
    assert.deepEqual(body.to,[email]);assert(body.text.includes("https://vilar.ca/admin#activate="+token));
    sent++;return Response.json({ok:true});
  }
  const user={id,email,email_confirmed_at:"2026-12-14"};
  if(pathname.endsWith("/verify")){
    assert.deepEqual(body,{type:"invite",token_hash:token});return Response.json({user,access_token:session});
  }
  if(pathname.endsWith("/user")){
    assert.equal(options.headers.Authorization,"Bearer "+session);
    return Response.json(user);
  }
  if(pathname.endsWith("/vilar_finish_invite")){assert.equal(body.p_user,id);member=true;return Response.json(true)}
  if(pathname.endsWith("/token"))return Response.json({access_token:session,expires_in:3600});
  if(pathname.endsWith("/vilar_admin_members"))return Response.json(member?[{user_id:id}]:[]);
  throw Error(pathname);
};
const post=body=>POST(new Request(origin+"/api/admin",{method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify(body)}));
for(const address of ["other@example.invalid",email,email]){
  const r=await post({action:"invite",email:address});assert.equal(r.status,202);assert.deepEqual(await r.json(),{ok:true});
}
assert.equal(sent,1);assert(slot.sent_at);assert.notEqual(slot.token_digest,token);
const activate={action:"activate",token,password:"test-fixture-only"};
assert.equal((await post({...activate,token:"b".repeat(64)})).status,400);
assert.equal((await post({...activate,password:"short"})).status,400);
assert(!member);
const res=await post(activate);assert.equal(res.status,200);assert(member);assert.match(res.headers.get("set-cookie"),/HttpOnly/);
assert.equal((await post(activate)).status,400);assert(!slot.token_digest);
console.log("PASS: one approved email, one delivery, correct identity, one activation and protected session");

