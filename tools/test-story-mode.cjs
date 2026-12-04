/* node tools/test-story-mode.cjs — native adapter regression with mock game APIs */
"use strict";
const assert=require("node:assert/strict");
const {LuffyStory:E,createAdapter}=require("../story-mode.js");
let seed=20261204;
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const crew=["조로","나미","우솝","상디","쵸파","로빈","프랑키","브룩"];
function run(random,forceVivi,forceAce,forceRescueWin){
 const P={flags:{},npcs:[]};
 const A={pick:xs=>xs[Math.floor(random()*xs.length)],place:(p,name)=>p.place={name},career:p=>{p.status="해적";},fruit:p=>p.fruit="고무고무 열매",ship:(p,name)=>{p.ship=name==="없음"?null:name;p.vessel=p.ship?{cap:10,crew:1}:null;},join:(p,name,m)=>p.npcs.push({name,alive:true,storyCrew:true,rel:65,...m}),away:()=>{},returning:()=>{},train:()=>{},log:()=>{},odds:()=>"",battle:(p,b)=>b.foe==="아카이누"&&forceRescueWin!==undefined?forceRescueWin:random()<.5,arrival:(p,name)=>({key:"arrive_"+name,title:name+" 도착",choices:["섬을 탐험한다","마을에서 정보를 모은다","배를 정비하고 쉰다"].map(title=>({title,impact:[["▲ 건강","up"]],run:()=>{p.place={name};}}))})};
 const ad=createAdapter(E,A);ad.initialize(P);let steps=0,arrivals=0,viviSelected=false,viviDone=false,aceSelected=false,aceWon=false,aceRevenge=false,aceEnded=false;
 while(ad.current(P)&&steps++<400){
   const x=ad.scene(P);assert.equal(P.canonId,"luffy");assert(x.choices.every(c=>c.impact.length));
   if(x.storyArrival){const before=P.story.index;x.choices[Math.floor(random()*x.choices.length)].run();assert.equal(P.story.index,before);P.story=JSON.parse(JSON.stringify(P.story));assert(!ad.scene(P).storyArrival);arrivals++;continue;}
   assert(x.key.startsWith("story_"));
   if(x.key==="story_dreams")assert.deepEqual(x.tags,["The Dreams of Five People"]);
   if(ad.current(P).rest)assert(ad.eligible(P).some(g=>g.id===P.story.pending));
   const node=ad.current(P),before=P.story.index;
   let choice=Math.floor(random()*x.choices.length);
   if(node.id==="gl_vivi_farewell"){
     if(forceVivi!==undefined)choice=forceVivi?1:0;
     viviSelected=choice===1;
     assert(x.choices[1].impact.some(c=>c[0].includes("동료 합류")));
   }
   if(node.id==="gl_ace_freed"){
     if(forceAce!==undefined)choice=forceAce?1:0;
     aceSelected=choice===1;
     assert(x.choices[1].impact.some(c=>c[0].includes("전투")));
   }
   const c=x.choices[choice];assert(c.run());
   P.story=JSON.parse(JSON.stringify(P.story));assert(ad.valid(P));assert(P.health>0);
   const w=P.story.worldState,h=P.story.ifHistory;
   if(node.id==="gl_ace_freed"){
     aceWon=w.events.aceRescue==="success";
     assert.equal(w.characters.ace.alive,true);
     assert.equal(w.characters.ace.rescuedAtMarineford,aceWon);
     assert.equal(ad.current(P).id,aceWon?"if_ace_escape":"gl_ace_death");
     assert.equal(h.find(r=>r.event===node.id).outcome,aceWon?"success":aceSelected?"failed":"canon");
     if(aceSelected&&forceRescueWin!==undefined)assert.equal(aceWon,forceRescueWin);
   }
   if(node.id==="gl_war_end"){
     assert.equal(w.characters.ace.alive,aceWon);
     assert.equal(ad.current(P).id,aceWon?"if_ace_revenge":"gl_brothers");
   }
   if(node.id==="gl_ace_death"){assert(!aceWon);assert.equal(w.characters.ace.deathCause,"아카이누");}
   if(node.id==="if_ace_revenge"){aceRevenge=true;assert(w.characters.ace.alive);assert.equal(w.events.aceRescue,"revenge");}
   if(node.id==="if_ace_blackbeard_death"){
     aceEnded=true;assert.equal(w.characters.ace.alive,false);assert.equal(w.characters.ace.deathCause,"검은수염");
     assert.equal(w.characters.ace.rescuedAtMarineford,true);assert.equal(P.story.aceStep,undefined);assert.equal(ad.current(P).id,"gl_brothers");
   }
   if(node.id==="gl_vivi_farewell"){
     assert.equal(ad.active(P).some(n=>n.name==="비비"),viviSelected);
     assert.equal(ad.current(P).id,viviSelected?"if_vivi_board":"gl_robin_join");
   }
   if(node.id==="if_vivi_board"||node.id==="if_vivi_pursuit"){
     assert.equal(P.story.index,before);
     assert(ad.active(P).some(n=>n.name==="비비"));
     assert.equal(P.vessel.crew,7);
   }
   if(node.id==="if_vivi_return"){
     viviDone=true;
     assert.equal(P.story.viviStep,undefined);
     assert.equal(ad.current(P).id,"gl_robin_join");
     assert(!ad.active(P).some(n=>n.name==="비비"));
     assert.equal(P.vessel.crew,6);
   }
   if(P.story.index!==before){
     if(node.id==="end"){assert.equal(P.story.index,46);assert.equal(P.bounty,30000000);assert.equal(ad.current(P).id,"gl_mountain");assert(ad.valid(P));}
     if(node.id==="gl_chopper")assert.equal(ad.active(P).length,5);
     if(node.id==="gl_crocodile")assert.equal(P.bounty,100000000);
     if(node.id==="gl_robin_join")assert.equal(ad.active(P).length,6);
     if(node.id==="gl_robin_depart")assert.equal(ad.active(P).length,4);
     if(node.id==="gl_new_bounty")assert.equal(P.bounty,300000000);
     if(node.id==="gl_sunny")assert.equal(P.ship,"사우전드 써니호");
     if(node.id==="gl_scatter")assert.equal(ad.active(P).length,0);
     if(node.id==="gl_timeskip"){assert.equal(P.age,19);assert.equal(P.haki.length,3);assert.equal(P.bounty,400000000);}
     if(node.id==="gl_reunion")assert.equal(ad.active(P).length,8);
   }
 }
 assert.equal(viviDone,viviSelected);assert.equal(P.story.viviStep,undefined);
 const w=P.story.worldState,h=P.story.ifHistory;
 assert.equal(aceRevenge,aceWon);assert.equal(aceEnded,aceWon);assert.equal(P.story.aceStep,undefined);
 assert.equal(w.characters.ace.alive,false);assert.equal(w.characters.ace.rescuedAtMarineford,aceWon);
 assert.equal(w.characters.ace.deathCause,aceWon?"검은수염":"아카이누");
 assert.equal(w.events.aceRescue,aceWon?"completed":aceSelected?"failed":"canon");
 assert.equal(w.characters.vivi.everJoined,viviSelected);assert.equal(w.events.viviBoarding,viviSelected?"returned":"declined");
 assert.equal(h.filter(r=>r.event==="gl_ace_freed").length,1);
 assert.equal(h.filter(r=>r.event==="gl_vivi_farewell").length,1);
 if(aceWon){assert.equal(h.find(r=>r.event==="gl_ace_freed").changes.characters.ace.alive,true);assert.equal(h.find(r=>r.event==="if_ace_blackbeard_death").changes.characters.ace.alive,false);}
 assert(ad.ifSummary(P).includes(aceWon?"검은수염":"아카이누"));
 // Simulate pre-history saves: completed Vivi inferred from actual crew data, canon death inferred from completed node.
 if(!aceWon){delete P.story.ifHistory;delete P.story.worldState;assert(ad.valid(P));ad.ifSummary(P);assert.equal(P.story.worldState.characters.vivi.everJoined,viviSelected);assert.equal(P.story.worldState.characters.ace.deathCause,"아카이누");assert(ad.valid(P));}
 assert.equal(arrivals,E.chapters.length-1);assert.equal(P.story.index,E.story.length);assert.deepEqual(ad.active(P).map(n=>n.name),crew);assert.equal(P.bounty,400000000);assert.equal(P.story.seen.length,E.story.filter(n=>n.rest).length);assert.equal(P.ship,"사우전드 써니호");assert.equal(P.age,19);assert(P.abilities.includes("기어 2"));assert(P.abilities.includes("기어 3"));assert.equal(P.canonSeen.return,19);return steps;
}
let max=0;for(let i=0;i<1000;i++)max=Math.max(max,run(rng));max=Math.max(max,run(()=>.999999,true,true,true));max=Math.max(max,run(()=>.999999,false,true,false));max=Math.max(max,run(()=>.999999,false,false));
console.log("PASS: 1000 randomized full-route simulations + forced Ace rescue success/failure/canon and legacy saves; max steps",max);
