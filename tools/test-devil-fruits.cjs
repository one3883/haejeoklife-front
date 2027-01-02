"use strict";
const assert=require("node:assert/strict"),F=require("../devil-fruits.js"),A=require("../fruit-avatar.js");
assert.deepEqual(F.order,["SS","S","A","B","C","D"]);
assert.deepEqual(F.order.map(g=>F.grades[g].length),[3,10,14,17,18,20]);
assert.equal(F.gradeOf["떡떡 열매"],"B");
assert.equal(F.gradeOf["찰강찰강 열매"],"A");
assert.equal(F.gradeOf["꽃꽃 열매"],"B");
assert.equal(F.gradeOf["둥실둥실 열매"],"A");
assert.equal(F.weighted.length,100);
assert.equal(Object.keys(F.gradeOf).length,82);
assert.equal(F.gradeOf["뱀뱀 열매 모델 야마타노오로치"],"A");
assert.equal(F.gradeOf["호르몬호르몬 열매"],"C");
assert.equal(F.gradeOf["사람사람 열매 모델 대불"],"B");
assert.equal(F.gradeOf["럭키럭키 열매"],"A");
assert.equal(F.gradeOf["개개 열매 모델 구미호"],"B");
assert.equal(F.gradeOf["성성 열매"],"C");
assert.equal(F.gradeOf["벌컥벌컥 열매"],"D");
assert.equal(F.gradeOf["고요고요 열매"],"D");
assert.equal(F.gradeOf["매료매료 열매"],"C");
assert.deepEqual(F.beautyGrades.map(([min,grade])=>[min,grade]),[[70,"S"],[50,"A"],[30,"B"],[0,"C"]]);
for(const g of F.order){assert.equal(F.weighted.filter(x=>x===g).length,F.weights[g]);for(const f of F.grades[g]){assert.equal(F.gradeOf[f],g);assert.equal(A.catalog().find(x=>x.name===f).grade,g);}}
for(let i=1;i<F.order.length;i++){const hi=F.order[i-1],lo=F.order[i];for(const map of [F.power,F.damage,F.awakening])assert(map[hi]>map[lo]);assert(F.acquisition[hi][0]>F.acquisition[lo][0]);}
console.log("PASS: 82 fruits, six grades, weights and avatar alignment");

// Shared sampler: all choices remain reachable with the same grade weights.
{
 const fruits=require('../devil-fruits.js'),seen=new Set()
 for(const g of fruits.order){
  const eligible=fruits.grades[g].filter(f=>f!=='고무고무 열매')
  const gradeRoll=(fruits.weighted.indexOf(g)+.5)/fruits.weighted.length
  for(let i=0;i<eligible.length;i++){
   const rolls=[gradeRoll,(i+.5)/eligible.length]
   const fruit=fruits.roll(['고무고무 열매'],()=>rolls.shift())
   if(fruit!==eligible[i])throw Error('Unexpected roll: '+fruit+' vs '+eligible[i])
   seen.add(fruit)
  }
 }
 const all=fruits.order.flatMap(g=>fruits.grades[g])
 if(seen.size!==all.length-1||seen.has('고무고무 열매'))throw Error('Excluded pool incorrect')
 if(fruits.roll([],()=>0)!=='고무고무 열매')throw Error('Normal pool changed')
 if(fruits.roll(all,()=>0)!==null)throw Error('Empty pool incorrectly handled')
 console.log('PASS: normal grade-weighted roll and '+seen.size+' reachable non-Gomu fruits')
}
