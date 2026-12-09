/* node tools/test-sword-damage.cjs */
"use strict";
const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const source=html.slice(html.indexOf("      function tacRng("),html.indexOf("      function tacEnsureUI("));
const t=new Function("foePower","fruitGrade","fruitType","ga","ROKUSHIKI_MOVES",source+";return {tacSwordBonus,tacSwordDamageBonus,tacOutMult,tacRng,tacNewState,tacCalibrate,tacSimulate,tacActionList,tacPreview,tacPlayerAct,tacDuelAbilities};")(base=>60-base*110+(base<=-.2?10+(-base-.2)*100:0),()=>"S",()=>"초인계",()=>"가",["철괴","월보","지건"]);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9, a+" != "+b);
const ab={arm:70,obs:70,king:70,sword:100,swordSkill:100,kamusari:true,rokushiki:true,rokushikiMoves:["철괴","월보","지건"],fruits:["고무고무 열매"],mastery:30,awakened:false,rubber:true,logia:false,combat:95,health:90,race:"인간",raceDamage:1,raceMoves:[]};
const info={foe:"미호크",base:-.45,ch:.4};
for(const [skill,bonus] of [[-10,0],[0,0],[15,.03],[25,.05],[50,.10],[75,.20],[100,.30],[125,.40],[150,.50],[200,.50]]) near(t.tacSwordBonus(skill),bonus);
const storySkills={swordPath:true,swordArm:true,fruitSword:true,swordKing:true,swordBonus:.3,breath:true,flyingSlash:true};
for(const skill of [0,25,50,75,100,125,150]){
 const profile={...ab,sword:Math.max(40,skill),swordSkill:skill,storySkills};
 const st=t.tacNewState(info,profile,.8,t.tacRng(42),true);
 const ca=t.tacNewState(info,profile,.8,t.tacRng(42),true,true);
 const actions=t.tacActionList(st);
 assert.ok(!actions.some(a=>a.id==="quick"));
 assert.ok(actions.some(a=>a.id==="gap"));
 const ids=["slash","sword2","kamusari","story_sword_arm","story_sword_fruit","story_sword_king"];
 for(const id of ids){
  const a=actions.find(a=>a.id===id);
  if(id==="sword2"&&skill<50){assert.ok(!a);continue;}
  assert.ok(a,id);
  near(t.tacOutMult(st,a),1+t.tacSwordBonus(skill));
  near(t.tacOutMult(ca,a),1);
  if(skill>0)assert.ok(a.desc.includes("검술 숙련 피해"));
 }
 for(const id of ["gap","strong","arm","fruit0","shigan","focus"])near(t.tacOutMult(st,actions.find(a=>a.id===id)),1);
 st.opening=true;near(t.tacOutMult(st,actions.find(a=>a.id==="slash")),1.3*(1+t.tacSwordBonus(skill)));
}
const duel=t.tacDuelAbilities({...ab});near(duel.swordSkill,100);
const st=t.tacNewState(info,duel,.8,t.tacRng(42),true);st.intent={kind:"block",hits:0,dmg:0,block:0};const slash=t.tacActionList(st).find(a=>a.id==="slash");const predicted=t.tacPreview(st,slash).dmg;const hp=st.ehp;assert.ok(t.tacPlayerAct(st,"slash",()=>.99));near(st.lastDealt,predicted);assert.ok(st.ehp===hp-predicted||st.phaseShift||st.over);
console.log("PASS: sword scaling, weapon minimum, 6 sword moves, non-sword exclusion, calibration, preview and execution");
