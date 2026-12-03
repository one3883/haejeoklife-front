/* node tools/test-story-mode.cjs — native adapter regression with mock game APIs */
"use strict";
const assert=require("node:assert/strict");
const {LuffyStory:E,createAdapter}=require("../story-mode.js");
let seed=20261204;
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function run(random){
 const P={flags:{},npcs:[]};
 const A={pick:xs=>xs[Math.floor(random()*xs.length)],place:(p,name)=>p.place={name},career:p=>{p.status="해적";},fruit:p=>p.fruit="고무고무 열매",ship:(p,name)=>{p.ship=name;p.vessel={cap:10,crew:1};},join:(p,name,m)=>p.npcs.push({name,alive:true,storyCrew:true,rel:65,...m}),away:()=>{},returning:()=>{},train:()=>{},log:()=>{},odds:()=>"",battle:()=>random()<.5};
 const ad=createAdapter(E,A);ad.initialize(P);let steps=0;
 while(ad.current(P)&&steps++<150){
   const x=ad.scene(P);
   assert(x.key.startsWith("story_"));
   if(ad.current(P).rest)assert(ad.eligible(P).some(g=>g.id===P.story.pending));
   const c=x.choices[Math.floor(random()*x.choices.length)];assert(c.run());
   P.story=JSON.parse(JSON.stringify(P.story));assert(ad.valid(P));assert(P.health>0);assert.equal(P.age,17);
 }
 assert.equal(P.story.index,E.story.length);assert.deepEqual(ad.active(P).map(n=>n.name),["조로","나미","우솝","상디"]);assert.equal(P.bounty,30000000);assert.equal(P.story.seen.length,10);assert.equal(P.ship,"고잉 메리호");
}
for(let i=0;i<1000;i++)run(rng);run(()=>.999999);
console.log("PASS: 1000 randomized native-adapter runs and forced losses.");
