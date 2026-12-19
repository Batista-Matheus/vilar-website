import assert from "node:assert/strict";
import {enterpriseNotes, enterpriseOptions} from "../src/lib/enterprise.ts";
import {enterprise, tiers, total, modular, eligible, planOrder, lyaStartingPrice} from "../src/lib/rates.ts";
assert.deepEqual(planOrder.map(i=>tiers[i].name), ["Lya Voice","Lya Assist","Lya Pro","Vilar OS"]);
assert.equal(tiers[enterprise],undefined);
for(const [i,limit,base,extra] of [[3,20,89,1.5],[0,100,219,2],[1,100,289,3.5],[2,100,399,5]]) {
 for(const n of [1,limit-1,limit,limit+1,i===3?80:2000]) {
  const expected=base+Math.max(0,n-limit)*extra;
  assert.equal(total(n,i),expected);
  assert.equal(total(n,i,true),expected*10);
 }
}
for(const n of [81,100,0,-1,0.5,NaN]){
 assert.equal(eligible(n,3),false);
 assert.throws(()=>total(n,3),RangeError);
}
assert.equal(modular(10,[2,2],true),2995);
assert.equal(modular(100,[0,1,2,3],true),5840);
assert.equal(total(200,2),899);
assert.ok(lyaStartingPrice().includes("$89"));
assert.ok(lyaStartingPrice(true).includes("80"));
const data=new FormData();
assert.equal(enterpriseNotes(data,false),"");
data.set("buildings","12");
data.set("notes","Test ERP");
for(const name of ["Work orders","Vilar Access"]) {
 const i=enterpriseOptions.findIndex(([en])=>en===name);
 data.set("option-"+i,"on");
}
assert.equal(enterpriseNotes(data,false),"Buildings: 12\nRequested: Work orders, Vilar Access\nTest ERP");
assert.equal(enterpriseNotes(data,true),"Immeubles : 12\nBesoins : Bons de travail, Vilar Access\nTest ERP");
data.set("notes","x".repeat(1300));
enterpriseOptions.forEach((_,i)=>data.set("option-"+i,"on"));
for (const fr of [true,false]) assert.ok(enterpriseNotes(data,fr).length+30<2000);
console.log("Enterprise module selection, bilingual quotes and plan prices passed");
