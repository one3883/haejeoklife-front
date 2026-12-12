/* node tools/test-film-red-final.cjs */
"use strict";
const assert=require("node:assert/strict");
const {LuffyStory:E,createAdapter}=require("../story-mode.js");
let won=false,verdict=null;
const A={pick:x=>x[0],place:(p,name)=>p.place={name},career:p=>p.status="해적",fruit:p=>{p.fruit="고무고무 열매";p.fruitCount=1},ship:(p,name)=>{p.ship=name;p.vessel={crew:1,cap:10}},log:()=>{},battle:()=>won,redClash:()=>verdict,odds:()=>"예상 승률 60%",train:()=>{}};
const ad=createAdapter(E,A);
const make=(hits=0,trust=1)=>{const P={flags:{},npcs:[],fruitCount:0};ad.initialize(P);P.age=19;P.combat=90;P.story.index=E.story.findIndex(n=>n.id==="nw_egghead_arrive");Object.assign(P.story,{redDecided:true,redStep:7,redTrust:trust,redHits:hits,redTurn:hits*2,arrivedChapter:33});return P;};
let P=make(),x=ad.scene(P);
assert(ad.valid(P));assert.equal(x.redSync.phase,1);assert.equal(x.sdFoe,"tot_musica");
assert(x.choices[0].run());assert.equal(P.story.redFinal.failures,1);assert.equal(x.choices[0].run(),false);
won=true;assert(ad.scene(P).choices[0].run());assert.equal(P.story.redFinal.phase,2);
let turns=0;
while(P.story.redFinal.phase===2&&turns++<30){x=ad.scene(P);let i=x.choices.findIndex(c=>c.title==="두 세계의 합동 공격");if(i<0){const pat=x.redSync.pattern;i=pat.includes("선율")?2:pat.includes("포효")||pat.includes("붕괴")?1:0;}assert(x.choices[i].run());P=JSON.parse(JSON.stringify(P));assert(ad.valid(P));}
assert.equal(P.story.redFinal.phase,3);x=ad.scene(P);
assert.equal(x.choices[0].run(),false);verdict="miss";assert(x.choices[0].run());assert.equal(P.story.redFinal.misses,1);assert.equal(P.story.redStep,7);
verdict="perfect";assert(ad.scene(P).choices[0].run());assert.equal(P.story.redStep,8);assert(P.story.worldState.events.totMusicaDefeated);assert(P.story.worldState.events.totMusicaPerfect);assert(ad.current(P).choices.some(c=>c.redRescue));
assert.equal(ad.scene(make(1)).redSync.phase,2);assert.equal(ad.scene(make(2)).redSync.phase,3);
let G=make(2);verdict="good";assert(ad.scene(G).choices[0].run());assert(!ad.current(G).choices.some(c=>c.redRescue));
let Z=make(2,0);verdict="perfect";assert(ad.scene(Z).choices[0].run());assert(!ad.current(Z).choices.some(c=>c.redRescue));
console.log("Film Red final: phases, retry, migration, save, timing verdict, rescue gates passed");
