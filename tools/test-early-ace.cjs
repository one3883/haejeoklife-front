/* node tools/test-early-ace.cjs */
"use strict";
const {LuffyStory,createAdapter,storyBattleRules}=require("../story-mode.js");
const check=(x,msg)=>{if(!x)throw Error(msg)};
function simulate(mode){
 const P={flags:{},npcs:[],kid:{skills:{}},fruitCount:0};let news=[],retry=0,decisive=0;
 const A={pick:x=>x[0],place:(p,name)=>p.place={name},career:p=>{p.status="해적";p.job="해적";p.rankTitle="선장"},fruit:p=>{p.fruit="고무고무 열매";p.fruitCount++},ship:(p,name)=>{p.ship=name;p.vessel={cap:20,crew:1}},join:(p,name,m)=>p.npcs.push({name,alive:true,storyCrew:true,rel:65,...m}),away:()=>{},returning:()=>{},train:(p,n)=>p.kid.skills.무투술=(p.kid.skills.무투술||0)+n,log:()=>{},odds:()=>"",earlyNews:x=>news.push(x),battle:(p,b)=>{
 if(b.foe==="검은수염"&&ad.current(p)?.id==="early_ace_banaro"){const rules=storyBattleRules(b,p);check(rules.maxChance===.10&&rules.minChance===.05&&rules.base<-.2,"Blackbeard difficulty");}
 if(mode==="retry"&&b.foe==="이스카"&&retry++<2)return false;
 if(mode==="death"&&b.foe==="검은수염"){p.health=0;p.flags.deathCause={unavoidable:true};return false}
 if(b.foe==="검은수염"||b.foe==="아카이누")decisive++;
 return b.foe==="검은수염"?["victory","retry"].includes(mode):b.foe==="아카이누"?mode==="rescued":true},arrival:()=>{throw Error("unexpected arrival")}};
 const ad=createAdapter(LuffyStory,A);ad.initialize(P,true);
 for(let steps=0;steps<100;steps++){
  const n=ad.current(P);check(n,"missing node");
  if(n.id==="departure"){
   check(["independent","canon"].includes(mode),"unexpected canonical branch");
   check(P.age===17&&P.crew==="밀짚모자 해적단","independent identity");
   check(ad.active(P).length===0,"old crew retained");
   check(P.story.ifHistory.length===(mode==="canon"?0:2),"IF record");
   check(ad.valid(P),"invalid independent save");
   if(mode==="independent")check(P.bounty===30000000&&P.combat>=30,"growth/bounty lost: "+P.bounty+"/"+P.combat);
   return mode;
  }
  const x=ad.scene(P);check(x,"missing scene "+n.id);
  if(n.id==="early_ace_banaro")check(x.tags[0]==="blackbeard","Teach battle art");
  if(n.id==="early_ace_territory")check(n.battle.foe==="영역을 습격한 해적","generic foe name");
  const i=n.id==="child_ace_depart"?(mode==="canon"?0:1):n.id==="early_ace_offer"&&mode==="independent"?1:0;
  const run=x.choices?x.choices[i].run:x.autoRun,before=P.story.earlyAceStep;
  check(run(),"advance failed "+n.id);
  if(P.story.earlyAceStep!==before||P.story.earlyAceEnding)check(run()===false,"stale callback "+n.id);
  P.story=JSON.parse(JSON.stringify(P.story));check(ad.valid(P),"invalid save "+n.id);
  if(P.health<=0){check(mode==="death","unexpected death");check(ad.advance(P,0)===false,"death retry");check(P.flags.endingTitle==="이루지 못한 꿈","death ending");return mode;}
  // Rescued/lost now continue into the separate post-war route (test-ace-postwar.cjs).
  if(P.story.postWarOutcome){
   check(P.story.postWarOutcome===mode,"wrong war outcome");
   check(ad.current(P).id==="early_ace_pw_funeral"&&!P.story.earlyAceEnding,"post-war transition");
   const w=P.story.worldState;
   check(w.events.postWarStarted&&w.events.marinefordOccurred,"war state");
   check(w.characters.ace.alive===(mode==="rescued")&&!w.characters.whitebeard.alive,"character state");
   check(P.npcs.find(n=>n.canonId==="ace").alive===(mode==="rescued"),"ace NPC state");
   check(P.npcs.find(n=>n.canonId==="whitebeard").alive===false,"whitebeard NPC state");
   check(news.length===2&&decisive===2,"news and decisive battle count");
   check(!P.flags.pirateKingAchieved&&!P.flags.imuDefeated,"no premature ending rewards");
   return mode;
  }
  if(P.story.earlyAceEnding){
   check(ad.finishStory(P),"finish failed");const expected=mode==="retry"?"victory":mode;
   check(P.flags.storyFinale.earlyAceOutcome===expected,"wrong ending");
   check(P.flags.storyFinale.terminal===(expected==="victory"),"victory terminal only");const w=P.storyHistory.worldState;
   check(w.characters.ace.alive===(mode!=="lost"),"ace state");
   check(w.characters.whitebeard.alive===(expected==="victory"),"whitebeard state");
   check(w.events.marinefordOccurred===(expected!=="victory"),"war state");
   check(news.length===(expected==="victory"?0:2),"news count");
   check(decisive===(expected==="victory"?1:2),"decisive battle retried");
   check(P.npcs.find(n=>n.canonId==="ace").alive===(mode!=="lost"),"ace NPC state");
   check(P.npcs.find(n=>n.canonId==="whitebeard").alive===(expected==="victory"),"whitebeard NPC state");
   check(!P.flags.pirateKingAchieved&&!P.flags.imuDefeated,"false canon ending");
   check(!P.story&&P.storyHistory.ending==="adventure","poststory save");
   return mode;
  }
 }
 throw Error("simulation did not end: "+mode);
}
for(const mode of ["canon","independent","victory","rescued","lost","death","retry"])console.log("PASS early Ace:",simulate(mode));
