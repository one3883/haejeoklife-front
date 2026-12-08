/* node tools/test-tactical-variety.cjs */
"use strict";
const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const source=html.slice(html.indexOf("      function tacRng("),html.indexOf("      function tacEnsureUI("));
const t=new Function("foePower","fruitGrade","fruitType","ga","ROKUSHIKI_MOVES",source+";return {tacRng,tacCalibrate,tacNewState,tacPlayerAct,tacEnemyAct,tacActionList,tacPolicy,tacPreview,tacCritChance,tacRepeatFactor,tacModsIf,tacNextIntent};")(base=>60-base*110+(base<=-.2?10+(-base-.2)*100:0),()=> "S",()=> "초인계",()=>"가",["철괴","월보","지건"]);
const ab={arm:100,obs:70,king:30,rokushiki:true,rokushikiMoves:["철괴","월보","지건"],sword:0,fruits:["고무고무 열매"],mastery:30,awakened:false,rubber:true,logia:false,combat:80,health:90,race:"인간",raceDamage:1,raceMoves:[]};
const newState=(foe="해적단",base=-.1)=>t.tacNewState({foe,base,ch:.5},ab,.15,t.tacRng(42),true);
const action=(st,id)=>t.tacActionList(st).find(x=>x.id===id);
function step(st,id){st.intent={kind:"block",hits:0,dmg:0,block:0};assert(t.tacPlayerAct(st,id,()=>.99));if(!st.over)t.tacEnemyAct(st,()=>.99);}
let st=newState();assert.equal(action(st,"focus").focus,1.6);assert.equal(action(st,"focus").cd,2);
step(st,"focus");assert.equal(st.focusTurns,2);assert(!action(st,"focus").ok);
step(st,"geppo");assert.equal(st.focusTurns,1);assert.equal(st.critTurns,2);assert.equal(t.tacCritChance(st,action(st,"arm")),.3);
assert(Math.abs(t.tacCritChance(st,{dmg:1,crit:.4})-.7)<1e-10);
assert.equal(t.tacCritChance(st,{dmg:1,crit:.9}),1);
assert.equal(t.tacCritChance(st,{dmg:.4,crit:.1}),.1);
assert.equal(t.tacPreview(st,action(st,"arm")).c,.3);
step(st,"arm");assert.equal(st.focus,0);assert.equal(st.critNext,false);
st=newState();step(st,"focus");step(st,"guard");step(st,"guard");assert.equal(st.focus,0);assert(action(st,"focus").ok);
st=newState();step(st,"geppo");step(st,"guard");step(st,"guard");assert.equal(st.critNext,false);
st.critNext=true;assert.equal(t.tacCritChance(st,{dmg:1,crit:.4}),1);
for(const [haki,expected] of [[0,1.3],[50,1.45],[100,1.6]]){
 const s=t.tacNewState({foe:"해적단",base:-.1,ch:.5},{...ab,arm:haki,obs:0,king:0},.15,t.tacRng(42),true);
 assert(Math.abs(action(s,"focus").focus-expected)<1e-10);
}
st=newState();st.intent={hits:3};assert.equal(t.tacModsIf(st,action(st,"geppo")).block,.45);st.intent={hits:1};assert.equal(t.tacModsIf(st,action(st,"geppo")).block,.3);
st=newState("카타쿠리",-.35);st.lastAction="strong";st.actionStreak=2;assert.equal(t.tacRepeatFactor(st,action(st,"strong")),.8);assert.equal(t.tacRepeatFactor(st,action(st,"gap")),1);
st=newState("해적단",-.1);st.lastAction="strong";st.actionStreak=9;assert.equal(t.tacRepeatFactor(st,action(st,"strong")),1);
st=newState("카이도",-.55);st.focus=2;st.focusTurns=2;st.lastIntentKind="atk";assert.equal(t.tacNextIntent(st,()=>0).eff.disrupt,true);
st=newState("검은수염",-.45);st.focus=2;st.focusTurns=2;st.lastIntentKind="atk";st.intent=t.tacNextIntent(st,()=>0);assert(st.intent.eff.strip);assert(t.tacPlayerAct(st,"obs",()=>.99));t.tacEnemyAct(st,()=>.99);assert.equal(st.focus,2);
st=newState("검은수염",-.45);st.focus=2;st.focusTurns=2;st.lastIntentKind="atk";st.intent=t.tacNextIntent(st,()=>0);assert(t.tacPlayerAct(st,"guard",()=>.99));t.tacEnemyAct(st,()=>.99);assert.equal(st.focus,0);assert(action(st,"focus").sealed);
// 강적/보스 피해 성장과 상한: 자동 보정에는 기존 수치만 적용한다.
for(const [foe,base,oldCap,newCap,bonus] of [["해적단",0,25,25,0],["강적",-.15,1.05,1.25,.2],["카이도",-.55,.85,1.05,.15]]){
 for(const combat of [0,25,50,75,100]){
  const info={foe,base,ch:.5},p={...ab,combat};
  for(const k of [.4,2]){
   const c=t.tacNewState(info,p,k,t.tacRng(42),true,true),s=t.tacNewState(info,p,k,t.tacRng(42),true);
   const expected=c.A0*Math.min(k,newCap)/Math.min(k,oldCap)*(1+bonus*combat/100);
   assert(Math.abs(s.A0-expected)<1e-9,foe+" attack growth");
   assert.equal(s.baseAttack,c.A0);
   assert.deepEqual(s.phases,c.phases);
  }
 }
}
for(const [foe,base,factor] of [["해적단",0,1],["강적",-.15,.90],["카타쿠리",-.35,.80],["카이도",-.55,.85]]){
 const s=newState(foe,base);s.lastAction="strong";s.actionStreak=2;
 assert.equal(t.tacRepeatFactor(s,action(s,"strong")),factor);
}
const profile={...ab,arm:70};
for(const [foe,base,ch] of [["해적단",-.1,.7],["카타쿠리",-.35,.5],["카이도",-.55,.35],["검은수염",-.45,.45],["샹크스",-.5,.35]]){
 const info={foe,base,ch},k=t.tacCalibrate(info,profile),results={};
 for(const mode of ["combo","adaptive"]){let wins=0,turns=0;for(let i=0;i<1000;i++){const rng=t.tacRng(8519+i*4711),s=t.tacNewState(info,profile,k,rng,true);while(!s.over){const acts=t.tacActionList(s).filter(a=>a.ok);const a=mode==="combo"?(!s.focus&&acts.find(a=>a.id==="focus")||s.focus&&!s.critNext&&acts.find(a=>a.id==="geppo")||acts.filter(a=>a.dmg>=.6).sort((a,b)=>t.tacPreview(s,b).exp-t.tacPreview(s,a).exp)[0]||acts[0]):t.tacPolicy(s,rng,0);assert(a&&t.tacPlayerAct(s,a.id,rng));if(!s.over)t.tacEnemyAct(s,rng)}wins+=s.won?1:0;turns+=s.turn}results[mode]={win:wins/10,turns:Math.round(turns/100)/10};}
 console.log(foe,JSON.stringify(results));assert(results.adaptive.win>results.combo.win,foe+" should reward adaptive play in this profile");
}
console.log("PASS: focus/Geppo combo, cooldown, duration, repeat attack, boss counterplay, 10,000 simulations");
