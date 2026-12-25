/* node tools/test-story-growth.cjs — headless integration: production battle and story adapter, mocked browser/arrival/services */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {LuffyStory:FullStory,createAdapter,storyBattleRules}=require("../story-mode.js");
const E=FullStory.legacy; // Regression: original East Blue–Egghead route stays unchanged.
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
 fight:(b,rules)=>{scenes=[{}];const won=battle({foe:b.foe,...rules,nonFatal:true,loseHp:[5,12]});return {won,body:scenes.at(-1).body};}};
`);
const engineFactory=(...args)=>createEngine(require("../companion-dream.js"),...args);
let seed=20261204;
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const clone=v=>JSON.parse(JSON.stringify(v));
const stats=P=>[P.combat,P.kid?.skills?.무투술||0,P.fruitMastery||0,...["무장색","견문색","패왕색"].map(h=>P.hakiLv?.[h]||0),P.health];
const bosses={},chapters=Array.from({length:E.chapters.length},()=>({count:0,sum:Array(7).fill(0)}));
let maximumSteps=0;
function run(random,policy="random",collect=false){
 const P={flags:{},npcs:[],difficulty:"normal",kid:{skills:{무투술:0}}};
 const seenFree=new Set(),mentorOffers=new Set(),mentorUsed=new Set(),regionSeen=new Set(),stages=[];
 let ad,engine,steps=0,forced=0,healthMin=100,current=null;
 const A={deathRoll:()=>1,pick:xs=>xs[Math.floor(random()*xs.length)],place:(p,name)=>p.place={name},career:p=>{p.status="해적";},fruit:p=>{p.fruit="고무고무 열매";p.fruitCount=(p.fruitCount||0)+1;},
 ship:(p,name)=>{p.ship=name==="없음"?null:name;p.vessel=p.ship?{cap:10,crew:1}:null;},join:(p,name,m)=>p.npcs.push({name,canonId:name,alive:true,storyCrew:true,rel:65,...m}),away:()=>{},returning:()=>{},log:()=>{},odds:b=>"예상 승률 "+Math.round(engine.chance({...storyBattleRules(b,P,ad.current(P)?.id),foe:b.foe})*100)+"%",train:(p,n)=>engine.train(n),
 battle:(p,b)=>{assert(!b.forcedLoss);const rules=storyBattleRules(b,p,ad.current(p)?.id),chance=engine.chance({...rules,foe:b.foe}),result=engine.fight(b,rules);assert(result.body.includes("승리 확률 "+Math.round(chance*100)+"%"));if(collect&&current&&!p.story.attempts&&current.battle===b){const row=bosses[current.id]||={foe:b.foe,n:0,sum:0,won:0,fallback:0};row.n++;row.sum+=chance;row.won+=+result.won;}return result.won;},
 awaken:p=>{p.flags.awakened=true;p.abilities.push(p.fruit+" 각성");},arrival:(p,name)=>({key:"arrival",title:name+" 도착",choices:[{title:"이동",impact:[["스토리 진행","big"]],run:()=>p.place={name}}]})};
 ad=createAdapter(E,A);engine=engineFactory(P,random,ad);ad.initialize(P);
 const regionIds=new Set(["gl_giants","gl_desert","gl_upperyard","gl_arena","nw_zou_raizo","nw_udon"]);
 const mentorNames=["조로","상디","우솝","프랑키","징베"];
 const beforeNewWorld=E.story.findIndex(n=>n.id==="nw_fishman_dive");
 let previousChapter=0;
 while(ad.current(P)&&steps++<650){
  const x=ad.scene(P),node=ad.current(P);assert(x&&(x.choices?.length?x.choices.every(c=>c.impact.length):typeof x.autoRun==="function"));
  if(x.storyArrival){x.choices[0].run();continue;}
  assert.equal(node.chapter,previousChapter);const before=P.story.index,attempts=P.story.attempts;
  if(x.title==="항해 중 자유시간"||["nw_yonko","nw_elbaf_depart"].includes(node.id)){
   assert(!seenFree.has(node.chapter),"multiple free time");seenFree.add(node.chapter);
   const titles=x.choices.map(o=>o.title);assert.equal(titles.includes("패기 수련"),!!P.haki.length);
   for(const name of mentorNames)if(titles.some(t=>t.startsWith(name+" — "))){assert(ad.active(P).some(n=>n.name===name),"absent mentor");assert(!mentorUsed.has(name),"repeated mentor");mentorOffers.add(name);}
  }
  if(regionIds.has(node.id)){assert(!regionSeen.has(node.id));regionSeen.add(node.id);}
  if(/^2년 수련/.test(x.title))stages.push(x.title);
  let choice=x.choices?Math.floor(random()*x.choices.length):0;
   // Keep this regression on the original crew route and test the dedicated IFs separately.
   const sceneId=node.id;
   if(sceneId==="merry"||sceneId==="eb_land")choice=0;
   if(sceneId==="if_sword_path"||(sceneId.startsWith("film_")&&sceneId.endsWith("_offer")))choice=1;
  if(x.choices&&policy==="mentors"){const i=x.choices.findIndex(c=>mentorNames.some(n=>c.title.startsWith(n+" — ")));if(i>=0)choice=i;}
  else if(x.choices&&policy!=="random"){
   const label={physical:"체력 단련",fruit:"악마의 열매 수련",martial:"동료와 대련",haki:"패기 수련",rest:"휴식 및 식사"}[policy];
   const i=x.choices.findIndex(c=>c.title===label);if(i>=0)choice=i;
   if(node.chapter===26){const focus=policy==="haki"?[/견문색에 집중/,/기척과 속도/,/견문색을 조합/,/세 가지 패기/]:policy==="fruit"?[/무장색에 집중/,/고무 몸의 반동/,/고무의 탄성/,/열매의 응용/]:[/무장색에 집중/,/힘과 무투술/,/반동을 제어/,/체력과 무술/];const j=x.choices.findIndex(c=>focus.some(r=>r.test(c.title)));if(j>=0)choice=j;}
  }
  for(const name of mentorNames)if(x.choices?.[choice]?.title.startsWith(name+" — "))mentorUsed.add(name);
  current=node;const beforeStats=stats(P),insights=clone(P.story.growth.insights);
  assert(x.choices?x.choices[choice].run():x.autoRun());assert(P.health>0);healthMin=Math.min(healthMin,P.health);
  if(node.battle&&!node.battle.forcedLoss&&attempts===2){forced++;if(collect&&bosses[node.id])bosses[node.id].fallback++;}
  if(node.battle&&P.story.index===before&&P.story.attempts>attempts&&JSON.stringify(insights)===JSON.stringify(P.story.growth.insights))assert.deepEqual(stats(P).slice(0,6),beforeStats.slice(0,6),"repeat loss reward");
  if(node.chapter<28){assert(!P.flags.awakened);assert(!P.flags.ryuo);assert(!P.flags.foresight);assert(!P.flags.conqCoat);}
  if(P.story.index<beforeNewWorld){assert(P.combat<=80);assert(P.fruitMastery<=34);}
  P.story=clone(P.story);assert(ad.valid(P));
  if(P.story.index===E.story.length||ad.current(P)?.chapter!==previousChapter){if(collect){const row=chapters[previousChapter];row.count++;stats(P).forEach((v,j)=>row.sum[j]+=v);}previousChapter=ad.current(P)?.chapter??E.chapters.length;}
 }
 assert.equal(P.story.index,E.story.length);assert.equal(stages.length,4);assert.equal(regionSeen.size,6);assert.equal(P.fruitCount,1);assert(P.flags.awakened&&P.flags.ryuo&&P.flags.foresight&&P.flags.conqCoat);assert.equal(P.bounty,3000000000);assert.equal(P.story.seen.length,E.story.filter(n=>n.rest).length);assert(Object.keys(P.story.growth.insights).length<=5);assert(seenFree.size<=18);assert(mentorOffers.has("징베")||mentorUsed.has("징베"));if(policy==="mentors")assert.equal(mentorUsed.size,5);
 maximumSteps=Math.max(steps,maximumSteps);return {final:stats(P),free:seenFree.size,forced,healthMin,mentorUsed:[...mentorUsed]};
}
const N=1000;let forcedTotal=0,minimumHealth=100;
for(let i=0;i<N;i++){const r=run(rng,"random",true);forcedTotal+=r.forced;minimumHealth=Math.min(minimumHealth,r.healthMin);}
const profiles={};for(const p of ["physical","martial","fruit","haki","rest","mentors"]){const sums=Array(7).fill(0);for(let i=0;i<40;i++){const r=run(rng,p);r.final.forEach((v,j)=>sums[j]+=v);}profiles[p]=sums.map(v=>+(v/40).toFixed(1));}
assert(chapters.every(r=>r.count===N),"all chapters complete");
const sample={flags:{},npcs:[],difficulty:"normal",status:"해적",age:19,race:"인간",combat:52,fruit:"고무고무 열매",fruitGrade:"S",fruitMastery:17,abilities:[],haki:["무장색"],hakiLv:{무장색:24},kid:{skills:{무투술:12}},vessel:{crew:4}};
const challenge=storyBattleRules({level:82},sample),chance=p=>engineFactory(p,()=>.5,null).chance(challenge),base=chance(sample),deltas={};
for(const [k,apply] of Object.entries({combat:p=>p.combat+=5,martial:p=>p.kid.skills.무투술+=5,fruit:p=>p.fruitMastery+=5,haki:p=>p.hakiLv.무장색+=5})){const next=clone(sample);apply(next);const delta=chance(next)-base;assert(delta>0,k+" did not affect shared winChance");deltas[k]=+(delta*100).toFixed(2);}
const old={...clone(sample),flags:{},story:{version:2,index:E.story.findIndex(n=>n.id==="gl_crocodile"),attempts:0,pending:null,seen:[]},combat:92,fruitMastery:39};
const oldAdapter=createAdapter(E,{train(){},log(){}}),saved=stats(old);assert.equal(oldAdapter.defeatInsight(old,"크로커다일"),"");oldAdapter.battleGrowth(old,120);assert.equal(old.combat,saved[0]);assert.equal(old.fruitMastery,saved[2]);
const normal={...clone(sample),combat:50,fruitMastery:10},lifeEngine=engineFactory(normal,()=>0,{battleGrowth(){throw Error("life mode story growth");},defeatInsight(){throw Error("life mode story insight");}});
assert(lifeEngine.fight({foe:"일반 해적"},{base:-.1,minChance:.18}).won);assert(normal.combat>50);
// Fatal and non-fatal battle outcomes use production battle(), with deterministic death rolls.
for(const roll of [0,.004999,.005,.999]){
 const player={...clone(sample),health:80,story:{version:2,index:E.story.findIndex(n=>n.id==="gl_crocodile"),attempts:0,pending:null,seen:[]}};
 const adapter=createAdapter(E,{deathRoll:()=>roll,log(){},train(){}});
 const engine=engineFactory(player,()=>.999,adapter);
 const result=engine.fight({foe:"크로커다일"},{base:-.9,minChance:.18});assert(!result.won);
 assert.equal(player.health===0,roll<.005);assert.equal(!!player.flags.deathCause?.unavoidable,roll<.005);
 if(roll<.005){assert.equal(adapter.scene(player),null);assert.equal(adapter.advance(player,0),false);assert(result.body.includes("목숨을 잃었습니다"));assert(!result.body.includes("목숨은 건졌습니다"));}else{assert(result.body.includes("목숨은 건졌습니다"));assert(!result.body.includes("목숨을 잃었습니다"));}
}
console.log(JSON.stringify({runs:N,maximumSteps,forcedTotal,minimumHealth,statOrder:["combat","martial","fruit","arm","obs","king","health"],chapterAverages:chapters.map((r,i)=>({chapter:i,name:E.chapters[i],stats:r.sum.map(v=>+(v/r.count).toFixed(1))})),bosses:Object.entries(bosses).map(([id,b])=>({id,foe:b.foe,predicted:+(100*b.sum/b.n).toFixed(1),firstWin:+(100*b.won/b.n).toFixed(1),fallback:b.fallback})),profiles,deltas},null,2));
