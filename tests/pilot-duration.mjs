// Node 24 · isolated calendar tests. No mail, account or database calls.
import {strict as assert} from "node:assert";
import {registerHooks} from "node:module";
registerHooks({resolve(name,ctx,next){
  if(name==="@/lib/rates")return next(new URL("../src/lib/rates.ts",import.meta.url).href,ctx);
  if(name==="./directory")return next("./directory.ts",ctx);
  return next(name,ctx);
}});
const {duration,daysLeft,fromAPI,blank,pilotEnd,checkpoint,plus,price}=await import("../src/components/admin/model.ts");
const fresh={...blank(),stage:"Pilot",start:"2026-12-17"};
assert.equal(duration(fresh),30);
assert.equal(plus(fresh.start,checkpoint),"2027-01-01");
assert.equal(pilotEnd(fresh),"2027-01-16");
assert.equal(daysLeft(fresh,"2027-01-11"),5);
assert.equal(daysLeft(fresh,"2027-01-16"),0);
assert.equal(pilotEnd({...fresh,start:"2027-03-01"}),"2027-03-31");
const existing={...fresh,pilot:{starts:fresh.start,ends:"2027-02-15"}};
assert.equal(duration(existing),60);
assert.equal(daysLeft(existing,"2027-01-16"),30);
const data=fromAPI({inbox:[],records:[{id:"lead-old",kind:"lead",created_at:fresh.start,body:fresh,revision:1}],traffic:[],email:"qa@example.invalid"});
assert.equal(duration(data.leads[0]),60);
assert.equal(price("Complete",100),649);
assert.equal(price("Lya Pro",100),297);
assert.equal(price("Vilar OS",100),397);
assert.equal(price("Lya Connect",100),67);
assert.equal(price("Lya Connect",250),97);
console.log("PASS new pilot, checkpoint, Toronto calendar, existing access, tracking-only pilot and legacy quotes");
