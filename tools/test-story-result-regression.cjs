/* node tools/test-story-result-regression.cjs — actual story UI lifecycle with mocked DOM and save storage */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {LuffyStory:E,createAdapter,storyBattleRules,storyPendingResult,storyRememberResult}=require("../story-mode.js");
const story=fs.readFileSync(path.join(__dirname,"../story-mode.js"),"utf8");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const clone=o=>JSON.parse(JSON.stringify(o));
const node=E.story.find(n=>n.id==="gl_golden_bell");
const index=E.story.indexOf(node);
const make=()=>({flags:{},npcs:[],age:17,combat:50,health:80,fruit:"고무고무 열매",fruitMastery:15,hakiLv:{},kid:{skills:{무투술:20}},story:{version:2,index,attempts:0,pending:null,seen:[],arrivedChapter:15}});
const A=createAdapter(E,{log(){},train(){},deathRoll:()=>1});
assert.equal(storyBattleRules(node.battle,make()).storyChanceBonus,0.25);
for(const player of [{...make(),story:undefined},{...make(),fruit:"번개번개 열매"}])assert.equal(storyBattleRules(node.battle,player).storyChanceBonus,0);
assert.equal(storyBattleRules({...node.battle,foe:"크로커다일"},make()).storyChanceBonus,0);
// Production battle() and its final displayed chance, with deterministic rolls and exact baseline.
const start=html.indexOf("      function battle({"),end=html.indexOf("\n      }\n",start);
assert(start>=0&&end>start);
const battleSource=html.slice(start,end+8);
const battleTest=new Function("p","rawChance","roll","bonus","foe","maxChance",`
 const Math=Object.create(globalThis.Math);Math.random=()=>roll;
 const window={},LifeScore={battleWon(){}},NativeLuffyStory={battleGrowth(){return ""},clampGrowth(){},fatalDefeat(){return false},defeatInsight(){return ""}};
 const winChance=()=>rawChance,yubashiriBonus=()=>0,diff=()=>({odds:0,dmg:1}),raceSulong=()=>false,foePower=()=>70,myPower=()=>70,specialPower=()=>0,comboBonus=()=>0,isHighNoble=()=>false,isEmperorFoe=()=>false,ri=()=>5,raceDamageFactor=()=>1,wa=()=>"",log=()=>{},gainStanding=()=>{},achieve=()=>{},addNews=()=>{},removeMod=()=>{};
 let scenes=[{}],sceneIndex=0;
 ${battleSource}
 const won=battle({foe,base:.1,minChance:.18,storyChanceBonus:bonus,nonFatal:true,maxChance});return {won,body:scenes[1].body};
`);
for(const [raw,foe,bonus,expected,max] of [[.42,"에넬",.25,67,1],[.03,"에넬",.25,43,1],[.9,"에넬",.25,97,1],[.6,"에넬",.25,70,.7],[.42,"크로커다일",.25,42,1]]){
 const actual=battleTest(make(),raw,.66,bonus,foe,max);
 assert(actual.body.includes("승리 확률 "+expected+"%"),actual.body);
 assert.equal(actual.won,.66<expected/100);
}
assert(battleTest({...make(),story:undefined},.42,.66,.25,"에넬",1).body.includes("승리 확률 42%"));
assert(battleTest({...make(),fruit:"번개번개 열매"},.42,.66,.25,"에넬",1).body.includes("승리 확률 42%"));
// Cap all four stats, all six episode brackets, no normal-mode changes.
let caps=0;
for(const chapter of [0,7,16,26,28,32]){
 const p=make();p.story.index=E.story.findIndex(n=>n.chapter===chapter);
 Object.assign(p,{combat:200,fruitMastery:80,hakiLv:{"무장색":200,"견문색":200,"패왕색":200}});
 p.kid.skills.무투술=200;
 A.clampGrowth(p);const c=A.limits(p);
 assert.deepEqual([p.combat,p.fruitMastery,p.kid.skills.무투술,...Object.values(p.hakiLv)],[c.combat,c.fruitMastery,c.martial,c.haki,c.haki,c.haki]);caps++;
}
const normal={...make(),combat:99};delete normal.story;const normalSaved=clone(normal);A.clampGrowth(normal);assert.deepEqual(normal,normalSaved);
// Real arrival callback clamps gains even when the exploration uses a shared callback.
const arriving=make();arriving.story.arrivedChapter=14;
const arrival=createAdapter(E,{log(){},arrival:(p,name)=>({title:name,choices:[{title:"섬 탐험",run(){p.combat+=20;p.fruitMastery+=20;p.kid.skills.무투술+=50;p.hakiLv.무장색=90;}}]})});
const x=arrival.scene(arriving);assert(x.storyArrival);x.choices[0].run();const c=arrival.limits(arriving);assert.equal(arriving.combat,c.combat);assert.equal(arriving.fruitMastery,c.fruitMastery);assert.equal(arriving.kid.skills.무투술,c.martial);assert.equal(arriving.hakiLv.무장색,c.haki);
// Execute real storyPresent/storyFinish and display logic without browser rendering.
const uiSource=story.slice(story.indexOf("function storyDraw("),story.indexOf('if(typeof module!=="undefined"'));
const factory=new Function("initial","initialScene",`
 let p=initial,scenes=[initialScene],sceneIndex=0,finished=false,awaiting=false,autoAdvanceTimer=null,paused=false;
 let draws=[],saves=[],deaths=0,advances=0;
 const elements={lastResult:{innerText:"선택 보상 +1",style:{}},yearProgress:{style:{}},continueBtn:{}};
 const $=id=>elements[id],stopClock=()=>{},normalize=()=>{},render=()=>{},ageLabel=()=>"17세",showArtFor=()=>{};
 const setEvent=(title,body,choices,phase,record)=>draws.push({title,body,record});
 const saveGame=()=>saves.push(JSON.stringify(p)),die=()=>{deaths++;finished=true};
 const NativeLuffyStory={finishStory:()=>false,progress:()=>({region:"하늘섬",episode:"테스트",percent:50,crew:4,changes:0}),ifSummary:()=>"",fixIdentity(){},scene(){advances++;return {key:"story_next",title:"다음 사건",body:"다음",choices:[{}]}}};
 ${uiSource}
 return {finish:storyFinish,present:storyPresent,draws,saves,stats:()=>({deaths,advances,index:p.story.index,attempts:p.story.attempts,pending:storyPendingResult(p)}),queue:x=>scenes.push(x)};
`);
let restored=0;
for(const type of ["win","loss","fatal"]){
 const P=make();P.story.attempts=type==="loss"?1:0;P.story.index+=type==="win"?1:0;P.money=12345;
 if(type==="fatal"){P.health=0;P.flags.deathCause={unavoidable:true};}
 const result={key:"battle_test",title:type==="win"?"전투 승리 — 에넬":"전투 패배 — 에넬",body:type==="fatal"?"목숨을 잃었습니다.":type==="win"?"승리":"목숨은 건졌습니다.",tags:["enel"],sdId:"enel",effect(){throw Error("reward rerun")}};
 const ui=factory(P,{key:"story_previous"});ui.queue(result);ui.finish();assert(ui.stats().pending);assert.equal(ui.stats().deaths,0);assert.equal(ui.saves.length,1);
 const saved=JSON.parse(ui.saves[0]);assert.equal(saved.money,12345);assert(!("effect" in saved.story.pendingBattleResult));
 const reload=factory(saved,null);reload.present(false);assert.equal(reload.stats().advances,0);assert.equal(reload.stats().deaths,0);
 assert.deepEqual({...reload.draws[0],record:true},ui.draws[0]);assert.equal(A.advance(saved,0),false);
 reload.finish();assert.equal(reload.stats().pending,null);
 assert.equal(reload.stats().deaths,type==="fatal"?1:0);assert.equal(reload.stats().advances,type==="fatal"?0:1);
 assert.equal(saved.money,12345);assert.equal(saved.story.index,P.story.index);assert.equal(saved.story.attempts,P.story.attempts);restored++;
}
assert.equal(storyPendingResult(make()),null);
assert.equal(storyRememberResult(normal,{key:"battle_test",title:"x",body:"x"}),null);
console.log(JSON.stringify({result:"PASS",capBrackets:caps,arrival:true,reloads:restored,enelCases:7,legacy:true}));
