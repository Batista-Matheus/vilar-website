import assert from "node:assert/strict";
import {enterpriseNotes, enterpriseOptions} from "../src/lib/enterprise.ts";
import {enterprise, tiers, total, modular, unitRateStartsAt, lyaStartingPrice} from "../src/lib/rates.ts";
assert.deepEqual(tiers.map(t=>t.name), ["Lya","Lya Pro","Vilar OS"]);
assert.equal(tiers[enterprise],undefined);
assert.equal(total(2000,2),11900);
assert.equal(total(2000,1),6980);
assert.equal(total(100,0),219);
assert.equal(modular(100,[0,1,2,3]),644);
assert.equal(modular(100,[2]),454);
assert.equal(modular(2000,[]),6980);
assert.deepEqual([0,1,2].map(i=>total(20,i)),[219,269,349]);
assert.deepEqual([0,1,2].map(i=>total(20,i,true)),[2190,2690,3490]);
assert.match(lyaStartingPrice(), /\$219.*123\+ units.*\$1\.49/);
assert.match(lyaStartingPrice(true), /219 \$.*123 logements.*1,49 \$/);
// Compare both billing periods on either side of each per-building minimum.
for (const [i,units,minimum,monthly,annual] of [
  [0,123,219,220.17,2201.70],
  [1,78,269,272.22,2722.20],
  [2,59,349,351.05,3510.50],
]) {
  assert.equal(unitRateStartsAt(i),units);
  assert.equal(total(units-1,i),minimum);
  assert.equal(total(units-1,i,true),minimum*10);
  assert.equal(total(units,i),monthly);
  assert.equal(total(units,i,true),annual);
}
assert.equal(modular(10,[2,2],true),2795);
assert.equal(modular(100,[0,1,2,3],true),6440);
assert.equal(total(2000,2,true),119000);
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
