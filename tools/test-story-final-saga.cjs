/* node tools/test-story-growth.cjs — headless integration: production battle and story adapter, mocked browser/arrival/services */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {LuffyStory:FullStory,createAdapter,storyBattleRules,storyPendingResult,storyRememberResult}=require("../story-mode.js");
const E=FullStory;
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
function source(start,end){const a=html.indexOf(start),b=html.indexOf(end,a+start.length);assert(a>=0&&b>a,"missing "+start);return html.slice(a,b+end.length);}
const fn=name=>source("      function "+name+"(","\n      }\n");
const nativeSource=["const DevilFruits = "+JSON.stringify(require("../devil-fruits.js"))+"; DevilFruits.usable = "+require("../devil-fruits.js").usable+"; const FRUIT_GRADES = DevilFruits.grades;",source("      const LOGIA = ","\n      ];"),source("      const DIFF = ","\n      };"),source("      const ROKUSHIKI_MOVES = ",";"),...["fruitGrade","fruitType","specialCap","knownRokushiki","specialPower","comboBonus","foePower","racePower","raceDamageFactor","traitBonus","yubashiriBonus","myPower","winChance","diff","K_","sk","skv","syncHaki","isEmperorFoe","isEmperorBattleFoe","emperorWinChance","recordDistinguishedNavyWin","battle"].map(fn)].join("\n");
const createEngine=new Function("CompanionDream","p","random","NativeLuffyStory",`
 const Math=Object.create(globalThis.Math);Math.random=random;
 const window={CompanionDream},LifeScore={battleWon(){}},KID_SKILLS=[];
 const clamp=n=>Math.max(0,Math.min(100,n)),ri=(a,b)=>a+Math.floor(random()*(b-a+1));
 const raceSea=()=>false,raceSulong=()=>false,isHighNoble=()=>false,seenCanon=id=>p.canonSeen?.[id]!==undefined;
 const wa=()=>"",log=()=>{},removeMod=()=>{},achieve=()=>{},addNews=()=>{},gainStanding=()=>{},imuTrustChange=()=>{};
 let scenes=[{}],sceneIndex=0;
 ${nativeSource}
 return {chance:b=>{const c=Math.max(winChance(b.base,{storyPowerAdjustment:b.storyPowerAdjustment||0,storyFruitFactor:b.storyFruitFactor??1}),Math.max(.05,Math.min(.9,b.minChance+diff().odds)));return emperorWinChance(Math.min(b.maxChance??1,b.storyChanceBonus?Math.min(1,.97+yubashiriBonus(),c+b.storyChanceBonus):c),b.foe);},train:n=>sk("무투술",n),
 fight:(b,rules)=>{scenes=[{}];const won=battle({foe:b.foe,...rules,nonFatal:true,loseHp:[5,12]});return {won,body:scenes.at(-1).body,scene:scenes.at(-1)};}};
`);

