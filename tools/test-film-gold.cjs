/* node tools/test-film-gold.cjs */
"use strict";
const assert=require("node:assert/strict");
const {LuffyStory:E,createAdapter}=require("../story-mode.js");
let wins=false;
const A={pick:xs=>xs[0],place:(p,name)=>p.place={name},career:p=>p.status="해적",fruit:p=>{p.fruit="고무고무 열매";p.fruitCount++},ship:(p,name)=>{p.ship=name;p.vessel={cap:10,crew:1}},join:(p,name,m)=>p.npcs.push({name,alive:true,storyCrew:true,rel:65,...m}),away:()=>{},returning:()=>{},train:()=>{},log:()=>{},odds:()=>"",battle:()=>true,goldClash:()=>wins,arrival:(p,name)=>({choices:null,autoRun:()=>p.place={name}})};
const ad=createAdapter(E,A);
function setup(){
 const P={flags:{},npcs:[],fruitCount:0};ad.initialize(P);
 P.story.index=E.story.findIndex(n=>n.id==="nw_dress_depart");P.story.arrivedChapter=30;P.place={name:"드레스로자 왕도"};
 P.npcs=["조로","우솝","로빈","프랑키","상디","나미","쵸파","브룩"].map((name,i)=>({name,alive:true,storyCrew:true,storyAway:i>=4,rel:65}));return P;
}
let P=setup();
assert.equal(ad.scene(P).choices.length,2);assert(ad.advance(P,0));
assert.equal(ad.current(P).id,"nw_zou_elephant");assert.equal(ad.active(P).length,4);
for(const mode of ["normal","sword","alternate"]){
 P=setup();wins=false;
 if(mode==="sword")P.flags.storySwordIF=true;
 if(mode==="alternate"){P.story.worldState.events.gomuRefused=true;P.fruit="이글이글 열매";}
 const cursor=P.story.index;assert(ad.advance(P,1));assert.equal(P.place.name,"그란 테소로");assert.equal(ad.active(P).length,8);
 let count=0,sawBaccarat=false;
 while(ad.current(P).id!=="film_gold_clash"){
  assert(count++<12);if(ad.current(P).id==="film_gold_baccarat"){sawBaccarat=true;const scene=ad.scene(P);assert.equal(scene.tags[0],"Baccarat");assert.equal(ad.current(P).battle.foe,"바카라");assert(ad.current(P).battle.nonlethal);}assert(ad.advance(P,0));assert.equal(P.story.index,cursor);
  P=JSON.parse(JSON.stringify(P));assert(ad.valid(P));
 }
 assert(sawBaccarat);assert.equal(count,9);assert(P.story.worldState.events.baccaratDefeated);if(mode!=="normal")assert(!ad.current(P).body.includes("기어 4"));assert(ad.advance(P,0));assert.equal(P.story.goldAttempts,1);assert.equal(ad.current(P).id,"film_gold_clash");
 P=JSON.parse(JSON.stringify(P));assert(ad.valid(P));wins=true;
 assert(ad.advance(P,0));assert.equal(ad.current(P).id,"film_gold_escape");assert(ad.advance(P,0));
 assert.equal(ad.current(P).id,"nw_zou_elephant");assert.equal(P.story.index,cursor+1);assert.equal(ad.active(P).length,4);
 assert(P.story.worldState.events.filmGoldCompleted);assert(P.story.worldState.events.tesoroDefeated);assert.equal(P.story.goldStep,undefined);assert(ad.valid(P));
 const arrival=ad.scene(P);assert(arrival.storyArrival);assert(arrival.autoRun());assert.equal(P.place.name,"조우");
}
// Old in-progress side-route saves retain Tesoro/clash/escape cursor, while earlier saves get the new battle.
for(const [oldStep,id] of [[0,"film_gold_arrive"],[5,"film_gold_execution"],[6,"film_gold_baccarat"],[7,"film_gold_tesoro"],[8,"film_gold_clash"],[9,"film_gold_escape"]]){
 const p=setup();assert(ad.advance(p,1));p.story.goldStep=oldStep;delete p.story.goldVersion;
 assert(ad.valid(p));assert.equal(ad.current(p).id,id);const step=p.story.goldStep;assert.equal(ad.current(p).id,id);assert.equal(p.story.goldStep,step);
 const saved=JSON.parse(JSON.stringify(p));assert(ad.valid(saved));assert.equal(ad.current(saved).id,id);
}
console.log("PASS: Film Gold direct route, side-route saves, clash retry and victory, crew restoration, Zou arrival");
