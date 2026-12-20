import assert from 'node:assert/strict';
import {estimate,selfOptions,compareHosting,parseCost,managedPricing,breakEvenYear} from '../src/lib/permanent.ts';
import {total} from '../src/lib/rates.ts';
for (const units of [1,30,50,99,100,101,133,134,150,169,290,2000,2500,10000]){
 for(const count of [1,3,6]) for(const promo of [true,false]) for(const plan of [0,1,2]){
  const q=estimate(units,promo,plan,count);
  const expected=plan===2 ? Math.max(1199500,units*11995) : Math.max(599500,units*(promo?4495:5995));
  assert.equal(q.upfront,expected);
  assert.equal(q.monthly,[250,325,0][plan]*Math.max(units,100));
  assert.equal(q.fiveYears,q.upfront+48*q.monthly);
  assert.equal(q.payment*(count-1)+q.last,q.upfront);
  const annual=estimate(units,promo,plan,count,true);
  assert.equal(annual.yearly,9*q.monthly);
  assert.equal(annual.fiveYears,expected+4*annual.yearly);
  if(plan!==2&&!promo&&units>=100){
   const saving=1-annual.fiveYears/(500*total(units,2,true));
   assert.equal(saving,1-(5995+36*[250,325][plan])*units/(5000*(397+5*(units-100))));
   assert.ok(saving>0);
  }
 }
}
assert.equal(estimate(100,false,1,1).fiveYears,2159500);
assert.equal(estimate(100,false,1,1,true).fiveYears,1769500);
assert.equal(estimate(2000,false,0,1,true).fiveYears,29990000);
assert.equal(estimate(2000,false,1,1,true).fiveYears,35390000);
assert.equal(estimate(100,true,0,1,true).upfront,599500);
assert.equal(estimate(100,true,2,1,true).upfront,1199500);
assert.ok(estimate(50,false,1,1,true).fiveYears<500*total(50,2,true));
assert.match(managedPricing(),/Permanent Pro is estimated at \$3\.25/);
assert.match(managedPricing(true),/Permanent Pro est de 3,25/);
const price=estimate(282,false,2,1).upfront;
const sub=Math.round(total(282,2)*100);
assert.equal(price,3382590);
assert.equal(compareHosting(price,sub,20000,0).fiveYears,4342590);
assert.equal(compareHosting(price,sub,200000,0).breakEven,null);
assert.equal(compareHosting(price,sub,sub,0).breakEven,null);
assert.equal(compareHosting(price,sub,20000,0,0,12*(sub-20000)).breakEven,null);
assert.deepEqual(selfOptions(282,price),{support:29900,lya:14100,voice:8460,updates:338259});
assert.equal(breakEvenYear(1199500,595000,0),3);
assert.equal(breakEvenYear(1199500,595000,595000),null);
assert.equal(breakEvenYear(1199500,595000,300000),4);
for(const n of [1,99,107,108,150,282,290,2500,10000]){
 const p=estimate(n,false,2,1).upfront,monthly=Math.round(total(n,2)*100);
 for(const h of [0,20000,50000,monthly-1,monthly,monthly+1])for(const annual of [0,Math.round(p/10)]) {
  const {breakEven,fiveYears}=compareHosting(p,monthly,h,1234,0,annual);
  const diff=m=>m*monthly-(p+1234+(m-12)*h+Math.ceil((m-12)/12)*annual);
  assert.equal(fiveYears,60*monthly-diff(60));
  if(breakEven===null)assert.ok(12*(monthly-h)<=annual);
  else {
    assert.ok(diff(breakEven-1)<=0);
    for(let m=breakEven;m<breakEven+25;m++)assert.ok(diff(m)>0);
  }
 }
}
for(const v of ['','-1','abc','2.001','1e2','10000000'])assert.equal(parseCost(v),null);
assert.equal(parseCost('149,95'),14995);
assert.equal(parseCost('0'),0);
console.log("Licence, instalments, annual renewals and break-even calculations passed");
