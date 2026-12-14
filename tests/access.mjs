import assert from "node:assert/strict";
import {residentRows,bundled} from "../src/components/admin/directory.ts";
import {POST} from "../src/app/api/admin/route.ts";
const csv='Unit,Name,Email\r\n001,"Example, Pat",pat@example.invalid';
assert.equal(residentRows(csv,["001"],[])[0].name,"Example, Pat");
assert.throws(()=>residentRows(csv,["1"],[]));
assert.throws(()=>residentRows(csv+"\n001,Person,PAT@example.invalid",["001"],[]));
assert.throws(()=>residentRows(csv,["001"],[{email:"pat@example.invalid"}]));
assert(!bundled("Core").includes("finance"));
assert(bundled("Professional Plus").includes("triage"));
assert(!bundled("Professional Plus").includes("finance"));
assert.equal(bundled("Complete").length,12);
const id="13333333-1234-4444-8888-0123456789ab",email="staff@example.invalid",origin="https://site.invalid";
const jwt=level=>"fixtureheader."+Buffer.from(JSON.stringify({aal:level})).toString("base64url")+".fixturesignature";
const one=jwt("aal1"),two=jwt("aal2");
const user={id,email,email_confirmed_at:"today",factors:[{id,status:"verified",factor_type:"totp"}]};
let sent=0,issued=false,mail="",digest="",uid="";
Object.assign(process.env,{SUPABASE_URL:"https://test.supabase.co",SUPABASE_SERVICE_ROLE_KEY:"sb_secret_test",PILOT_NOTIFY_FROM:"test@example.invalid",RESEND_API_KEY:"re_dummy"});
global.fetch=async(url,opt)=>{
 const path=new URL(url).pathname,b=opt.body&&JSON.parse(opt.body);
 if(path.endsWith("/token"))return Response.json({access_token:one,user});
 if(path.endsWith("/user"))return Response.json(user);
 if(path.endsWith("/challenge"))return Response.json({id:"fixture"});
 if(path.endsWith("/verify"))return b.code==="123456"?Response.json({access_token:two}):new Response(null,{status:400});
 if(path.endsWith("/vilar_admin_members"))return Response.json([{user_id:id}]);
 if(path.endsWith("/vilar_begin_recovery"))return Response.json(b.p_email===email);
 if(path.endsWith("/generate_link")){assert.equal(b.type,"recovery");return Response.json({email,hashed_token:"a".repeat(64)})}
 if(url==="https://api.resend.com/emails"){sent++;mail=b.text;return Response.json({ok:true})}
 if(path.endsWith("/vilar_directory")){
   assert.equal(b.p_actor,id);
   if(b.p_action==="invite"){issued=true;digest=b.p_input.digest;return Response.json({email:"resident@example.invalid",kind:"resident",existing:false})}
   return Response.json({});
 }
 if(path.endsWith("vilar_claim_person")){
   if(!issued||digest!==b.p_digest)return Response.json(null);
   if(b.p_user){uid=b.p_user;issued=false}
   return Response.json("resident@example.invalid");
 }
 if(path.endsWith("/admin/users"))return Response.json({email:b.email,id:"resident-uid",email_confirmed_at:"ok"});
 throw Error(path);
};
const run=(body,token="")=>POST(new Request(origin+"/api/admin",{method:"POST",headers:{origin,"content-type":"application/json",cookie:"__Host-vilar-admin="+token},body:JSON.stringify(body)}));
const login={action:"login",email,password:"test-only"};
assert.equal((await run(login)).status,401);
assert.equal((await run({...login,code:"999999"})).status,401);
assert.equal((await run({...login,code:"123456"})).status,200);
const invite={action:"directory",operation:"invite",lead:"lead-test",id,send:true};
assert.equal((await run(invite,one)).status,401);
assert.equal((await run({...invite,send:false},two)).status,400);
for(const address of ["missing@example.invalid",email]){
 const res=await run({action:"recover",email:address});assert.deepEqual(await res.json(),{ok:true});
}
assert.equal(sent,1);
assert(mail.includes("#recover="));
assert.equal((await run(invite,two)).status,200);assert.equal(sent,2);
const token=mail.split("#person=")[1].slice(0,64);
const accept={action:"accept-person",token,password:"fictional fixture password"};
assert.equal((await run(accept)).status,200);assert.equal(uid,"resident-uid");
assert.equal((await run(accept)).status,400);
console.log("PASS CSV, plans, MFA challenge, email privacy, permissions and single-use resident invitation");

