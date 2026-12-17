/* node tools/test-story-mode.cjs — native adapter regression with mock game APIs */
"use strict";
const assert=require("node:assert/strict");
const {LuffyStory:FullStory,createAdapter}=require("../story-mode.js");
const E=FullStory.legacy; // Regression: original East Blue–Egghead route stays unchanged.
let seed=20261204;
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const crew=["조로","나미","우솝","상디","쵸파","로빈","프랑키","브룩","징베"];
const newsOrder=["dressrosa","totland","reverie","wano","egghead"];
const ids=E.story.map(n=>n.id);assert.equal(new Set(ids).size,ids.length);assert.equal(ids.indexOf("gl_fishman_departure"),156);assert.equal(ids[157],"nw_fishman_dive");
function run(random,forceVivi,forceAce,forceRescueWin,abandonUsopp=false){
 const P={flags:{},npcs:[],fruitCount:0};let news=[],battles=0,awakened=0,legacyChecked=false;
 const A={deathRoll:()=>1,pick:xs=>xs[Math.floor(random()*xs.length)],place:(p,name)=>p.place={name},career:p=>{p.status="해적";},fruit:p=>{p.fruit="고무고무 열매";p.fruitCount++;},ship:(p,name)=>{p.ship=name==="없음"?null:name;p.vessel=p.ship?{cap:10,crew:1}:null;},join:(p,name,m)=>p.npcs.push({name,canonId:({"비비":"vivi","징베":"jinbe"})[name]||name,alive:true,storyCrew:true,rel:65,...m}),away:()=>{},returning:()=>{},train:()=>{},log:()=>{},odds:()=>"",battle:(p,b)=>{assert(!b.forcedLoss);battles++;return b.foe==="아카이누"&&forceRescueWin!==undefined?forceRescueWin:random()<.5;},news:(p,id)=>{assert.equal(id,newsOrder[news.length]);news.push(id);},awaken:p=>{awakened++;p.flags.awakened=true;p.abilities.push(p.fruit+" 각성");},arrival:(p,name)=>({key:"arrive_"+name,title:name+" 도착",...(name==="마린포드"?{choices:null,autoRun:()=>{p.place={name};}}:{choices:["섬을 탐험한다","마을에서 정보를 모은다","배를 정비하고 쉰다"].map(title=>({title,impact:[["▲ 건강","up"]],run:()=>{p.place={name};}}))})})};
 const ad=createAdapter(E,A);ad.initialize(P);let steps=0,arrivals=0,viviSelected=false,viviDone=false,aceSelected=false,aceWon=false,aceRevenge=false,aceEnded=false;
 while(ad.current(P)&&steps++<650){
   const x=ad.scene(P);assert.equal(P.canonId,"luffy");assert(x.choices?x.choices.every(c=>c.impact.length):typeof x.autoRun==="function");assert(!x.choices?.some(c=>c.title==="다음 장면"));
   if(x.storyArrival){const before=P.story.index;if(x.choices)x.choices[Math.floor(random()*x.choices.length)].run();else assert(x.autoRun());assert.equal(P.story.index,before);P.story=JSON.parse(JSON.stringify(P.story));assert(!ad.scene(P).storyArrival);arrivals++;continue;}
   assert(x.key.startsWith("story_"));
   if(x.key==="story_dreams"){
     if(abandonUsopp){
       assert.equal(P.story.worldState.events.usoppAbandoned,true);
       assert.equal(x.title,"네 개의 꿈");
       assert.deepEqual(x.tags,["luffy"]);
       assert(!x.body.includes("우솝"));assert(!ad.active(P).some(n=>n.name==="우솝"));
       return steps;
     }
     assert.equal(x.title,"다섯 개의 꿈");assert.deepEqual(x.tags,["The Dreams of Five People"]);
   }
   if(ad.current(P).rest)assert(ad.eligible(P).some(g=>g.id===P.story.pending));
   const node=ad.current(P),before=P.story.index;
   let choice=x.choices?Math.floor(random()*x.choices.length):0;
   // Canonical crew regression: the separate Usopp IF ends at Sugar, not Egghead.
   if(node.id==="merry")choice=abandonUsopp?1:0;
   if(node.id==="if_sword_path")choice=1;
   if(node.id?.startsWith("film_")&&node.id.endsWith("_offer"))choice=1;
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
   if(["nw_mmera","nw_sabo","nw_tama","nw_yamato"].includes(node.id)){assert.equal(!!node.ifCallback,aceWon);if(aceWon)assert(x.body.includes("검은수염"));}
   if(node.id==="nw_reverie"){assert.equal(!!node.ifCallback,viviSelected);assert.equal(x.tags[0],"Levely");}
   if(node.id==="nw_vivi_signal")assert(viviSelected);
   const beforeBattles=battles;
   if(node.chapter===24||node.id==="gl_message")assert.equal(x.tags[0],"summit-war");
   if(x.choices)assert(x.choices[choice].run());else {assert(x.autoRun());assert.equal(x.autoRun(),false,"choice-free event applied twice");}
   if(node.battle?.forcedLoss)assert.equal(battles,beforeBattles);
   P.story=JSON.parse(JSON.stringify(P.story));assert(ad.valid(P));assert(P.health>0);
   const w=P.story.worldState,h=P.story.ifHistory;
   for(const id of newsOrder)assert.equal(P.canonSeen[id]!==undefined,news.includes(id));
   if(node.id==="gl_fishman_departure"){
     assert.equal(P.story.index,157);assert.equal(ad.current(P).id,"nw_fishman_dive");
     const save=JSON.parse(JSON.stringify(P));delete save.story.worldState.alliances;delete save.story.worldState.companions;delete save.story.worldState.unlocks;
     const history=JSON.stringify(save.story.ifHistory),money=save.money,abilities=JSON.stringify(save.abilities);
     Object.assign(P,save);assert(ad.valid(P));assert.equal(ad.current(P).id,"nw_fishman_dive");assert.equal(JSON.stringify(P.story.ifHistory),history);
     ad.ifSummary(P);assert.equal(P.money,money);assert.equal(JSON.stringify(P.abilities),abilities);assert.equal(P.bounty,400000000);assert.equal(ad.active(P).length,8);
     if(!aceWon){const older=JSON.parse(JSON.stringify(P));delete older.story.ifHistory;delete older.story.worldState;assert(ad.valid(older));ad.ifSummary(older);assert.equal(older.story.worldState.characters.vivi.everJoined,viviSelected);assert.equal(older.story.worldState.characters.ace.deathCause,"아카이누");assert(ad.valid(older));}
     legacyChecked=true;
   }
   if(node.id==="nw_jinbe_offer")assert(!ad.active(P).some(n=>n.name==="징베"));
   if(node.id==="nw_law_alliance")assert.equal(w.alliances.heart_pirates,"active");
   if(node.id==="nw_dress_sunny"){assert.equal(ad.active(P).length,4);assert(!ad.eligible(P).some(g=>g.requires==="나미"||g.requires==="상디"));}
   if(node.id==="nw_dress_free"){assert.equal(P.bounty,500000000);assert(P.canonSeen.dressrosa!==undefined);}
   if(node.id==="nw_grand_fleet"){assert.equal(w.fleet.ships,7);assert.equal(w.fleet.members,5640);assert.equal(ad.active(P).length,4);}
   if(node.id==="nw_zou_reunion")assert.equal(ad.active(P).length,7);
   if(node.id==="nw_zou_depart"){assert.equal(ad.active(P).length,3);assert(!ad.eligible(P).some(g=>g.requires==="조로"||g.requires==="우솝"));}
   if(node.id==="nw_sanji_return")assert.equal(ad.active(P).length,4);
   if(node.id==="nw_future"){assert(P.flags.foresight);assert(P.abilities.includes("견문색: 미래 예지"));}
   if(node.id==="nw_fifth_emperor"){assert.equal(P.bounty,1500000000);assert(!P.flags.emperor);}
   if(node.id==="nw_udon"){assert.equal(ad.active(P).length,0);assert(!ad.eligible(P).some(g=>g.requires||g.crew));}
   if(node.id==="nw_ryuo"){assert(P.flags.ryuo);assert(P.abilities.includes("무장색: 류오"));}
   if(node.id==="nw_jinbe_join"){assert.equal(ad.active(P).length,9);assert.equal(w.characters.jinbe.crew,"permanent");assert.equal(w.companions.jinbe.present,true);}
   if(node.id==="nw_conqcoat"){assert(P.flags.conqCoat);assert(P.abilities.includes("패휘감"));}
   if(node.id==="nw_nika"){assert(P.flags.awakened);assert.equal(P.fruitCount,1);assert.equal(P.fruit,"고무고무 열매");assert(P.abilities.includes("기어 5"));}
   if(node.id==="nw_yonko"){assert.equal(P.bounty,3000000000);assert(P.flags.emperor);}
   if(node.id==="nw_egg_escape")assert(P.canonSeen.egghead!==undefined);
   if(node.id==="nw_vivi_signal")assert.equal(w.events.viviSignalSeen,true);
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
 const summary=ad.ifSummary(P);assert.equal(summary.includes("IF 선택 기록"),viviSelected||aceWon);assert.equal(summary.includes("비비 승선 제안:"),viviSelected);assert.equal(summary.includes("에이스 구출:"),aceWon);assert(!summary.includes("원작대로 작별"));assert(!summary.includes("구출 실패"));assert(!summary.includes("원작 선택"));if(aceWon)assert(summary.includes("검은수염"));assert(summary.includes("밀짚모자 대선단"));
 assert(legacyChecked);assert.equal(awakened,1);
 assert.deepEqual(news,newsOrder);
 assert.equal(!!w.events.viviSignalSeen,viviSelected);
 assert.equal(w.events.elbafDeparture,true);
 assert.equal(w.alliances.heart_pirates,"ended");
 for(const id of ["nw_mmera","nw_sabo","nw_tama","nw_yamato"])assert.equal(h.some(r=>r.event===id&&r.outcome==="followup"),aceWon);
 for(const id of ["nw_reverie","nw_vivi_signal"])assert.equal(h.some(r=>r.event===id&&r.outcome==="followup"),viviSelected);
 for(const skill of ["기어 4 바운드맨","기어 4 스네이크맨","견문색: 미래 예지","무장색: 류오","패휘감","기어 5","고무고무 열매 각성"])assert.equal(P.abilities.filter(a=>a===skill).length,1);
 assert.equal(ad.progress(P).percent,100);
 assert.equal(arrivals,E.chapters.length-1);assert.equal(P.story.index,E.story.length);assert.deepEqual(ad.active(P).map(n=>n.name),crew);assert.equal(P.bounty,3000000000);assert.equal(P.story.seen.length,E.story.filter(n=>n.rest).length);assert.equal(P.ship,"사우전드 써니호");assert.equal(P.age,19);assert(P.abilities.includes("기어 2"));assert(P.abilities.includes("기어 3"));assert.equal(P.canonSeen.return,19);return steps;
}
assert(run(()=>.5,false,false,false,true)>0,"Usopp IF reaches the four-dream scene");
let max=0;for(let i=0;i<1000;i++)max=Math.max(max,run(rng));max=Math.max(max,run(()=>.999999,true,true,true));max=Math.max(max,run(()=>.999999,false,true,false));max=Math.max(max,run(()=>.999999,false,false));
console.log("PASS: 1000 randomized East Blue–Egghead simulations + forced IF outcomes, legacy and mid-route saves; max steps",max);
