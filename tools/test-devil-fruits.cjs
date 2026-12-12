"use strict";
const assert=require("node:assert/strict"),F=require("../devil-fruits.js"),A=require("../fruit-avatar.js");
assert.deepEqual(F.order,["SS","S","A","B","C","D"]);
assert.deepEqual(F.order.map(g=>F.grades[g].length),[3,10,11,15,14,18]);
assert.equal(F.gradeOf["떡떡 열매"],"B");
assert.equal(F.gradeOf["찰강찰강 열매"],"A");
assert.equal(F.gradeOf["꽃꽃 열매"],"B");
assert.equal(F.weighted.length,100);
assert.equal(Object.keys(F.gradeOf).length,71);
for(const g of F.order){assert.equal(F.weighted.filter(x=>x===g).length,F.weights[g]);for(const f of F.grades[g]){assert.equal(F.gradeOf[f],g);assert.equal(A.catalog().find(x=>x.name===f).grade,g);}}
for(let i=1;i<F.order.length;i++){const hi=F.order[i-1],lo=F.order[i];for(const map of [F.power,F.damage,F.awakening])assert(map[hi]>map[lo]);assert(F.acquisition[hi][0]>F.acquisition[lo][0]);}
console.log("PASS: 71 fruits, six grades, weights and avatar alignment");
