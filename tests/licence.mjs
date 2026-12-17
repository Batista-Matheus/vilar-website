import assert from 'node:assert/strict';
import {estimate,selfOptions,compareHosting,parseCost,managedPricing} from '../src/lib/permanent.ts';
import {total} from '../src/lib/rates.ts';
for (const [units,price,base,plus] of [[1,599500,34900,37900],[30,599500,34900,37900],[100,599500,34900,37900],[150,899250,34900,44250],[169,1013155,34900,49855],[290,1738550,56550,85550],[2000,11990000,390000,590000],[2500,14987500,487500,737500]]){
 for(const count of [1,3,6])for(const promo of [true,false])for(const plan of [0,1,2]){
  const q=estimate(units,promo,plan,count);
  const expected=plan===2 ? Math.max(749500,units*(promo?6995:7495)) : promo?Math.max(599500,units*4495):price;
  assert.equal(q.upfront,expected);
  assert.equal(q.monthly,[base,plus,0][plan]);
  assert.equal(q.fiveYears,q.upfront+48*q.monthly);
  assert.equal(q.payment*(count-1)+q.last,q.upfront);
 }
}
assert.equal(estimate(100,false,1,1).fiveYears,2418700);
assert.equal(total(100,2)*60-estimate(100,false,1,1).fiveYears/100,5513);
assert.equal(estimate(128,false,1,1).monthly,37900);
assert.equal(estimate(129,false,1,1).monthly,38055);
assert.equal(estimate(200,false,1,1).monthly,59000);
assert.equal(estimate(200,false,1,1).fiveYears,4031000);
assert.equal(total(200,2)*60-estimate(200,false,1,1).fiveYears/100,19090);
assert.match(managedPricing(),/Permanent Pro is estimated at \$2\.95/);
assert.match(managedPricing(true),/Permanent Pro est de 2,95/);
assert.equal(estimate(2500,false,2,1).upfront,18737500);
assert.equal(estimate(282,true,2,1).upfront,1972590);
const price=estimate(282,false,2,1).upfront;
const sub=Math.round(total(282,2)*100);
assert.deepEqual(compareHosting(price,sub,20000,0),{fiveYears:3073590,breakEven:16});
assert.equal(60*sub-3073590,5301810);
assert.equal(compareHosting(price,sub,200000,0).breakEven,null);
assert.equal(compareHosting(price,sub,sub,0).breakEven,null);
assert.equal(compareHosting(price,sub,20000,100000).breakEven,17);
assert.equal(compareHosting(price,sub,20000,0,0,12*(sub-20000)).breakEven,null);
assert.deepEqual(selfOptions(282,price),{support:29900,lya:14100,voice:8460,updates:211359});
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
