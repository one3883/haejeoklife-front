/* Run: node tools/test-story-mode.cjs */
"use strict";
const assert=require("node:assert/strict");
const E=require("../story-mode.js");
let seed=20261203;
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
assert.equal(new Set(E.story.map(s=>s.id)).size,E.story.length);
assert.equal(E.story.filter(s=>s.rest).length,10);
assert.equal(E.story.filter(s=>s.choices).length,2);
function run(random){
 let s=E.fresh(),steps=0,retries=0;
 while(!s.completed && steps<150){
   const node=E.story[s.index];
   E.roll(s,random);
   const g=E.general.find(e=>e.id===s.pending);
   if(node.rest){
     assert(E.eligible(s).some(x=>x.id===g.id));
     const unseen=E.eligible(s).filter(x=>!s.seen.includes(x.id));
     assert(!unseen.length||unseen.some(x=>x.id===g.id));
   }
   const count=node.rest?E.options(s,g).length:node.choices?.length||1;
   const previous=s.index;
   assert(E.advance(s,Math.min(count-1,Math.floor(random()*count)),random));
   if(s.index===previous)retries++;
   s=E.restore(JSON.stringify(s));
   assert(s);
   assert(s.health>=1 && s.health<=100);
   steps++;
 }
 assert(s.completed);
 assert.deepEqual(s.crew,["조로","나미","우솝","상디"]);
 assert.deepEqual(s.away,[]);
 assert.equal(s.bounty,30000000);
 assert.equal(s.seen.length,10);
 assert.equal(s.flags.namiTemporary,undefined);
 assert.equal(s.ship,"고잉 메리호");
 assert.equal(E.advance(s),false);
 return {steps,retries};
}
let max=0;
for(let i=0;i<1000;i++)max=Math.max(max,run(rng).steps);
run(()=>.999999);
assert.equal(E.restore('{"version":1}'),null);
console.log("PASS: 1000 random playthroughs + worst rolls + save roundtrips; max steps",max);
