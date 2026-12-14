import assert from "node:assert/strict";
import {bundled} from "../src/components/admin/directory.ts";
import {parseUnits,consecutive} from "../src/components/admin/units.ts";
import {POST} from "../src/app/api/admin/route.ts";

assert.deepEqual(parseUnits('\ufeffUnit Number\r\n"001"\r\nPH-2\r\n',2),['001','PH-2']);
assert.equal(consecutive("001",3),"001\n002\n003");
for(const value of ["101\n101","PH1\nph1","unit,name\n101,Person","=9\n1","01"])assert.throws(()=>parseUnits(value,2));
assert.equal(parseUnits(consecutive("100",5000),5000).length,5000);

const origin="https://test.invalid",staff="12345678-1234-1234-1234-123456789abc",id="in-"+staff,email="manager@example.invalid",uid="abcdefab-cdef-abcd-efab-cdefabcdefab";
Object.assign(process.env,{SUPABASE_URL:"https://test.supabase.co",SUPABASE_SERVICE_ROLE_KEY:"sb_secret_fixture",RESEND_API_KEY:"re_mock",PILOT_NOTIFY_FROM:"support@example.invalid"});
let managers=0,buildings=0,token="",expected="",state="",accepted=false,fail=true;
const {createHash}=await import("node:crypto");
global.fetch=async(target,opt)=>{
  const path=new URL(target).pathname,b=opt.body&&JSON.parse(opt.body);
  if(path==="/auth/v1/user")return Response.json({id:staff,email:"staff@example.invalid",email_confirmed_at:"ok"});
  if(path.endsWith("vilar_admin_members"))return Response.json([{user_id:staff}]);
  if(path.endsWith("vilar_onboard")){
    assert.deepEqual(b.p_modules,bundled("Complete"));assert.equal(b.p_actor,staff);assert.deepEqual(b.p_units,["001","PH-2"]);buildings++;return Response.json("building");
  }
  if(path.endsWith("vilar_manager_mail")){
    state=b.p_state;expected=b.p_digest;return Response.json({email,newAccount:true,building:"Test",ends:"2027-02-12"});
  }
  if(target==="https://api.resend.com/emails"){
    assert.deepEqual(b.to,[email]);
    token=b.text.match(/#join=([a-f0-9]{64})/)[1];assert.equal(createHash("sha256").update(token).digest("hex"),expected);
    return new Response("",{status:fail?500:200});
  }
  if(path.endsWith("vilar_claim_manager")){
    if(b.p_digest!==expected||accepted)return Response.json(null);
    if(b.p_user){assert.equal(b.p_user,uid);accepted=true}
    return Response.json(email);
  }
  if(path==="/auth/v1/admin/users"){
    assert.equal(b.email,email);assert(b.email_confirm);managers++;return Response.json({id:uid,email,email_confirmed_at:"ok"});
  }
  throw Error("Unexpected request");
};
const post=(input,staff=false)=>POST(new Request(origin+"/api/admin",{method:"POST",headers:{origin,"content-type":"application/json",cookie:staff?"__Host-vilar-admin="+"x".repeat(40):""},body:JSON.stringify(input)}));
const setup={action:"onboard",id,revision:1,building:"Test",address:"Test road",manager_email:email,modules:bundled("Complete"),unit_numbers:["001","PH-2"],send:true};
assert.equal((await post(setup)).status,401);
for(const patch of [{send:false},{unit_numbers:["01","01"]},{unit_numbers:["01","=2"]}])assert.equal((await post({...setup,...patch},true)).status,400);
assert.equal(buildings,0);
assert.equal(setup.modules.length,12);
const first=await post(setup,true);assert.equal(first.status,200);
assert.deepEqual(await first.json(),{ok:true,sent:false});assert.equal(state,"failed");
fail=false;const old=token;
assert.equal((await post({action:"resend-manager",id,send:true},true)).status,200);
assert.equal(state,"sent");assert.equal(buildings,1);assert.notEqual(token,old);
for(const modules of [["work_orders","work_orders"],["work_orders","invalid"],["inbox"]])assert.equal((await post({...setup,modules},true)).status,400);
assert.equal((await post({...setup,action:"approve"},true)).status,400);
const accept={action:"accept-manager",token,password:"test-fixture-only",email:"ignored@example.invalid"};
assert.equal((await post({...accept,token:old})).status,400);
assert.equal((await post({...accept,password:"short"})).status,400);
assert.equal(managers,0);
const activation=await post(accept);assert.equal(activation.status,200);assert.equal(activation.headers.has("set-cookie"),false);
assert.equal((await post(accept)).status,400);assert.equal(managers,1);
console.log("PASS unit import, permissions, failed mail, resend, token isolation, acceptance and replay protection");

