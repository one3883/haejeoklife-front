"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const F=require("../devil-fruits.js"),name="매료매료 열매";
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const fn=n=>{
 const start=html.indexOf("      function "+n+"("),end=html.indexOf("\n      }\n",start);
 assert(start>=0&&end>start,n);return html.slice(start,end+"\n      }\n".length);
};
const tac=html.slice(html.indexOf("      function tacRng("),html.indexOf("      function tacEnsureUI("));
const keySource=html.slice(html.indexOf("      function combatMoveKey("),html.indexOf("      function combatMoveEditAllowed("));
const engine=new Function("DevilFruits",`
 const FRUIT_GRADES=DevilFruits.grades;
 let p, logs=[];
 const window={BeautyHobby:{has:x=>x.saga?.hobby==="미용"}}, LifeScore={observe(){}}, KID_SKILLS=[];
 const K_=()=>p.kid, clamp=n=>Math.max(0,Math.min(100,n)), ri=(lo)=>lo;
 const log=s=>logs.push(s), achieve=()=>{}, fruitAfterEat=()=>{};
 const knownRokushiki=()=>[], specialCap=()=>120, fruitType=()=>"초인계", ga=()=>"가", ROKUSHIKI_MOVES=[];
 const foePower=base=>60-base*110, raceGiantAlly=()=>false, raceDamageFactor=()=>1;
 const winChance=base=>0.5+base;
 const syncVisitedPlaces=()=>{}, syncPlayerSpouse=()=>{}, worldFreed=()=>true, forcedDeathCause=()=>false, slowStats=()=>{}, isHighNoble=()=>false;
 ${["fruitGrade","sk","specialPower","fruitAwakeningTrial","eatFirstFruit","gainStolenFruit","normalize"].map(fn).join("\n")}
 ${keySource}
 ${tac}
 return {set:x=>{p=x;logs=[];},logs:()=>logs,fruitGrade,sk,specialPower,fruitAwakeningTrial,eatFirstFruit,gainStolenFruit,normalize,tacAbilities,tacNewState,tacActionList,tacPlayerAct,tacPreview,tacRng,tacDuelAbilities,tacBuildActions};
`)(F);
const make=(beauty=0)=>({kid:{skills:{미모:beauty}},saga:{hobby:"미용"},flags:{},health:90,happiness:50,knowledge:10,relationship:50,combat:50,race:"인간",abilities:[],haki:[],hakiLv:{},fruitCount:0});
for(const [beauty,grade] of [[-20,"C"],[0,"C"],[29,"C"],[30,"B"],[49,"B"],[50,"A"],[69,"A"],[70,"S"],[89,"S"],[90,"S"],[100,"S"],[200,"S"],[NaN,"C"]]){
 assert.equal(engine.fruitGrade(name,beauty),grade,beauty+"");assert.equal(engine.fruitGrade("고무고무 열매",beauty),"SS");
}
let p=make();engine.set(p);engine.eatFirstFruit(name);
assert.equal(p.fruitGrade,"C");assert.equal(p.combat,55);assert.equal(engine.specialPower(),12);
assert.equal(engine.tacAbilities().beauty,0);
const run=(ab)=>engine.tacNewState({foe:"해적 간부",base:-.1,ch:.5},ab,.8,engine.tacRng(42),true);
const action=st=>engine.tacActionList(st).find(a=>a.fruit===name);
let last=action(run(engine.tacAbilities())),lastAwake=engine.fruitAwakeningTrial().chance;
assert.equal(last.name,"매료매료 — 석화 광선");assert.equal(last.weakenFoe,.30);
for(const [delta,grade,value] of [[30,"B",30],[20,"A",50],[20,"S",70]]){
 engine.sk("미모",delta);assert.equal(p.kid.skills.미모,value);assert.equal(p.fruitGrade,grade);
 assert(p.abilities.includes(name+" ["+grade+"]"));assert.equal(engine.specialPower(),F.power[grade]);
 let next=action(run(engine.tacAbilities()));assert(next.dmg>last.dmg);assert(next.weakenFoe>last.weakenFoe);assert(next.desc.includes(grade+"등급"));
 let trial=engine.fruitAwakeningTrial().chance;assert(trial>lastAwake);last=next;lastAwake=trial;
}
assert.equal(p.combat,55,"no combat farming on regrades");
// 미모 70 이상은 S등급 상한: 추가 상승으로 피해, 약화 및 각성 확률이 더 오르지 않는다.
engine.sk("미모",30);
assert.equal(p.kid.skills.미모,100);assert.equal(p.fruitGrade,"S");
const capped=action(run(engine.tacAbilities()));assert.equal(capped.dmg,last.dmg);assert.equal(capped.weakenFoe,last.weakenFoe);
assert.equal(engine.fruitAwakeningTrial().chance,lastAwake);assert.equal(engine.specialPower(),F.power.S);
assert.equal(engine.logs().filter(x=>x.includes("등급이")).length,3);
p.flags.awakened=true;p.fruitMastery=40;
let st=run(engine.tacAbilities()),awake=action(st);
assert.equal(awake.name,"각성 매료매료 — 석화 파동");assert(awake.dmg>last.dmg);assert.equal(awake.weakenFoe,.62);assert.equal(awake.cd,4);
st.intent={kind:"block",hits:0,dmg:0,block:0};const preview=engine.tacPreview(st,awake).dmg;
assert(engine.tacPlayerAct(st,awake.id,()=>.99));assert.equal(st.lastDealt,preview);assert.equal(st.eWeak,.62);
assert(!engine.tacBuildActions({ab:engine.tacDuelAbilities(engine.tacAbilities()),tier:"boss"}).some(a=>a.fruit===name));
// Save with stale grade: normalize repairs display and power without granting stats.
p.flags.awakened=false;p.fruitMastery=0;p.fruitGrade="SS";p.abilities=[name+" [SS]"];engine.normalize();
assert.equal(p.fruitGrade,"S");assert.deepEqual(p.abilities,[name+" [S]"]);assert.equal(p.combat,55);
engine.sk("미모",-80);assert.equal(p.fruitGrade,"C");assert.equal(engine.specialPower(),12);assert.equal(p.combat,55);
p=make(95);engine.set(p);engine.eatFirstFruit(name);assert.equal(p.fruitGrade,"S");assert.equal(p.combat,55);
// Dark-dark extra fruit uses the same dynamic grade without changing its primary grade or one-time C acquisition.
p=make(50);engine.set(p);engine.eatFirstFruit("어둠어둠 열매");const before=p.combat;assert(engine.gainStolenFruit(name));
assert.equal(p.fruitGrade,"SS");assert.equal(p.combat,before+F.acquisition.C[0]);assert(p.abilities.includes(name+" [A]"));
engine.sk("미모",40);assert(p.abilities.includes(name+" [S]"));assert.equal(p.fruitGrade,"SS");assert.equal(action(run(engine.tacAbilities())).weakenFoe,.54);
assert.equal(p.combat,before+F.acquisition.C[0]);
// Missing beauty in older saves/old battle snapshots is C, and does not borrow another character's beauty.
delete p.kid.skills.미모;engine.normalize();assert(p.abilities.includes(name+" [C]"));
assert.equal(action(run({...engine.tacAbilities(),beauty:undefined})).weakenFoe,.30);
// Utility challenge uses the registered fruit and increases mastery only on successful training.
const q={age:20,job:"목수",fruit:name,fruitMastery:14,flags:{},place:{name:"후샤 마을"}};
let gained=0,logged="";
const ctx={p:q,finished:false,awaiting:false,TAC:{active:false},INLAND:[],rand:xs=>xs[0],ri:()=>1,gainStanding:n=>gained+=n,log:s=>logged=s};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,"../fruit-utility.js"),"utf8")+"\nthis.utility=FruitUtility;",ctx);
const scene=ctx.utility.challengeScene();assert.equal(scene.title,"석화된 훈련 표적");
const choice=scene.choices[0];choice.outcome="success";choice.run();assert.equal(q.fruitMastery,16);assert.equal(gained,2);assert(logged.includes("석화"));
console.log("PASS: Mero grade boundaries, persistent regrades, live combat and awakening, acquisition, extra fruit, old saves, utility");
