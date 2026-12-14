import assert from 'node:assert/strict';
import {estimate} from '../src/lib/permanent.ts';
for (const [units,price,base,plus] of [[1,599500,34900,37900],[30,599500,34900,37900],[100,599500,34900,37900],[150,899250,34900,37900],[169,1013155,34900,38025],[290,1738550,56550,65250],[2000,11990000,390000,450000],[2500,14987500,487500,562500]]){
 for(const count of [1,3,6])for(const promo of [true,false])for(const plan of [0,1,2]){
  const q=estimate(units,promo,plan,count);
  assert.equal(q.upfront,promo?Math.max(599500,units*4495):price);
  assert.equal(q.monthly,[base,plus,0][plan]);
  assert.equal(q.fiveYears,q.upfront+48*q.monthly);
  assert.equal(q.payment*(count-1)+q.last,q.upfront);
 }
}
console.log("Licence calculations passed");
