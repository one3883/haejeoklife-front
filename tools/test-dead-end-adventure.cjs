/* node tools/test-dead-end-adventure.cjs */
"use strict";
const assert=require("node:assert/strict");
const {LuffyStory:E,createAdapter}=require("../story-mode.js");
let win=true,battles=0,race=null,boss=null;
const A={pick:xs=>xs[0],place:(p,name)=>p.place={name},career:p=>p.status="해적",fruit:p=>{p.fruit="고무고무 열매";p.fruitCount++},ship:(p,name)=>{p.ship=name;p.vessel={cap:10,crew:1}},join:(p,name,m)=>p.npcs.push({name,alive:true,storyCrew:true,rel:65,...m}),away:()=>{},returning:()=>{},train:()=>{},log:()=>{},odds:()=>"",deadEndRace:()=>{const v=race;race=null;return v;},gaspardeBattle:()=>{const v=boss;boss=null;return v;},battle:()=>{battles++;return win;},arrival:(p,name)=>({choices:null,autoRun:()=>p.place={name}})};
const ad=createAdapter(E,A);
function setup(){
 const P={flags:{},npcs:[],fruitCount:0};ad.initialize(P);
 P.story.index=E.story.findIndex(n=>n.id==="gl_falling_ship");P.story.arrivedChapter=13;P.place={name:"알바나"};
 P.npcs=["조로","우솝","로빈","상디","나미","쵸파"].map(name=>({name,alive:true,storyCrew:true,rel:65}));return P;
}
let P=setup();const cursor=P.story.index;
assert.equal(ad.current(P).id,"film_dead_end_offer");assert.equal(ad.scene(P).choices.length,2);
assert(ad.advance(P,1));assert.equal(ad.current(P).id,"gl_falling_ship");assert.equal(P.story.index,cursor);
let arrive=ad.scene(P);assert(arrive.storyArrival);assert(arrive.autoRun());assert.equal(P.place.name,"모크 타운");
P=setup();P.story.arrivedChapter=14;assert.equal(ad.current(P).id,"gl_falling_ship");
for(const mode of ["normal","sword","alternate"]){
 P=setup();if(mode==="sword")P.flags.storySwordIF=true;if(mode==="alternate"){P.story.worldState.events.gomuRefused=true;P.fruit="이글이글 열매";}
 const crew=ad.active(P).length,bounty=P.bounty,money=P.money;
 assert(ad.advance(P,0));assert.equal(P.place.name,"데드 엔드 레이스 항구");assert(ad.valid(P));
 let count=0;
 while(ad.current(P).id!=="film_dead_end_gasparde"){
  assert(count++<10);const sc=ad.scene(P);assert(!sc.storyArrival);assert.equal(P.place.name,"데드 엔드 레이스 항구");
  if(sc.deadEndRace){const before=P.money;assert(!sc.choices[0].run());race={won:false,coins:15,hull:0};assert(!sc.choices[0].run());assert.equal(P.money,before);race={won:true,coins:16,hull:3};assert(!sc.choices[0].run());assert.equal(P.money,before);race={won:true,coins:6,hull:3};assert(sc.choices[0].run());assert.equal(P.money,before+3000);assert(!sc.choices[0].run());assert.equal(P.money,before+3000);assert(P.achievements.includes("흠집 없는 메리호"));}else assert(sc.choices?sc.choices[0].run():sc.autoRun());assert.equal(P.story.index,cursor);
  P=JSON.parse(JSON.stringify(P));assert(ad.valid(P));
 }
 assert.equal(count,7);assert.equal(P.story.deadEndPrep,4);assert(ad.scene(P).gaspardeBattle);assert(!ad.current(P).battle);
 const beforeBoss=battles,sc=ad.scene(P);assert(!sc.choices[0].run());
 boss={won:false,hp:0,perfect:0,great:0,good:0,miss:4};assert(!sc.choices[0].run());
 boss={won:true,hp:100,perfect:0,great:0,good:0,miss:0};assert(!sc.choices[0].run());
 assert.equal(ad.current(P).id,"film_dead_end_gasparde");assert(ad.valid(P));
 P=JSON.parse(JSON.stringify(P));assert(ad.valid(P));const savedBoss=ad.scene(P);
 boss={won:true,hp:75,perfect:4,great:0,good:0,miss:1};assert(savedBoss.choices[0].run());
 assert(!savedBoss.choices[0].run());assert.equal(battles,beforeBoss);assert(P.story.worldState.events.gaspardeDefeated);assert.equal(P.story.worldState.events.gaspardeBattleResult.perfect,4);assert.equal(ad.current(P).id,"film_dead_end_reunion");
 assert(ad.advance(P,0));assert.equal(ad.current(P).id,"film_dead_end_finish");assert(ad.advance(P,0));
 assert(P.story.worldState.events.deadEndCompleted);assert(P.achievements.includes("데드 엔드 레이스의 승자"));assert.equal(P.story.deadEndStep,undefined);assert.equal(P.story.index,cursor);assert.equal(ad.active(P).length,crew);assert.equal(P.bounty,bounty);assert.equal(P.money,money+3000);assert.equal(P.story.worldState.events.deadEndRaceResult.reward,3000);assert(ad.valid(P));
 assert.equal(ad.current(P).id,"gl_falling_ship");arrive=ad.scene(P);assert(arrive.storyArrival);assert(arrive.autoRun());assert.equal(P.place.name,"모크 타운");
}
console.log("PASS: Dead End offer, skip, saved cursors, race gating, one-time reward, boss retry, alternate/sword routes, no grand prize, Jaya arrival");
