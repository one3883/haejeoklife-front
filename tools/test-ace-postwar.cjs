/* node tools/test-ace-postwar.cjs */
"use strict";
const assert=require("node:assert/strict");
const {LuffyStory,createAdapter}=require("../story-mode.js");
function setup(outcome,payback,path,loss=false){
 const visited=[],battles=[];let failedOnce=false;
 const A={deathRoll:()=>loss?0:1,pick:xs=>xs[0],place:(p,name)=>p.place={name,sea:"신세계"},career:p=>{p.status="해적";p.job="해적"},fruit:p=>{p.fruit="고무고무 열매";p.fruitCount++},ship:(p,name)=>{p.ship=name},join:()=>{},away:()=>{},returning:()=>{},train:()=>{},log:()=>{},odds:()=>"",battle:(p,b)=>{
   const id=ad.current(p).id;battles.push(id);
   if(id==="early_ace_rescue")return outcome==="rescued";
   if(id==="early_ace_pw_payback")return payback;
   if(id==="early_ace_pw_island"&&!failedOnce){failedOnce=true;return false;}
   return true;
 },awaken:p=>{p.flags.awakened=true},king:()=>{},earlyFinish:()=>{},emperor:()=>{},death:(p,n)=>{n.alive=false}};
 const ad=createAdapter(LuffyStory,A),p={flags:{},npcs:[],fruitCount:0};ad.initialize(p);
 p.status="해적";p.job="해적";p.crew="흰수염 해적단";p.haki=["무장색","견문색"];p.hakiLv={"무장색":10,"견문색":10};
 p.story.earlyAceStep=34;p.story.worldState.events.earlyAceVoyage="captured";p.story.worldState.characters.whitebeard={alive:true};
 p.npcs=[["ace","포트거스 D. 에이스",20],["marco","마르코",42],["deuce","마스크드 듀스",21],["whitebeard","흰수염",72]].map(([id,name,age])=>({id,canonId:id,name,age,alive:true,storyCrew:true,storyRelative:id==="ace",rel:80,power:80}));
 function step(){const node=ad.current(p),scene=ad.scene(p);visited.push(node.id);if(["early_ace_pw_payback","early_ace_pw_rematch"].includes(node.id))assert.equal(scene.tags[0],"blackbeard");const i=node.id==="early_ace_pw_direction"?path:0;assert(scene.choices?scene.choices[i].run():scene.autoRun(),node.id);p.story=JSON.parse(JSON.stringify(p.story));assert(ad.valid(p),node.id);}
 return {p,ad,step,visited,battles};
}
for(const outcome of ["rescued","lost"])for(const win of [true,false])for(const path of [0,1]){
 const {p,ad,step,visited,battles}=setup(outcome,win,path,!win);
 let count=0;while(!p.story.earlyAceEnding&&count++<80)step();
 assert(count<80);assert(ad.finishStory(p));assert(p.flags.storyFinale.postWarComplete);assert.equal(p.flags.storyFinale.earlyAceOutcome,outcome);
 assert(p.flags.pirateKingAchieved);assert.equal(p.crew,path?"루피 해적단":"흰수염 해적단");
 assert.equal(p.storyHistory.worldState.characters.ace.alive,outcome==="rescued");assert.equal(p.storyHistory.worldState.characters.whitebeard.alive,false);
 assert.equal(visited.includes("early_ace_pw_rematch"),!win);
 assert.equal(battles.filter(id=>id==="early_ace_pw_island").length,2);
 assert.equal(p.npcs.find(n=>n.canonId==="deuce").alive,win);
 assert(!ad.resumePostWar(p));
}
for(const outcome of ["rescued","lost"]){
 const {p,ad,step}=setup(outcome,true,0);step();
 const s=p.story;s.earlyAceEnding=outcome;s.ending="adventure";p.storyHistory=s;delete p.story;p.age=26;p.money=12345;
 p.flags.storyFinale={completed:true,earlyAce:true,earlyAceOutcome:outcome,ending:"adventure"};
 assert(ad.resumePostWar(p));assert.equal(ad.current(p).id,"early_ace_pw_funeral");assert(ad.valid(p));step();assert.equal(p.age,26);assert.equal(p.money,12345);assert(!p.flags.storyFinale);
}
console.log("Ace postwar: 8 branch combinations, actual rescue, retries, companion loss, old save migration passed");