const engineFactory=(...args)=>createEngine(require("../companion-dream.js"),...args);
let seed=20261204;
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const clone=v=>JSON.parse(JSON.stringify(v)),ids=E.story.map(n=>n.id);
assert.equal(new Set(ids).size,ids.length);
assert.deepEqual(ids.slice(0,E.legacy.story.length),E.legacy.story.map(n=>n.id));
assert.equal(ids[E.legacy.story.length],"eb_toy");assert.equal(E.extra.elbaf.length+E.extra.finale.length,87);
const metrics={},endingCounts={},routeCounts={};let completed=0,deaths=0,forced=0,maxSteps=0,restored=0,totalAttempts=0,legacyResumed=0;
function run(random,{collect=false,death=false,forceIF=null,ending=null,resume=false}={}){
 const P={flags:{},npcs:[],difficulty:"normal",kid:{skills:{무투술:0}},money:0};
 let ad,engine,current,lastBattle,steps=0,finished=0,finalSnapshot,oldSave,seen=new Set(),arrivalCount=0;
 const A={deathRoll:()=>death?random():1,rescueRoll:random,pick:xs=>xs[Math.floor(random()*xs.length)],place:(p,name)=>p.place={name},career:p=>{p.status="해적";p.job="해적";},fruit:p=>{p.fruit="고무고무 열매";p.fruitCount=(p.fruitCount||0)+1;},
 ship:(p,name)=>{p.ship=name==="없음"?null:name;p.vessel=p.ship?{cap:10,crew:1}:null;},
 join:(p,name,m)=>p.npcs.push({id:"npc-"+p.npcs.length,name,canonId:({"조로":"zoro","비비":"vivi","징베":"jinbe","로키":"loki","보니":"bonney"})[name]||name,alive:true,storyCrew:true,isCrewCompanion:true,rel:65,...m}),
 away:(p,n)=>{n.isCrewCompanion=false;},returning:(p,n)=>{n.isCrewCompanion=true;},log:()=>{},odds:b=>"예상 승률 "+Math.round(engine.chance({...storyBattleRules(b,P,ad.current(P)?.id),foe:b.foe})*100)+"%",train:(p,n)=>engine.train(n),
 battle:(p,b)=>{
  assert(!b.forcedLoss);const rules=storyBattleRules(b,p,ad.current(p)?.id),chance=engine.chance({...rules,foe:b.foe}),result=engine.fight(b,rules);lastBattle=result;
  assert(result.body.includes("승리 확률 "+Math.round(chance*100)+"%"),result.body);
  if(collect&&current?.chapter>=35){totalAttempts++;if(!p.story.attempts&&current.battle===b){const r=metrics[current.id]||={foe:b.foe,n:0,sum:0,wins:0,forced:0};r.n++;r.sum+=chance;r.wins+=+result.won;}}
  if(p.flags.deathCause?.unavoidable){assert(!result.body.includes("목숨은 건졌습니다"));assert(result.body.includes("목숨을 잃었습니다"));assert(!b.nonlethal);}
  return result.won;
 },
 awaken:p=>{p.flags.awakened=true;p.abilities.push(p.fruit+" 각성");},arrival:(p,name)=>({key:"arrival",title:name+" 도착",choices:[{title:"이동",impact:[["스토리 진행","big"]],run:()=>p.place={name}}]}),
 settlements:()=>[{name:"후샤 마을",sea:"이스트 블루"}],love:(p,n)=>{n.role="연인";p.saga={...p.saga,loverId:n.id};return true;},finish:()=>finished++};
 ad=createAdapter(E,A);engine=engineFactory(P,random,ad);ad.initialize(P);
 while(ad.current(P)&&steps++<850){
   if(resume&&P.story.index===E.legacy.story.length&&!oldSave){
     oldSave=clone(P);assert(createAdapter(E.legacy,A).valid(oldSave));Object.assign(P,oldSave);assert(ad.valid(P));assert.equal(ad.current(P).id,"eb_toy");legacyResumed++;
   }
   const x=ad.scene(P);assert(x,"no scene at "+P.story.index);current=ad.current(P);assert(current);
   if(x.storyArrival){const before=P.story.index;x.choices[0].run();assert.equal(P.story.index,before);arrivalCount++;continue;}
   const before=P.story.index,attempts=P.story.attempts,was=ad.active(P).length;
   let choice=x.choices?Math.floor(random()*x.choices.length):0;
   // Keep this regression on the original crew route and test the dedicated IFs separately.
   const sceneId=current.id;
   if(sceneId==="merry"||sceneId==="eb_land")choice=0;
   if(sceneId==="if_sword_path"||(sceneId.startsWith("film_")&&sceneId.endsWith("_offer")))choice=1;
   if(forceIF!==null&&["gl_vivi_farewell","gl_ace_freed"].includes(current.id))choice=forceIF?1:0;
   if(forceIF!==null&&["if_ace_blackbeard_death","eb_if_depart","ff_bonney","ff_shanks_choice","fw_vivi"].includes(current.id))choice=forceIF?0:1;
   if(current.id==="ep_ending"){
     // The love and settlement endings now use submenus; follow them to confirmation.
     if(P.story.endingMenu)choice=0;
     else if(ending!==null)choice=ending;
   }
   lastBattle=null;const cap=ad.limits(P);assert(x.choices?x.choices[choice].run():x.autoRun(),"choice failed "+current.id);
   if(current.battle&&attempts===2&&!current.battle.forcedLoss){assert(ad.current(P)?.id!==current.id,"forced win did not advance "+current.id);if(collect&&metrics[current.id])metrics[current.id].forced++;forced++;}
   if(lastBattle){
     const beforeResult=clone(P),saved=storyRememberResult(P,lastBattle.scene,"결과 요약");
     assert(saved);P.story=clone(P.story);assert(storyPendingResult(P));assert.equal(ad.advance(P,0),false);
     assert.equal(P.money,beforeResult.money);assert.equal(P.story.index,beforeResult.story.index);delete P.story.pendingBattleResult;restored++;
   }
   if(P.flags.deathCause?.unavoidable){assert.equal(P.health,0);assert.equal(ad.scene(P),null);assert.equal(ad.advance(P,0),false);deaths++;return {died:true,steps};}
   assert(P.health>0);assert(P.combat<=cap.combat,"combat "+current.id);assert(P.fruitMastery<=cap.fruitMastery,"fruit "+current.id);assert((P.kid.skills.무투술||0)<=cap.martial,"martial "+current.id);assert(Object.values(P.hakiLv||{}).every(v=>v<=cap.haki),"haki "+current.id);
   if(current.id==="ff_king"){assert(P.flags.pirateKingAchieved);assert(!P.flags.imuDefeated);assert.equal(P.rankTitle,"해적왕");assert.equal(P.bounty,5600000000);assert.equal(P.dream.status,"달성");assert.equal(P.crew,"밀짚모자 해적단");}
   if(current.id==="ff_zoro")assert.equal(P.npcs.find(n=>n.name==="조로").title,"세계 최강의 검사");
   if(current.id==="eb_if_depart"||current.id==="ff_bonney"||current.id==="fw_vivi"){if(choice===0)assert.equal(ad.active(P).length,was+1);}
   if(current.id==="ep_ending"&&P.story.index===E.story.length)finalSnapshot=clone(P);
   seen.add(current.id);P.story=clone(P.story);assert(ad.valid(P),"invalid save after "+current.id);
 }
 assert.equal(P.story.index,E.story.length);assert(finalSnapshot);assert(P.flags.imuDefeated);assert(P.story.worldState.events.governmentCollapsed);
 const events=P.story.worldState.events;
 for(const [flag,follow] of [["loki_join","ep_loki"],["bonney_join","ep_bonney"],["vivi_rejoin","fw_vivi_follow"],["shanksSaved","fw_shanks"]]){assert.equal(!!events[flag],seen.has(follow));if(events[flag])routeCounts[flag]=(routeCounts[flag]||0)+1;}
 assert.equal(!!events.loki_join,seen.has("fw_loki_support"));assert.equal(!!events.bonney_join,seen.has("fw_bonney_support"));assert.equal(P.story.worldState.characters.ace.alive,seen.has("fw_ace"));if(P.story.worldState.characters.ace.alive)routeCounts.ace=(routeCounts.ace||0)+1;
 const name=P.story.ending,crew=ad.active(P).length;assert(ad.finishStory(P));assert.equal(finished,1);assert(!P.story);assert.equal(P.storyHistory.index,E.story.length);assert.equal(P.flags.storyFinale.ending,name);assert.equal(P.flags.endingTitle,"바다에서 가장 자유로운 사나이");assert.equal(P.bounty,finalSnapshot.bounty);assert.equal(P.money,finalSnapshot.money);assert.equal(P.fruit,finalSnapshot.fruit);assert.deepEqual(P.abilities,finalSnapshot.abilities);assert.deepEqual(P.hakiLv,finalSnapshot.hakiLv);assert.equal(P.age,finalSnapshot.age);assert.equal(P.npcs.length,finalSnapshot.npcs.length);assert.deepEqual(P.storyHistory.ifHistory,finalSnapshot.story.ifHistory);
 assert.equal(P.npcs.filter(n=>n.alive&&n.isCrewCompanion).length,name==="adventure"?crew:0);assert.equal(P.crew,name==="adventure"?"밀짚모자 해적단":null);
 if(name==="home"||name==="mentor")assert.equal(P.place.name,"후샤 마을");assert.equal(ad.finishStory(P),false);
 const reloaded=clone(P);assert(!reloaded.story&&reloaded.flags.storyFinale.completed&&reloaded.storyHistory.ending===name);
 endingCounts[name]=(endingCounts[name]||0)+1;completed++;maxSteps=Math.max(maxSteps,steps);return {P,seen,steps};
}
for(let i=0;i<1000;i++)run(rng,{collect:true,resume:i===0});
const nonFatalCompletions=completed;
for(let i=0;i<1000;i++)run(rng,{death:true});
const randomDeaths=deaths,randomCompleted=completed-nonFatalCompletions;
for(let i=0;i<4;i++){const yes=run(()=>.01,{forceIF:true,ending:i,resume:true}),no=run(()=>.99,{forceIF:false,ending:i});
 for(const [flag,follow] of [["loki_join","ep_loki"],["bonney_join","ep_bonney"],["vivi_rejoin","fw_vivi_follow"],["shanksSaved","fw_shanks"]]){assert(yes.seen.has(follow),flag);assert(!no.seen.has(follow),flag);}
 assert(yes.seen.has("fw_ace"));assert(!no.seen.has("fw_ace"));
}
// Force actual defeat at the final battle and at a non-lethal sparring scene.
for(const id of ["fw_imu","ff_shanks"]){
 const b=E.story.find(n=>n.id===id).battle;
 const P={story:{version:2,index:ids.indexOf(id),pending:null,seen:[],attempts:0},flags:{},npcs:[],difficulty:"normal",age:19,health:80,combat:80,fruit:"고무고무 열매",fruitMastery:35,haki:["무장색","견문색","패왕색"],hakiLv:{"무장색":50,"견문색":50,"패왕색":50},abilities:[],kid:{skills:{무투술:50}}};
 const ad=createAdapter(E,{deathRoll:()=>0,log(){},train(){}});
 const result=engineFactory(P,()=>.999999,ad).fight(b,storyBattleRules(b,P));
 assert(!result.won);
 if(id==="fw_imu"){assert.equal(P.health,0);assert(P.flags.deathCause?.unavoidable);assert.equal(ad.scene(P),null);assert.equal(ad.advance(P,0),false);assert(!result.body.includes("목숨은 건졌습니다"));}
 else{assert(P.health>0);assert(!P.flags.deathCause);assert(result.body.includes("목숨은 건졌습니다"));}
}
// Execute the production post-war annual generator and its early historical guards.
const createFree=new Function("p","CompanionDream",`
 let scenes=[],sceneIndex=0,finished=false,yearElapsed=0,years=0;
 const window={CompanionDream};
 const shopTimePaused=()=>false,showPostStoryFirstVoyage=()=>false; // No open shop or pending first voyage in this annual generator test.
 const npcById=id=>(p.npcs||[]).find(n=>id!=null&&n.id===id),storyHancockTravel=()=>{},companionTrainingScene=()=>null;
 const battle=()=>false,log=()=>{},money=String,sk=()=>{},ri=(a,b)=>a,crewRecruitmentScene=()=>null,dreamWasCompleted=()=>false;
 const places=[{name:"후샤 마을",sea:"이스트 블루"},{name:"오렌지 마을",sea:"이스트 블루"},{name:"엘바프 항구",sea:"신세계"},{name:"마리조아",sea:"신세계"},{name:"조우",sea:"신세계"}];
 const rand=a=>a[0],arrive=x=>{p.place=x;p.sea=x.sea},familyScene=()=>({key:"fam_court_test",title:"인연",body:"새로운 인연",choices:[{title:"대화",run(){p.relationship++}}]}),annualChildBirthScene=()=>null,finalizeScenes=s=>s;
 const makeNpc=o=>{const n={...o,name:"제자",alive:true};p.npcs.push(n);return n;},npcStory=()=>{},sceneKey=x=>x.key;
 const forcedDeathCause=()=>null,die=()=>{throw Error("unexpected death")},annualDrift=()=>{years++;},deathRisk=()=>0,realAge=()=>p.age,showScene=()=>{};
 ${fn("worldFreed")}
 ${fn("storyHancockAvailable")}
 ${fn("postStoryPirateActivities")}
 ${fn("buildPostStoryYear")}
 ${fn("newYear")}
 ${fn("nextCanonMilestone")}
 ${fn("canonFoeActive")}
 ${fn("fitScene")}
 const buildResumableYear=()=>buildPostStoryYear();
 return {year:newYear,scenes:()=>scenes,years:()=>years,next:nextCanonMilestone,foe:canonFoeActive,fit:fitScene};
`);
const freeFactory=p=>createFree(p,require("../companion-dream.js"));
for(const ending of ["adventure","home","mentor","love"]){
 const P={age:25,health:90,place:{name:ending==="adventure"?"엘바프 항구":"후샤 마을"},sea:ending==="adventure"?"신세계":"이스트 블루",status:ending==="adventure"?"해적":"민간인",job:ending==="adventure"?"해적":"은퇴자",flags:{storyFinale:{completed:true,ending,terminal:["home","mentor"].includes(ending)},imuDefeated:true},npcs:[],happiness:50,relationship:50,knowledge:40,combat:90,money:0};
 const free=freeFactory(P);for(let i=0;i<5;i++){free.year();assert.equal(P.age,26+i);assert.equal(free.years(),i+1);const scenes=free.scenes();assert(scenes.length>=3);assert(scenes.every(x=>/^(poststory_|fam_)/.test(x.key)));for(const x of scenes)x.choices?.[x.key==="poststory_hancock_invitation"?1:0]?.run();}
 assert.equal(free.next(),null);assert.equal(free.foe({n:"이무"}),false);assert.equal(free.fit({key:"canon_egghead"}),null);assert.equal(free.fit({key:"gomu_saga"}),null);
 if(ending==="mentor")assert(P.npcs.some(n=>n.role==="제자"&&n.power>20));
}
console.log(JSON.stringify({runs:2000,nonFatalCompletions,randomDeaths,randomCompleted,forcedCases:8,maxSteps,restored,legacyResumed,forced,endingCounts,routeCounts,totalAttempts,bosses:Object.entries(metrics).map(([id,r])=>({id,foe:r.foe,n:r.n,predicted:+(r.sum*100/r.n).toFixed(1),firstWin:+(r.wins*100/r.n).toFixed(1),fallback:r.forced}))},null,2));
