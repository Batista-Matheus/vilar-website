import assert from "node:assert/strict";
import {enterpriseNotes, enterpriseOptions} from "../src/lib/enterprise.ts";
import {enterprise, tiers, total, modular} from "../src/lib/rates.ts";
assert.deepEqual(tiers.map(t=>t.name), ["Core","Essential","Professional","Professional Plus","Complete"]);
assert.equal(tiers[enterprise],undefined);
assert.equal(total(2000,4),9900);
assert.equal(total(2000,3),8500);
assert.equal(modular(2000,[]),3900);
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
