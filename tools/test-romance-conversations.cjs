/* node tools/test-romance-conversations.cjs */
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const vn=require("../romance-conversations.js");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const ids=["hancock","law","zoro","ace","nami","uta"];
let roll=.99;
const math=Object.create(Math);math.random=()=>roll;
const setup=`
let p,finished=false,scenes=[],sceneIndex=0,year=1523,newsSet=new Set(["luffy_departure"]),last,seq=0;
const window={RomanceConversations,RomanceRoute:{priorityProfile:()=>p.flags.romanceInterest},FamilyRoute:{supports:()=>false,priority:()=>null}};
const sceneKey=s=>s.key,wa=()=> "와",realAge=a=>a??p.age,log=()=>{},npcStory=()=>{},render=()=>{},sk=()=>{},skv=()=>40,myAff=()=>p.status,opposed=()=>false,isBloodRelative=()=>false,npcById=id=>p.npcs.find(n=>n.id===id),canonYear=()=>year,canonNewsApplied=id=>newsSet.has(id),luffyBondWorld=()=>false,showArtFor=()=>{},failRecord=()=>{},marry=n=>{n.role="배우자";p.spouseId=n.id;return true;};
const document={createElement:()=>({setAttribute(){}}),getElementById:()=>({prepend(){}})};
const setEvent=(title,body,choices)=>{last={title,body,choices}};
const makeNpc=o=>{const n={...o,id:"n"+(++seq),alive:true,scale:1};p.npcs.push(n);return n;};
const labels=()=>last.choices.map(x=>x.title);
const choose=t=>{const c=last.choices.find(x=>x.title===t);assert(c,"missing "+t+" / "+labels().join("|"));c.dialogue();return c;};
const cfgs=[["hancock","아마존 릴리"],["law","드럼섬"],["zoro","쉘즈 타운"],["ace","드럼섬"],["nami","코코야시 마을"],["uta","에레지아"]];
function enter(id){
 const sc={key:"dialogue_"+id+"_meeting",choices:[{title:"기본"}]};
 const c=NpcDialogue.offer(sc,()=>{}).find(x=>x.dialogue);assert(c,"no offer "+id);c.dialogue();
}
function start(id,place,{rel=95,trust=95,age=24,role="지인",firstVisitAge=18,dream=true,conflicts=0,unlocked=[]}={}){
 p={name:"테스트",age,health:100,money:1000000,status:"민간인",job:"민간인",place:{name:place},dream:dream?{id:"romance",status:"진행"}:null,flags:{romanceInterest:id},npcs:[],saga:{},seenScenes:{}};
 const n=makeNpc({name:id,dialogueProfile:id,dialogueCanonical:true,age:20,role,rel,aff:"해적",home:place,dialogue:{trust,visits:1,firstVisitAge,conflicts,specialUnlocked:unlocked}});
 if(role==="연인")p.saga.loverId=n.id;
 if(role==="배우자"){p.spouseId=n.id;n.dialogue.marriageAge=age-1;}
 enter(id);return n;
}
`;
const checks=`
for(const [id,place] of cfgs){
 const topics=RomanceConversations.profiles[id].topics;
 assert.equal(topics.length,6);
 setRoll(.99);
 let n=start(id,place,{rel:45,trust:45});
 choose("둘만의 이야기");assert.deepEqual(labels(),[topics[0].label,"다른 이야기를 고른다"]);
 choose(topics[0].label);assert(last.body.includes(topics[0].prompt));
 choose(topics[0].answers[0][0]);assert(last.body.includes(topics[0].follow));assert(last.body.includes("남은 행동 3 / 3"));
 const oldRel=n.rel,oldTrust=n.dialogue.trust;
 const stale=choose(topics[0].second[0][0]);
 assert.equal(n.rel,oldRel+5);assert.equal(n.dialogue.trust,oldTrust+3);
 assert(last.body.includes("남은 행동 2 / 3"));assert.equal(n.dialogue.vnMemories[0].line,topics[0].answers[0][2]);
 stale.dialogue();assert.equal(n.rel,oldRel+5);
 assert(!labels().includes("둘만의 이야기"));
 choose("작별 인사하기");p.age++;
 n.dialogue=JSON.parse(JSON.stringify(n.dialogue));enter(id);
 assert(last.body.includes(topics[0].answers[0][2]));
 // NPC starts a conversation automatically, and both replies cost one action.
 setRoll(0);n=start(id,place,{rel:45,trust:45});assert(last.body.includes(topics[0].prompt));
 choose("다른 이야기를 나누자고 한다");assert(last.body.includes("남은 행동 2 / 3"));assert.equal(n.rel,45);
 // A threshold reached during the visit unlocks a topic only on the next visit.
 setRoll(.99);n=start(id,place,{rel:38,trust:38});setRoll(0);choose("대화하기");
 assert(!last.body.includes(topics[0].prompt));assert(!labels().includes("둘만의 이야기"));
 choose("작별 인사하기");p.age++;setRoll(.99);enter(id);
 choose("둘만의 이야기");assert(labels().includes(topics[0].label));
 choose("다른 이야기를 고른다");
 // Even when several thresholds are already met, only one new special topic unlocks.
 n=start(id,place,{rel:95,trust:95});choose("둘만의 이야기");
 assert.equal(labels().length,2);assert.equal(n.dialogue.specialUnlocked.length,1);
 choose("다른 이야기를 고른다");choose("작별 인사하기");p.age++;enter(id);
 assert.equal(n.dialogue.specialUnlocked.length,2);setRoll(0);
 // A character may confess only if the actual existing confession conditions are met.
 n=start(id,place);assert(last.body.includes(RomanceConversations.profiles[id].confession));
 choose("나도 같은 마음이라고 답한다");assert.equal(n.role,"연인");assert.equal(p.saga.loverId,n.id);assert(last.body.includes("남은 행동 2 / 3"));
 n=start(id,place,{firstVisitAge:24});assert(!last.body.includes(RomanceConversations.profiles[id].confession));
 n=start(id,place,{conflicts:2});assert(!last.body.includes(RomanceConversations.profiles[id].confession));
 n=start(id,place);choose("조금 더 생각할 시간이 필요하다고 한다");assert.equal(n.role,"지인");assert(!p.saga.loverId);
 setRoll(.99);
 n=start(id,place,{role:"연인"});choose("둘만의 이야기");assert(labels().includes(topics[4].label));assert(!labels().includes(topics[3].label));
 n=start(id,place,{role:"배우자"});choose("둘만의 이야기");assert(labels().includes(topics[5].label));assert(!labels().includes(topics[4].label));
 // Execute both steps of every authored topic, including the relationship-specific ones.
 for(const t of topics){
  setRoll(.99);n=start(id,place,{role:t.role==="lover"?"연인":t.role==="spouse"?"배우자":"지인",unlocked:["vn:"+t.id]});
  choose("둘만의 이야기");choose(t.label);choose(t.answers[0][0]);choose(t.second[0][0]);
  assert(last.body.includes("남은 행동 2 / 3"));assert.equal(n.dialogue.vnSeen[t.id],p.age);
 }
 // Declining or completing a topic never unlocks romance for minors.
 const ctx={p:{...p,age:17},n,data:n.dialogue};assert.equal(RomanceConversations.topics(ctx,true).length,0);
}
`;
Function("RomanceConversations","assert","Math","setRoll",setup+read("npc-dialogue.js")+"\nconst NpcDialogue=window.NpcDialogue;\n"+ids.map(id=>read("npc-dialogue-"+id+".js")).join("\n")+"\n"+checks)(vn,assert,math,value=>{roll=value;});
console.log("PASS: all six routes, 36 topics, chained choices, action cost, stale clicks, memory reload, NPC initiative, confession gates, decline and relationship-only conversations");
